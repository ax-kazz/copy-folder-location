"use strict";

const MENU_ID = "copy-folder-location";
const MENU_ID_ENCODED = "copy-folder-location-encoded";

browser.menus.create({
  id: MENU_ID,
  title: "このフォルダーの場所をコピー",
  contexts: ["folder_pane"],
});

// 内部 URI そのもの（日本語やスペースをエスケープした形）が必要なとき用
browser.menus.create({
  id: MENU_ID_ENCODED,
  title: "このフォルダーの場所をコピー（URIエンコード）",
  contexts: ["folder_pane"],
});

browser.menus.onClicked.addListener(async (info) => {
  if (info.menuItemId !== MENU_ID && info.menuItemId !== MENU_ID_ENCODED) {
    return;
  }

  try {
    // TB 128+ は selectedFolders、古い版は selectedFolder
    const folder =
      (Array.isArray(info.selectedFolders) && info.selectedFolders[0]) ||
      info.selectedFolder ||
      null;
    const accountId = folder ? folder.accountId : info.selectedAccount?.id;
    if (!accountId) {
      return;
    }

    // 例: imap://user@imap.example.com
    const serverURI = await browser.folderLocation.getServerURI(accountId);
    if (!serverURI) {
      return;
    }

    // アカウント（ルート）を右クリックした場合はサーバー URI のみ
    let path = folder && folder.path && folder.path !== "/" ? folder.path : "";

    if (path && info.menuItemId === MENU_ID_ENCODED) {
      path = path
        .split("/")
        .map((part) => encodeURIComponent(part))
        .join("/");
    }

    await navigator.clipboard.writeText(serverURI + path);
  } catch (e) {
    console.error("Copy Folder Location:", e);
  }
});
