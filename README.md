<!-- markdownlint-disable-next-line MD033 -->
# <img src="src/icon.svg" width="48" height="48" align="absmiddle" alt=""> Copy Folder Location

Thunderbird のフォルダーペインの右クリックメニューに「このフォルダーの場所をコピー」を追加するアドオンです。
フォルダーの場所を `imap://user@host/path` 形式でクリップボードにコピーします。

## メニュー

| メニュー | コピーされる例 |
| --- | --- |
| このフォルダーの場所をコピー | `imap://user@imap.example.com/INBOX/請求書` |
| このフォルダーの場所をコピー（URIエンコード） | `imap://user@imap.example.com/INBOX/%E8%AB%8B%E6%B1%82%E6%9B%B8` |

アカウント（ルート）を右クリックした場合は、サーバーの URI（`imap://user@imap.example.com`）だけをコピーします。

## 動作環境

- Thunderbird 128 以降

## インストール

1. [Releases](../../releases) から最新の `.xpi` をダウンロード
2. Thunderbird の ☰ →「アドオンとテーマ」→ 歯車 →「ファイルからアドオンをインストール…」

## 仕組み

アカウントの受信サーバー URI は WebExtension API では取得できません。そのため Experiment API（`src/api/`）を使い、`MailServices` からサーバー URI を取得しています。

## 開発

```text
src/            アドオン本体（manifest.json ほか）
src/api/        Experiment API（schema.json / implementation.js）
scripts/build.sh  src/ を dist/*.xpi にまとめる
```

- ビルド：`scripts/build.sh`（VS Code では「タスクの実行」→「Build .xpi」）
- 動作確認：Thunderbird の「アドオンのデバッグ」（`about:debugging`）→「一時的なアドオンを読み込む」で `src/manifest.json` を選ぶ
- リリース：`src/manifest.json` の `version` を上げ、同じ番号のタグ（例 `v1.0.1`）を push すると、GitHub Actions が `.xpi` を Release に添付する

## ライセンス

[MIT](LICENSE)
