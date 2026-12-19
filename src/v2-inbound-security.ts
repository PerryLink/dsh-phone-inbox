import path from 'node:path';

export const INBOX_SANDBOX_DIR = '.dsh-inbox';
export const MAX_IMAGE_MEGAPIXELS = 64;
export const DEFAULT_MAX_ATTACHMENT_BYTES = 50 * 1024 * 1024; // 50 MB
export const DEFAULT_TRASH_TTL_MS = 7 * 24 * 60 * 60 * 1000;  // 7 days
export const DEFAULT_TRASH_CAP_BYTES = 500 * 1024 * 1024;     // 500 MB

const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i;

/**
 * Sanitizes an inbound attachment filename, blocking traversal (`../`),
 * control characters, and Windows reserved device names, and locks it inside `.dsh-inbox/`.
 */
export function sanitizeInboundFilename(rawName: string): {
  safeName: string;
  sandboxRelativePath: string;
} {
  const base = path.posix.basename(String(rawName || '').replace(/\\/g, '/'));
  let cleaned = base
    .replace(/[\x00-\x1f\x7f<>:"/\\|?*]+/g, '_')
    .replace(/^\.+/, '')
    .trim();

  if (!cleaned || cleaned === '.' || cleaned === '..' || WINDOWS_RESERVED.test(cleaned)) {
    cleaned = `attachment_${Date.now()}`;
  }

  return {
    safeName: cleaned,
    sandboxRelativePath: `${INBOX_SANDBOX_DIR}/${cleaned}`,
  };
}

/**
 * Magic-byte MIME sniffer for common inbound phone/WeChat attachments.
 */
export function sniffMagicMime(bytes: Uint8Array): string {
  if (!bytes || bytes.length < 4) return 'application/octet-stream';
  // PNG: 89 50 4E 47
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return 'image/png';
  }
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
  // PDF: %PDF
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
    return 'application/pdf';
  }
  // WeChat SILK voice: #!SILK_V3 or 0x02 #!SILK
  const ascii = Buffer.from(bytes.slice(0, Math.min(bytes.length, 16))).toString('ascii');
  if (ascii.includes('#!SILK')) {
    return 'audio/silk';
  }
  // HEIC / ISO BMFF ftyp box
  if (bytes.length >= 12 && ascii.slice(4, 8) === 'ftyp') {
    const brand = ascii.slice(8, 12);
    if (brand === 'heic' || brand === 'heix' || brand === 'mif1') {
      return 'image/heic';
    }
  }
  return 'application/octet-stream';
}

/**
 * Enforces byte-size cap and Pixel Bomb (>64MP) OOM circuit breaker.
 */
export function checkMediaSafetyLimits(input: {
  byteLength: number;
  width?: number;
  height?: number;
  maxBytes?: number;
  maxMegapixels?: number;
}): { ok: boolean; reason?: string } {
  const maxBytes = input.maxBytes ?? DEFAULT_MAX_ATTACHMENT_BYTES;
  const maxMp = input.maxMegapixels ?? MAX_IMAGE_MEGAPIXELS;

  if (input.byteLength > maxBytes) {
    return { ok: false, reason: `file_too_large:${input.byteLength}>${maxBytes}` };
  }
  if (typeof input.width === 'number' && typeof input.height === 'number') {
    const mp = (input.width * input.height) / 1_000_000;
    if (mp > maxMp) {
      return { ok: false, reason: `pixel_bomb:${mp.toFixed(1)}MP>${maxMp}MP` };
    }
  }
  return { ok: true };
}

/**
 * Checks whether EXIF metadata still contains sensitive GPS or device serial tags
 * that must be stripped before forwarding to workspace/LLM.
 */
export function hasSensitiveExifMetadata(exifTags: Record<string, unknown>): {
  needsStrip: boolean;
  sensitiveKeys: string[];
} {
  const sensitiveKeys = Object.keys(exifTags || {}).filter((k) =>
    /^(gps|serial|bodyserial|lensserial|ownername|cameraowner)/i.test(k),
  );
  return { needsStrip: sensitiveKeys.length > 0, sensitiveKeys };
}

/**
 * Honest lazy-decoder status check for `.silk` / `.heic` attachments.
 * Never fails silently when an optional native decoder is unavailable.
 */
export function resolveLazyDecoderStatus(
  ext: string,
  availableDecoders: readonly string[],
): { supported: boolean; fallbackAction: 'decode' | 'preserve-raw-with-notice'; notice?: string } {
  const normalized = ext.toLowerCase().replace(/^\./, '');
  if (normalized === 'silk') {
    if (availableDecoders.includes('silk-wasm') || availableDecoders.includes('silk-decoder')) {
      return { supported: true, fallbackAction: 'decode' };
    }
    return {
      supported: false,
      fallbackAction: 'preserve-raw-with-notice',
      notice: 'Optional SILK decoder unavailable; raw .silk file preserved in .dsh-inbox/.',
    };
  }
  if (normalized === 'heic') {
    if (availableDecoders.includes('libheif') || availableDecoders.includes('heic-convert')) {
      return { supported: true, fallbackAction: 'decode' };
    }
    return {
      supported: false,
      fallbackAction: 'preserve-raw-with-notice',
      notice: 'Optional HEIC decoder unavailable; raw .heic file preserved in .dsh-inbox/.',
    };
  }
  return { supported: true, fallbackAction: 'decode' };
}

export interface TrashEntry {
  id: string;
  bytes: number;
  deletedAtMs: number;
  refCount: number;
}

/**
 * Ref-counted `.trash/` TTL recycle bin enforcing 7-day TTL and 500MB total cap.
 */
export class TrashRecycleLedger {
  private readonly entries: TrashEntry[] = [];

  constructor(
    private readonly ttlMs = DEFAULT_TRASH_TTL_MS,
    private readonly capBytes = DEFAULT_TRASH_CAP_BYTES,
  ) {}

  add(entry: TrashEntry): void {
    this.entries.push({ ...entry });
  }

  prune(nowMs = Date.now()): { evictedIds: string[]; remainingBytes: number } {
    const evictedIds: string[] = [];

    // 1. Evict expired entries with refCount === 0
    for (let i = this.entries.length - 1; i >= 0; i -= 1) {
      const e = this.entries[i];
      if (e === undefined) continue;
      if (e.refCount <= 0 && nowMs - e.deletedAtMs >= this.ttlMs) {
        evictedIds.push(e.id);
        this.entries.splice(i, 1);
      }
    }

    // 2. Evict oldest unreferenced entries until within capBytes
    this.entries.sort((a, b) => a.deletedAtMs - b.deletedAtMs);
    let total = this.entries.reduce((sum, e) => sum + e.bytes, 0);
    let idx = 0;
    while (total > this.capBytes && idx < this.entries.length) {
      const candidate = this.entries[idx];
      if (candidate === undefined) break;
      if (candidate.refCount <= 0) {
        total -= candidate.bytes;
        evictedIds.push(candidate.id);
        this.entries.splice(idx, 1);
      } else {
        idx += 1;
      }
    }

    return { evictedIds, remainingBytes: total };
  }
}
