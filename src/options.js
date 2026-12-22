"use strict";

// data-i18n 属性に書いたキーの文言（_locales/*/messages.json）を流し込む
document.documentElement.lang = browser.i18n.getUILanguage();
for (const el of document.querySelectorAll("[data-i18n]")) {
  el.textContent = browser.i18n.getMessage(el.dataset.i18n);
}

// background.js の DEFAULTS とそろえる
const DEFAULTS = { showPlain: true, showEncoded: true, useSubmenu: true };

const boxes = {
  showPlain: document.getElementById("showPlain"),
  showEncoded: document.getElementById("showEncoded"),
  useSubmenu: document.getElementById("useSubmenu"),
};
const submenuNote = document.getElementById("submenuNote");

// 保存している useSubmenu（2 つとも表示しているあいだは画面上だけオンにする）
let useSubmenu = DEFAULTS.useSubmenu;

function update() {
  const both = boxes.showPlain.checked && boxes.showEncoded.checked;
  // 2 つとも表示するときは、Thunderbird が必ずサブメニューにまとめる
  boxes.useSubmenu.checked = both || useSubmenu;
  boxes.useSubmenu.disabled = both;
  submenuNote.hidden = !both;
  // メニューが 1 つもなくならないように、残り 1 つのチェックは外せなくする
  boxes.showPlain.disabled = !boxes.showEncoded.checked;
  boxes.showEncoded.disabled = !boxes.showPlain.checked;
}

async function init() {
  const settings = await browser.storage.local.get(DEFAULTS);
  boxes.showPlain.checked = settings.showPlain;
  boxes.showEncoded.checked = settings.showEncoded;
  useSubmenu = settings.useSubmenu;
  update();

  for (const key of ["showPlain", "showEncoded"]) {
    boxes[key].addEventListener("change", async () => {
      update();
      await browser.storage.local.set({ [key]: boxes[key].checked });
    });
  }
  boxes.useSubmenu.addEventListener("change", async () => {
    useSubmenu = boxes.useSubmenu.checked;
    update();
    await browser.storage.local.set({ useSubmenu });
  });
}

init();
