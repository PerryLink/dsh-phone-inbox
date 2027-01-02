# dsh-phone-inbox

**把手机发来的附件变成工作区里的可寻址文件——不新开通道，也不复制多余的东西。**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-phone-inbox?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-phone-inbox) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-phone-inbox/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-phone-inbox/actions/workflows/ci.yml) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](#兼容性) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-phone-inbox?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-phone-inbox?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-phone-inbox)

![dsh-phone-inbox 在 DeepSeek Harness 中的真实工具结果卡片截图](docs/assets/dsh-phone-inbox-tool-card-2026-12-13.png)

*真实截图（2026-12-13，DSH `dsh-v0.3.0-rc.1`）：Web UI 中 `inbox_adopt` 将微信桥压坏的 `____.csv` 恢复为 `phone-inbox/季度报表.csv` 并记录 `bytes` / `sha256` / `written via: node-fs`。*


### 装完后第一句试试

> 用 `inbox_list` 列出当前会话收到的手机附件，并把第一份用 `inbox_adopt` 领养到工作区 `phone-inbox/` 并恢复中文文件名。

## 简介

`dsh-phone-inbox` 是面向 DeepSeek Harness 的会话入站附件收件箱（零运行时依赖）：按当前会话权威记录列出手机（微信桥）发来的附件，按需领养进工作区 `phone-inbox/` 子目录，并把桥接压坏的中文文件名（如 `____.csv`）恢复为原始文件名。

## 快速上手

1. 在 DeepSeek Harness 中安装 `dsh-phone-inbox`：

```sh
dsh plugin --profile web add dsh-phone-inbox
```

2. 通过已接入的微信桥向当前会话发送一份手机附件，然后在对话中直接试一句：`用 inbox_list 列出当前会话收到的手机附件，并把第一份用 inbox_adopt 领养到 phone-inbox/`。

3. `inbox_adopt` 会将目标附件按需复制到工作区 `phone-inbox/`，自动恢复原始中文名并返回工作区相对路径与 `sha256` 校验值。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **会话权威清单（`inbox_list`）**：默认仅读取当前会话真实接收的附件记录，不盲扫系统临时目录（除非显式开启 `allowTempdirScan`）。
- **按需领养与中文名恢复（`inbox_adopt`）**：将附件复制到工作区 `phone-inbox/`，自动还原被微信桥替换的 CJK 原始文件名，重名时自动追加 `-1` / `-2` 后缀，并返回字节数与 `sha256`。
- **双端路径围栏**：同时校验来源路径与目标工作区路径，防止路径穿越越界读写。
- **可组合 `phoneInbox` 服务**：与 `dsh-wechat` 通过可配置 `markers` 正则软契约解耦，领养后的文件可直接交给 `dsh-data-quality` 等下游插件处理。

## 工作原理

![dsh-phone-inbox 从手机桥接到工作区领养的数据流图](docs/assets/dsh-phone-inbox-flow-v5-light.svg)

`dsh-phone-inbox` 监听或解析会话中由手机桥写入的入站附件标记，在调用 `inbox_list` 时返回可审计清单；调用 `inbox_adopt` 时按 `writeChannel`（`auto` / `fs` / `node`）写入工作区目标子目录，恢复原始文件名并可选登记附件元信息（`registerAttachment: false` 可关闭登记）。

## 命令、工具与界面

| 入口 | 类型 | 说明 |
| :--- | :--- | :--- |
| `inbox_list` | 模型工具 | 列出当前会话实际收到的手机入站附件及其 host 路径 |
| `inbox_adopt` | 模型工具 | 按需将指定附件复制到工作区 `phone-inbox/`，恢复中文名并返回 `sha256` |
| `phoneInbox` | Cordis 服务 | 向同宿主其他插件暴露收件箱查询与领养能力 |

## 配置

完整 12 项配置键及软契约 `markers` 规则见 [docs/configuration.md](docs/configuration.md)。

| 配置键 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `enabled` | `true` | 是否启用手机入站收件箱 |
| `inboxDir` | 宿主/桥接默认目录 | 入站附件来源目录边界 |
| `maxItems` | `50` | 单次 `inbox_list` 返回的最大附件条目数 |
| `provider` | `wechat` | 入站桥接提供方标识 |
| `allowTempdirScan` | `false` | 是否允许兜底扫描临时目录（默认关闭以保持会话权威） |
| `defaultSubdir` | `phone-inbox` | 领养到工作区时的默认子目录 |
| `writeChannel` | `auto` | 工作区写入通道：`auto` / `fs` / `node` |

## 安全边界、权限与已知限制

- **声明能力**：`fs:read`、`tools:register`，零外部网络请求、零运行时第三方依赖。
- **默认不扫描临时目录**：`allowTempdirScan` 默认为 `false`，避免误把本机其他无关临时文件暴露给会话。
- **双端路径围栏**：拒绝越出来源收件箱目录或当前工作区目录的读写请求；同名文件自动追加 `-1` / `-2` 避免静默覆盖。

## 兼容性

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已对齐 `0.4.1-alpha.1` PTC 默认模式：只读 `inbox_list` 标注 `isConcurrencySafe`）· Node `^24.22.3 || >=26.13.1` · 零运行时依赖 · 最近核验 `dsh-v0.4.1-alpha.1`（2026-12-29）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**4,795**（2026-10-14 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-14:2026-12-21/dsh-phone-inbox)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 扩展与进阶

- 配合 `dsh-wechat` 使用时，可通过配置 `markers` 正则适配自定义桥接文案格式，无需硬编码耦合。
- 领养 CSV / Excel 报表后，可直接衔接 `dsh-data-quality` 执行数据体检，或将 `registerAttachment: false` 用于只写磁盘不重复挂载的场景。

## FAQ

- **为什么 `inbox_list` 看不到手机刚发的文件？** 确认文件是在当前会话中由桥接投递的；若桥接仅落盘到临时目录而未写入会话标记，可按需临时开启 `allowTempdirScan`。
- **中文文件名变成 `____.csv` 怎么恢复？** 直接使用 `inbox_adopt`，插件会从桥接元数据还原原始 CJK 文件名。
- **重复领养同一个文件会覆盖旧文件吗？** 不会，冲突时自动按 `-1`、`-2` 递增命名。

## 生态与互操作

`dsh-phone-inbox` 属于 PerryLink DSH 插件家族，与 `dsh-wechat`、`dsh-data-quality` 形成「手机传件 → 工作区领养 → 质量体检」链路；实时插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run check
```

许可证：[Apache-2.0](LICENSE)。

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-phone-inbox) · [Gitee](https://gitee.com/perrylink/dsh-phone-inbox) · [npm](https://www.npmjs.com/package/dsh-phone-inbox)
<!-- /automd:footer -->
