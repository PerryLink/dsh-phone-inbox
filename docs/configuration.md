# dsh-phone-inbox 完整配置参考

所有字段均可选，非法值（如无效 `writeChannel`、越界数值或非法正则 `markers`）会在插件加载期直接报错。

| 配置键 | 默认值 | 说明 |
|---|---|---|
| `enabled` | `true` | 插件总开关；`false` 时不挂载服务也不注册工具 |
| `inboxDir` | `""`（推导 `~/.dsh-wechat/tempfile`） | 桥落盘入站媒体的宿主目录；当桥的 `storageDir` 变更时可显式指定 |
| `maxItems` | `5` | `inbox_list` 默认返回的最近附件条数上限 |
| `provider` | `'session'` | 清单来源：`session`（仅本会话消息）或 `tempdir`（`session` + `inboxDir` 扫描） |
| `allowTempdirScan` | `false` | 是否允许扫描全局共享的 `inboxDir`；默认关闭 |
| `tempdirScanMaxItems` | `5` | 目录扫描最多贡献的附件条目数 |
| `tempdirScanMaxAgeMs` | `3600000` | 目录扫描文件的最长年龄（毫秒）；`0` 表示不过滤 |
| `markers` | 见下方默认正则 | 按媒体类型（`image`/`file`/`video`）配置的 `RegExp` source，第一捕获组为路径 |
| `defaultSubdir` | `'phone-inbox'` | `inbox_adopt` 写入会话工作区时的默认子目录 |
| `restoreOriginalName` | `true` | 领养文件时是否恢复桥在文本标记中记录的发件人原始文件名 |
| `writeChannel` | `'auto'` | 写通道策略：`auto`（文本优先 `ctx.fs`，其余走 `node:fs`）、`fs`、`node` |
| `registerAttachment` | `false` | 领养时是否同时登记为宿主持久附件（附件库无 GC，默认关闭） |

## 默认 `markers` 正则

```yaml
markers:
  image:
    path: "文件已保存到:\\s*(\\S+)"
  file:
    path: "(?:文件已保存到|文件路径):\\s*(\\S+)"
    name: "\\[收到文件:\\s*([^\\]\\r\\n]+)\\]"
  video:
    path: "文件已保存到:\\s*(\\S+)"
```
