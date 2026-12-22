# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Thunderbird（128 以降）用の WebExtension アドオンです。フォルダーペインの右クリックメニューに「このフォルダーの場所をコピー」を追加し、フォルダーの場所を `imap://user@host/path` の形でクリップボードにコピーします。コメントと README は日本語で書いています。UI の文言は英語と日本語に対応しています（下の「多言語対応」）。

## コマンド

- ビルド：`scripts/build.sh`。`src/` を zip して `dist/copy-folder-location-<version>.xpi` を作る（VS Code のタスク「Build .xpi」でも同じ）
- 動作確認：Thunderbird の `about:debugging` →「一時的なアドオンを読み込む」で `src/manifest.json` を選ぶ
- テストはない。動作は実際の Thunderbird で確かめる
- Markdown の lint：`.markdownlint.jsonc` の設定で `npx markdownlint-cli2 "**/*.md"` を実行する（VS Code では markdownlint 拡張機能が同じ設定を使う）
- リリース：`src/manifest.json` の `version` を上げて、同じ番号のタグ（例 `v1.0.1`）を push する。`.github/workflows/release.yml` はタグとバージョンが一致するか確かめてから、`.xpi` を GitHub Release に添付する

## 構成

処理は次の 3 つに分かれていて、`browser.storage.local` の設定（`showPlain`、`showEncoded`、`useSubmenu`。どれも既定は `true`）でつながっています。

1. `src/options.js`：設定画面。チェックボックスの状態を `storage.local` に書き込むだけ
2. `src/background.js`：起動時と `storage.onChanged` のたびに、`menus.removeAll()` してから設定どおりにメニューを作り直す。クリックされたら、選んだフォルダーの `accountId` からサーバー URI を取ってきて、フォルダーの `path` をつなげてコピーする
3. `src/api/implementation.js`：特権コンテキストで動く Experiment API（スキーマは `src/api/schema.json`）。`MailServices.accounts` からアカウントを引き、`incomingServer.serverURI` を返すだけ

## 注意すること

- 受信サーバーの URI は WebExtension の API では取れない。Experiment API を使っているのはこのためで、インストール時に「すべての権限」を求める警告が出る
- 選んだフォルダーは、Thunderbird 128 以降では `info.selectedFolders`、それより前では `info.selectedFolder` に入る。`background.js` は両方を見ている
- 1 つのアドオンが右クリックメニューの一番上の階層に 2 つ以上の項目を足すと、Thunderbird がアドオン名のサブメニューに自動でまとめる。そのため 2 つとも表示するときは、`useSubmenu` にかかわらず自分でサブメニューを作る。設定画面もこの場合はサブメニューのチェックボックスをオンにして無効にする（保存している `useSubmenu` は書き換えない）
- メニューが 1 つもなくならないように、設定画面では表示する項目の最後の 1 つのチェックを外せない
- 設定のキーと既定値（`DEFAULTS`）は `background.js` と `options.js` の両方にある。片方を変えたら、もう片方もそろえる
- アカウント（ルート）を右クリックしたとき（`path` が空か `/`）は、サーバー URI だけをコピーする
- URI エンコードした形は、`path` を `/` で区切り、各部分に `encodeURIComponent` をかけてつなぎ直したもの。サーバー URI の部分はエンコードしない
- メニュー名、Experiment API の名前空間（`folderLocation`）、関数名を変えるときは、`manifest.json`、`schema.json`、`implementation.js`、`background.js` をそろえて直す

## 多言語対応

- UI の文言は `src/_locales/en/messages.json` と `src/_locales/ja/messages.json` に書く。Thunderbird の表示言語に合うものが使われ、どちらでもないときは `default_locale` の英語になる。文言を足すときは両方のファイルにキーを足す
- `manifest.json` の説明は `__MSG_extensionDescription__` で参照する
- JS では `browser.i18n.getMessage("キー")` で取り出す
- 設定画面の HTML は自動では置き換わらないので、要素に `data-i18n="キー"` を付けておき、`options.js` の冒頭で文言を流し込む
