# dsh-phone-inbox

**把手機傳來的附件變成工作區裡的可尋址檔案——不新開通道，也不複製多餘的東西。**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![dsh-phone-inbox 在 DeepSeek Harness 中的實景工具結果卡片截圖](docs/assets/dsh-phone-inbox-tool-card-2026-12-13.png)

*實景截圖（2026-12-13，DSH `dsh-v0.3.0-rc.1`）：Web UI 中 `inbox_adopt` 將微信橋壓壞的 `____.csv` 還原為 `phone-inbox/季度报表.csv` 並記錄 `bytes` / `sha256` / `written via: node-fs`。*

## 簡介

`dsh-phone-inbox` 是面向 DeepSeek Harness 的會話入站附件收件匣（零執行期依賴）：依目前會話權威記錄列出手機（微信橋）發來的附件，按需領養進工作區 `phone-inbox/` 子目錄，並把橋接壓壞的中文檔名（如 `____.csv`）還原為原始檔名。

## 快速上手

1. 在 DeepSeek Harness 中安裝 `dsh-phone-inbox`：

```sh
dsh plugin --profile web add dsh-phone-inbox
```

2. 透過已接入的微信橋向目前會話發送一份手機附件，接著在對話中試跑：`用 inbox_list 列出目前會話收到的手機附件，並把第一份用 inbox_adopt 領養到 phone-inbox/`。
3. `inbox_adopt` 會將目標附件按需複製到工作區 `phone-inbox/`，自動還原原始中文檔名並回傳相對路徑與 `sha256` 校驗值。

## 核心能力

- **會話權威清單（`inbox_list`）**：預設僅讀取目前會話真實收到的附件記錄，不盲掃系統暫存目錄（除非顯式開啟 `allowTempdirScan`）。
- **按需領養與中文名還原（`inbox_adopt`）**：將附件複製到工作區 `phone-inbox/`，自動還原被微信橋替換的 CJK 檔名，重名時自動追加 `-1` / `-2` 後綴並回傳 `sha256`。
- **雙端路徑圍欄**：同時校驗來源目錄與目標工作區路徑，防止路徑穿越越界讀寫。
- **可組合 `phoneInbox` 服務**：與 `dsh-wechat` 透過可配置 `markers` 正規表達式解耦，領養後的檔案可直接交給 `dsh-data-quality` 等下游外掛。

## 工作原理

![dsh-phone-inbox 從手機橋接到工作區領養的資料流圖](docs/assets/dsh-phone-inbox-flow-v5-light.svg)

`dsh-phone-inbox` 解析會話中由手機橋寫入的入站附件標記以提供 `inbox_list` 清單；呼叫 `inbox_adopt` 時依 `writeChannel`（`auto` / `fs` / `node`）寫入 `defaultSubdir`，還原原始檔名並可透過 `registerAttachment: false` 略過宿主附件登記。

## 命令、工具與介面

| 入口 | 類型 | 說明 |
| :--- | :--- | :--- |
| `inbox_list` | 模型工具 | 列出目前會話實際收到的手機入站附件與宿主路徑 |
| `inbox_adopt` | 模型工具 | 按需複製附件至 `phone-inbox/`，還原原始檔名並回傳 `sha256` |
| `phoneInbox` | Cordis 服務 | 向同宿主其他外掛暴露收件匣查詢與領養能力 |

## 配置

完整 12 項配置鍵與 `markers` 規則見 [docs/configuration.md](docs/configuration.md)。

| 配置鍵 | 預設值 | 說明 |
| :--- | :--- | :--- |
| `enabled` | `true` | 是否啟用手機入站收件匣 |
| `inboxDir` | 宿主/橋接預設目錄 | 入站附件來源目錄邊界 |
| `maxItems` | `50` | 單次 `inbox_list` 回傳的最大條目數 |
| `provider` | `wechat` | 入站橋接提供方識別 |
| `allowTempdirScan` | `false` | 是否允許兜底掃描暫存目錄（預設關閉以維持會話權威） |
| `defaultSubdir` | `phone-inbox` | 領養至工作區的預設子目錄 |
| `writeChannel` | `auto` | 工作區寫入通道：`auto` / `fs` / `node` |

## 安全邊界、權限與已知限制

- **宣告能力**：`fs:read`、`fs:write`、`tools:register`，零外部網路請求、零執行期第三方依賴。
- **預設不掃描暫存目錄**：`allowTempdirScan` 預設為 `false`，避免暴露無關的本機暫存檔。
- **雙端路徑圍欄**：拒絕越出來源目錄或工作區邊界的讀寫，同名檔案自動追加 `-1` / `-2` 避免覆蓋。

## 相容性

DSH `>=0.4.0-rc.1 <0.5.0-0`（已對齊 `0.4.1-alpha.1` PTC 預設模式：只讀 `inbox_list` 標註 `isConcurrencySafe`）· Node `^24.22.3 || >=26.13.1` · 零執行期依賴。

> npm 累計下載量：**4,795**（2026-10-14 至 2026-12-21；npm 官方口徑，含 CI/鏡像/爬蟲）

## 擴展與進階

- 搭配 `dsh-wechat` 使用時，可透過 `markers` 正規表達式適配自訂橋接文案格式。
- 領養 CSV / Excel 報表後，可直接銜接 `dsh-data-quality` 做資料品檢，或用 `registerAttachment: false` 僅落盤不重複掛載。

## FAQ

- **為什麼 `inbox_list` 看不到剛傳的檔案？** 確認檔案是由橋接投遞至目前會話；若橋接僅寫入暫存目錄而未寫入會話標記，可按需開啟 `allowTempdirScan`。
- **中文檔名變成 `____.csv` 如何還原？** 直接使用 `inbox_adopt`，外掛會自動從橋接中繼資料還原原始 CJK 檔名。
- **重複領養同一個檔案會覆蓋舊檔嗎？** 不會，衝突時自動加上 `-1`、`-2` 後綴。

## 生態與互操作

`dsh-phone-inbox` 屬於 PerryLink DSH 外掛家族，與 `dsh-wechat`、`dsh-data-quality` 組成「手機傳件 → 工作區領養 → 品質體檢」鏈路；完整目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```sh
pnpm install
pnpm run check
```

授權條款：[Apache-2.0](LICENSE)。
