import { describe, expect, it } from 'vitest';
import {
  sanitizeInboundFilename,
  sniffMagicMime,
  checkMediaSafetyLimits,
  hasSensitiveExifMetadata,
  resolveLazyDecoderStatus,
  TrashRecycleLedger,
} from '../src/v2-inbound-security.js';

describe('dsh-phone-inbox v2 inbound security gate and trash ledger', () => {
  it('blocks path traversal and locks files into .dsh-inbox/', () => {
    const res = sanitizeInboundFilename('../../etc/passwd');
    expect(res.safeName).toBe('passwd');
    expect(res.sandboxRelativePath).toBe('.dsh-inbox/passwd');

    const win = sanitizeInboundFilename('CON.txt');
    expect(win.safeName).toMatch(/^attachment_/);
  });

  it('sniffs magic bytes for PNG, PDF, and WeChat SILK', () => {
    expect(sniffMagicMime(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d]))).toBe('image/png');
    expect(sniffMagicMime(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]))).toBe('application/pdf');
    expect(sniffMagicMime(Buffer.from('\x02#!SILK_V3xxxx'))).toBe('audio/silk');
  });

  it('trips pixel bomb (>64MP) and byte size limits', () => {
    expect(checkMediaSafetyLimits({ byteLength: 1024, width: 10000, height: 10000 }).ok).toBe(false);
    expect(checkMediaSafetyLimits({ byteLength: 1024, width: 4000, height: 3000 }).ok).toBe(true);
  });

  it('detects sensitive EXIF GPS/serial fields and reports honest decoder fallback', () => {
    const exif = hasSensitiveExifMetadata({ Make: 'Apple', GPSLatitude: 31.2, BodySerialNumber: 'ABC' });
    expect(exif.needsStrip).toBe(true);
    expect(exif.sensitiveKeys).toContain('GPSLatitude');

    const silk = resolveLazyDecoderStatus('.silk', []);
    expect(silk.supported).toBe(false);
    expect(silk.fallbackAction).toBe('preserve-raw-with-notice');
  });

  it('enforces TTL and byte cap while respecting refCount > 0 in TrashRecycleLedger', () => {
    const ledger = new TrashRecycleLedger(1000, 100);
    ledger.add({ id: 'pinned', bytes: 80, deletedAtMs: 0, refCount: 1 });
    ledger.add({ id: 'old', bytes: 40, deletedAtMs: 0, refCount: 0 });
    const res = ledger.prune(2000);
    expect(res.evictedIds).toEqual(['old']);
    expect(res.remainingBytes).toBe(80);
  });
});
