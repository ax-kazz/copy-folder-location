# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Thunderbird（128 以降）用の WebExtension アドオンです。フォルダーペインの右クリックメニューに「このフォルダーの場所をコピー」を追加し、フォルダーの場所を `imap://user@host/path` の形でクリップボードにコピーします。コメントや UI の文言、README は日本語で書いています。

## コマンド

- ビルド：`scripts/build.sh`。`src/` を zip して `dist/copy-folder-location-<version>.xpi` を作る（VS Code のタスク「Build .xpi」でも同じ）
- 動作確認：Thunderbird の `about:debugging` →「一時的なアドオンを読み込む」で `src/manifest.json` を選ぶ
- テストはない。動作は実際の Thunderbird で確かめる
- Markdown の lint：`.markdownlint.jsonc` の設定で `npx markdownlint-cli2 "**/*.md"` を実行する（VS Code では markdownlint 拡張機能が同じ設定を使う）
- リリース：`src/manifest.json` の `version` を上げて、同じ番号のタグ（例 `v1.0.1`）を push する。`.github/workflows/release.yml` はタグとバージョンが一致するか確かめてから、`.xpi` を GitHub Release に添付する

## 構成

処理は次の 2 つのファイルに分かれています。

1. `src/background.js`：メニューを 2 つ（そのままの形と URI エンコードした形）作る。クリックされたら、選んだフォルダーの `accountId` からサーバー URI を取ってきて、フォルダーの `path` をつなげてコピーする
2. `src/api/implementation.js`：特権コンテキストで動く Experiment API（スキーマは `src/api/schema.json`）。`MailServices.accounts` からアカウントを引き、`incomingServer.serverURI` を返すだけ

## 注意すること

- 受信サーバーの URI は WebExtension の API では取れない。Experiment API を使っているのはこのためで、インストール時に「すべての権限」を求める警告が出る
- 選んだフォルダーは、Thunderbird 128 以降では `info.selectedFolders`、それより前では `info.selectedFolder` に入る。`background.js` は両方を見ている
- アカウント（ルート）を右クリックしたとき（`path` が空か `/`）は、サーバー URI だけをコピーする
- URI エンコードした形は、`path` を `/` で区切り、各部分に `encodeURIComponent` をかけてつなぎ直したもの。サーバー URI の部分はエンコードしない
- メニュー名、Experiment API の名前空間（`folderLocation`）、関数名を変えるときは、`manifest.json`、`schema.json`、`implementation.js`、`background.js` をそろえて直す
