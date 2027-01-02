# dsh-phone-inbox 截图与视觉素材分镜脚本

## 现有素材核对

- `docs/assets/dsh-phone-inbox-tool-card-2026-12-13.png`：DSH Web UI 实景截图，展示 `inbox_adopt` 将 `____.csv` 恢复为 `phone-inbox/季度报表.csv` 并输出 `bytes` / `sha256`（保留）。
- `docs/assets/dsh-phone-inbox-flow-v5-light.svg` / `dsh-phone-inbox-flow-v5-dark.svg`：从手机桥接到工作区领养的数据流图（保留）。
- `docs/assets/dsh-phone-inbox-hero-{zh,en}-{light,dark}.webp` 与演示 GIF（均保留）。

## 推荐补拍分镜（1440×900，脱敏实景）

1. **分镜 1 — `inbox_list` 会话权威清单（主图）**
   - 画面：DSH Web UI 调用 `inbox_list` 列出当前会话刚收到的微信桥附件清单（含原始中文名、大小与时间）。
2. **分镜 2 — `inbox_adopt` 恢复中文名与 `sha256`**
   - 画面：调用 `inbox_adopt` 将 `____.csv` 领养进 `phone-inbox/季度报表.csv`，展示去重 `-1` 机制与 `sha256` 校验。
3. **分镜 3 — 下游联动 `dsh-data-quality`**
   - 画面：紧接领养后的相对路径调用数据体检工具，体现「手机传件 → 工作区领养 → 质量体检」完整闭环。
