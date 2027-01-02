# 手机入站附件收件箱（dsh-phone-inbox）

> 把手机（微信桥）发来的附件变成会话工作区里的可寻址文件——不新开通道，不复制多余文件，并自动恢复中文文件名。

![dsh-phone-inbox 工具结果卡片截图](assets/dsh-phone-inbox-tool-card-2026-12-13.png)

## 解决什么问题

手机通过微信桥发给会话的附件常落在临时目录且中文名被压成 `____.csv`，代理难以稳定引用。`dsh-phone-inbox` 以零运行时依赖按当前会话权威记录列出附件，并通过 `inbox_adopt` 按需领养到 `phone-inbox/`，同时还原原始 CJK 文件名并输出 `sha256`。

## 30 秒上手

```sh
dsh plugin --profile web add dsh-phone-inbox
```

- 在会话中试跑：`用 inbox_list 列出当前会话收到的手机附件，并把第一份用 inbox_adopt 领养到 phone-inbox/`。
- 重名文件自动追加 `-1` / `-2` 后缀，不静默覆盖既有文件。

## 核心亮点

- **会话权威清单**：默认 `allowTempdirScan: false`，只列出当前会话真实收到的附件，不盲扫系统临时目录。
- **中文名自动恢复 + 校验值**：把 `____.csv` 还原为原始文件名，返回工作区相对路径、字节数与 `sha256`。
- **双端路径围栏**：来源目录与目标工作区双向越界拦截，可与 `dsh-wechat`、`dsh-data-quality` 无缝衔接。

## 安全与兼容

- **声明能力**：`fs:read`、`fs:write`、`tools:register`，零外部网络请求、零运行时依赖。
- **兼容范围**：DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0。
