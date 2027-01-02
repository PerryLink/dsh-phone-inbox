# dsh-phone-inbox

**スマホから届いた添付ファイルをワークスペース内の参照可能なファイルへ — 新規チャネル不要、余計なコピーなし。**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![DeepSeek Harness Web UI での dsh-phone-inbox ツール結果カード](docs/assets/dsh-phone-inbox-tool-card-2026-12-13.png)

*実機キャプチャ（2026-12-13、DSH `dsh-v0.3.0-rc.1`）：`inbox_adopt` がブリッジで文字化けした `____.csv` を `phone-inbox/季度报表.csv` へ復元し、`bytes` / `sha256` / `written via: node-fs` を記録。*

## 概要

`dsh-phone-inbox` は DeepSeek Harness 向けのゼロ依存セッション受信箱プラグインです。現在のセッションでスマホ（WeChat ブリッジ）から実際に受信した添付ファイルを一覧表示し、必要なものだけをワークスペースの `phone-inbox/` へコピーしつつ、ブリッジで潰れた CJK ファイル名（`____.csv` など）を元の名前へ復元します。

## クイックスタート

1. DeepSeek Harness プロファイルに `dsh-phone-inbox` をインストールします。

```sh
dsh plugin --profile web add dsh-phone-inbox
```

2. 接続済みの WeChat ブリッジ経由でファイルを送信し、チャットで `inbox_list` と `inbox_adopt` を試します。
3. `inbox_adopt` が選択した添付ファイルを `phone-inbox/` へコピーし、元のファイル名と `sha256` ダイジェストを返します。

## 主な機能

- **セッション準拠の一覧表示（`inbox_list`）**：既定では現在のセッションで受信した添付のみを読み取り、システム一時ディレクトリを無差別に走査しません。
- **オンデマンド取り込みと CJK ファイル名復元（`inbox_adopt`）**：`phone-inbox/` へコピーし、重複時は `-1` / `-2` を付与して `sha256` を返します。
- **両端パス封じ込め**：受信元ディレクトリとワークスペース先の両方でパストラバーサルを検証します。
- **組み合わせ可能な `phoneInbox` サービス**：設定可能な `markers` 正規表現で `dsh-wechat` と疎結合に連携し、`dsh-data-quality` などへ引き渡せます。

## 仕組み

![dsh-phone-inbox のスマホブリッジからワークスペース取り込みまでのデータフロー](docs/assets/dsh-phone-inbox-flow-v5-light.svg)

`dsh-phone-inbox` はスマホブリッジがセッションに記録した受信マーカーを解析して `inbox_list` を返し、`inbox_adopt` 時に `writeChannel`（`auto` / `fs` / `node`）経由で `defaultSubdir` に書き出します。

## コマンド・ツール・UI

| エントリー | 種類 | 説明 |
| :--- | :--- | :--- |
| `inbox_list` | モデルツール | 現在のセッションで受信したスマホ添付ファイルを一覧表示 |
| `inbox_adopt` | モデルツール | 指定ファイルを `phone-inbox/` に取り込み、元ファイル名と `sha256` を返却 |
| `phoneInbox` | Cordis サービス | 同一ホスト内の他プラグインへ受信箱 API を公開 |

## 設定

全 12 項目の設定と `markers` 規則は [docs/configuration.md](docs/configuration.md) を参照してください。

| 設定キー | デフォルト | 説明 |
| :--- | :--- | :--- |
| `enabled` | `true` | スマホ受信箱の有効化 |
| `inboxDir` | ホスト/ブリッジ既定 | 受信添付の許可ソースディレクトリ境界 |
| `maxItems` | `50` | `inbox_list` が返す最大件数 |
| `provider` | `wechat` | 受信ブリッジプロバイダー識別子 |
| `allowTempdirScan` | `false` | 一時ディレクトリへのフォールバック走査を許可するか（既定無効） |
| `defaultSubdir` | `phone-inbox` | 取り込み先の既定サブディレクトリ |
| `writeChannel` | `auto` | 書き込み経路：`auto` / `fs` / `node` |

## セキュリティ境界・権限・既知の制限

- **宣言能力**：`fs:read`、`fs:write`、`tools:register`。ランタイム依存・外部通信ともにゼロです。
- **一時ディレクトリの無差別走査なし**：既定で `allowTempdirScan: false` とし、無関係な一時ファイルの露出を防ぎます。
- **両端境界チェックと非破壊書き込み**：境界外アクセスを拒否し、同名衝突時は `-1` / `-2` を付与します。

## 互換性

DSH `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルト対応：読み取り専用 `inbox_list` に `isConcurrencySafe` 付与）· Node `^24.22.3 || >=26.13.1` · ゼロ依存。

> npm 累計ダウンロード数：**4,795**（2026-10-14〜2026-12-21、CI・ミラー・ボット含む）

## 拡張と応用

- `dsh-wechat` を改変せずに `markers` 正規表現でカスタムブリッジ書式へ適合できます。
- 取り込んだ CSV / Excel をそのまま `dsh-data-quality` へ連携可能です。

## FAQ

- **送ったばかりのファイルが `inbox_list` に出ない理由は？** 現在のセッションにブリッジ配信されたか確認し、一時フォルダ直接書き出し構成なら `allowTempdirScan` を有効化してください。
- **`____.csv` のようなファイル名はどう戻りますか？** `inbox_adopt` がブリッジのメタデータから元の CJK 名を自動復元します。
- **同じファイルを再取り込みすると上書きされますか？** いいえ。`-1` / `-2` の連番が自動付与されます。

## エコシステムと相互運用

`dsh-phone-inbox` は PerryLink DSH プラグイン群の一部として `dsh-wechat` と `dsh-data-quality` を橋渡しします。全体一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run check
```

ライセンス：[Apache-2.0](LICENSE)。
