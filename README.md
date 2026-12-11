# Copy Folder Location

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

1. このリポジトリのファイルを zip にまとめ、拡張子を `.xpi` にします。

   ```bash
   zip -r copy-folder-location.xpi manifest.json background.js api
   ```

2. Thunderbird の「アドオンとテーマ」→ 歯車アイコン →「ファイルからアドオンをインストール」で、作った `.xpi` を選びます。

## 仕組み

アカウントの受信サーバー URI は WebExtension API では取得できません。そのため Experiment API（`api/`）を使い、`MailServices` からサーバー URI を取得しています。

## ライセンス

[MIT](LICENSE)
