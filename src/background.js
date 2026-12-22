"use strict";

const MENU_ID = "copy-folder-location";
const MENU_ID_ENCODED = "copy-folder-location-encoded";
const MENU_ID_PARENT = "copy-folder-location-parent";

// 保存形式: { showPlain: true, showEncoded: true, useSubmenu: true }
// 値がないときは既定値（すべて true）を使う
const DEFAULTS = { showPlain: true, showEncoded: true, useSubmenu: true };

function createMenu(props) {
  return new Promise((resolve) => browser.menus.create(props, resolve));
}

// 設定に合わせてメニューを作り直す。
// 1 つのアドオンが一番上の階層に 2 つ以上の項目を足すと、Thunderbird が
// アドオン名のサブメニューに自動でまとめる。そのため 2 つとも表示するときは、
// 設定にかかわらず自分でサブメニューを作る（options.js も同じ前提で表示する）。
async function buildMenus() {
  const settings = await browser.storage.local.get(DEFAULTS);
  const items = [];
  if (settings.showPlain) {
    items.push({ id: MENU_ID, title: browser.i18n.getMessage("menuCopy") });
  }
  // 内部 URI そのもの（日本語やスペースをエスケープした形）が必要なとき用
  if (settings.showEncoded) {
    items.push({
      id: MENU_ID_ENCODED,
      title: browser.i18n.getMessage("menuCopyEncoded"),
    });
  }

  await browser.menus.removeAll();
  if (items.length === 0) {
    return;
  }

  const useSubmenu = settings.useSubmenu || items.length > 1;
  let parentId;
  if (useSubmenu) {
    parentId = MENU_ID_PARENT;
    await createMenu({
      id: parentId,
      title: browser.i18n.getMessage("menuParent"),
      contexts: ["folder_pane"],
    });
  }
  for (const item of items) {
    await createMenu({ ...item, parentId, contexts: ["folder_pane"] });
  }
}

// 設定が続けて変わっても、作り直しが重ならないように順番に実行する
let building = Promise.resolve();
function rebuildMenus() {
  building = building
    .then(buildMenus)
    .catch((e) => console.error("Copy Folder Location:", e));
  return building;
}

browser.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && Object.keys(changes).some((k) => k in DEFAULTS)) {
    rebuildMenus();
  }
});

rebuildMenus();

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
