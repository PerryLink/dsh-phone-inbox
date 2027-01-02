# dsh-phone-inbox

**Turn inbound phone attachments into addressable workspace files—no new channel, no redundant copies.**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![DSH](https://img.shields.io/badge/DSH-%E2%89%A50.1.2%20%3C0.4.0-4B67B4?style=flat-square&labelColor=2B3245)](#compatibility) [![npm](https://img.shields.io/npm/v/dsh-phone-inbox?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-phone-inbox) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-phone-inbox/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-phone-inbox/actions/workflows/ci.yml) [![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24-339933?style=flat-square&labelColor=2B3245)](#compatibility) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-phone-inbox?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-phone-inbox?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-phone-inbox)

![dsh-phone-inbox tool result card in DeepSeek Harness Web UI](docs/assets/dsh-phone-inbox-tool-card-2026-12-13.png)

*Real capture (2026-12-13, DSH `dsh-v0.3.0-rc.1`): `inbox_adopt` restoring a bridge-mangled `____.csv` into `phone-inbox/季度报表.csv` with `bytes`, `sha256`, and `written via: node-fs`.*

## Overview

`dsh-phone-inbox` is a zero-dependency session inbound attachment inbox for DeepSeek Harness. It lists phone (WeChat bridge) attachments actually received in the current session, copies selected items on demand into the workspace `phone-inbox/` directory, and restores original CJK filenames mangled by the bridge (such as `____.csv`).

## Quick Start

1. Install `dsh-phone-inbox` into your DeepSeek Harness profile:

```sh
dsh plugin --profile web add dsh-phone-inbox
```

2. Send a file from your phone through your connected WeChat bridge, then try in chat: `Use inbox_list to show phone attachments received in this session and adopt the latest one with inbox_adopt`.

3. `inbox_adopt` copies the selected attachment into `phone-inbox/`, restores its original filename, and returns the workspace-relative path and `sha256` digest.

## Core Capabilities

- **Session-authoritative listing (`inbox_list`)**: Reads only attachments delivered to the active session without scanning system temp directories by default.
- **On-demand adoption & CJK filename recovery (`inbox_adopt`)**: Copies attachments into workspace `phone-inbox/`, restores bridge-mangled CJK names, appends `-1` / `-2` suffixes on collision, and reports byte size and `sha256`.
- **Dual-end path containment**: Validates both source inbox paths and destination workspace paths against traversal.
- **Composable `phoneInbox` service**: Loosely coupled to `dsh-wechat` via configurable `markers` regexes and ready to hand off adopted files to `dsh-data-quality`.

## How It Works

![dsh-phone-inbox data flow from phone bridge to workspace](docs/assets/dsh-phone-inbox-flow-v5-light.svg)

`dsh-phone-inbox` parses session inbound markers emitted by the phone bridge to serve `inbox_list`. When `inbox_adopt` is called, it writes the file through `writeChannel` (`auto`, `fs`, or `node`) into `defaultSubdir`, restores the original filename, and optionally skips host attachment registration via `registerAttachment: false`.

## Commands, Tools & UI

| Entry | Kind | Description |
| :--- | :--- | :--- |
| `inbox_list` | Model tool | List inbound phone attachments received in the current session |
| `inbox_adopt` | Model tool | Copy an attachment into `phone-inbox/`, restore its original filename, and return `sha256` |
| `phoneInbox` | Cordis service | Exposes inbox listing and adoption APIs to peer plugins |

## Configuration

See [docs/configuration.md](docs/configuration.md) for all 12 configuration keys and custom `markers` regexes.

| Key | Default | Description |
| :--- | :--- | :--- |
| `enabled` | `true` | Enable or disable the phone inbound inbox |
| `inboxDir` | Host/bridge default | Allowed source directory boundary for inbound files |
| `maxItems` | `50` | Maximum items returned by `inbox_list` |
| `provider` | `wechat` | Inbound bridge provider identifier |
| `allowTempdirScan` | `false` | Allow fallback temp-directory scanning (disabled by default) |
| `defaultSubdir` | `phone-inbox` | Target workspace subdirectory for adopted files |
| `writeChannel` | `auto` | Workspace write strategy: `auto`, `fs`, or `node` |

## Security Boundaries, Permissions & Known Limitations

- **Declared capabilities**: `fs:read`, `tools:register`; zero runtime dependencies and zero network egress.
- **No blind tempdir scans**: `allowTempdirScan` defaults to `false` so unrelated local temporary files are not exposed to the session.
- **Dual-end containment & non-destructive writes**: Rejects reads or writes outside the inbox or workspace boundaries and appends `-1` / `-2` suffixes instead of overwriting existing files.

## Compatibility

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^22.19 || >=24` · Zero runtime dependencies · Last verified on `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **4,795** (2026-10-14 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-14:2026-12-21/dsh-phone-inbox); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Extensions & Advanced Usage

- Customize `markers` regexes to adapt `dsh-phone-inbox` to bridge message formats without modifying `dsh-wechat`.
- Chain adopted spreadsheets directly into `dsh-data-quality`, or pass `registerAttachment: false` when you only need the file on disk.

## FAQ

- **Why is a newly sent file missing from `inbox_list`?** Ensure it was delivered into the current session via the bridge; enable `allowTempdirScan` only if your bridge writes to a tempdir without session markers.
- **How are mangled `____.csv` filenames restored?** `inbox_adopt` recovers the original CJK filename from the bridge metadata automatically.
- **Will adopting the same file twice overwrite it?** No; collisions receive `-1` / `-2` suffixes automatically.

## Ecosystem & Interoperability

`dsh-phone-inbox` is part of the PerryLink DSH plugin family, bridging `dsh-wechat` inbound files into workspace tools like `dsh-data-quality`. See [docs/family.md](docs/family.md) for the full 99-plugin catalog.

## Development & License

```sh
pnpm install
pnpm run check
```

License: [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-phone-inbox) · [Gitee](https://gitee.com/perrylink/dsh-phone-inbox) · [npm](https://www.npmjs.com/package/dsh-phone-inbox)
<!-- /automd:footer -->
