# Phone Inbound Attachment Inbox (dsh-phone-inbox)

> Turn inbound phone (WeChat bridge) attachments into addressable workspace files—no new channel, no redundant copies, and automatic CJK filename recovery.

![dsh-phone-inbox tool card in DeepSeek Harness](assets/dsh-phone-inbox-tool-card-2026-12-13.png)

## What It Solves

Attachments forwarded from a phone bridge often land in temp paths with mangled names like `____.csv`. `dsh-phone-inbox` is a zero-dependency session inbox that lists attachments actually received in the current session via `inbox_list` and copies chosen files on demand into `phone-inbox/` via `inbox_adopt`, restoring original CJK filenames and returning `sha256`.

## 30-Second Quick Start

```sh
dsh plugin --profile web add dsh-phone-inbox
```

- Try in chat: `Use inbox_list to show phone attachments received in this session and adopt the latest one with inbox_adopt`.
- Filename collisions automatically receive `-1` / `-2` suffixes instead of overwriting existing files.

## Key Highlights

- **Session-authoritative listing**: `allowTempdirScan` defaults to `false`, avoiding blind temp-directory scans.
- **CJK filename recovery & digest**: Restores mangled bridge names and reports relative path, byte size, and `sha256`.
- **Dual-end path containment**: Blocks path traversal on both inbox and workspace sides; chains cleanly from `dsh-wechat` to `dsh-data-quality`.

## Security & Compatibility

- **Declared capabilities**: `fs:read`, `fs:write`, `tools:register`; zero network egress and zero runtime dependencies.
- **Compatibility**: DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0.
