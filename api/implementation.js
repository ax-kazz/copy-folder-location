"use strict";

/* global ChromeUtils */

var { ExtensionCommon } = ChromeUtils.importESModule(
  "resource://gre/modules/ExtensionCommon.sys.mjs"
);
var { MailServices } = ChromeUtils.importESModule(
  "resource:///modules/MailServices.sys.mjs"
);

var folderLocation = class extends ExtensionCommon.ExtensionAPI {
  getAPI(context) {
    return {
      folderLocation: {
        // 例: imap://user@imap.example.com
        async getServerURI(accountId) {
          const account = MailServices.accounts.getAccount(accountId);
          if (!account || !account.incomingServer) {
            return null;
          }
          return account.incomingServer.serverURI;
        },
      },
    };
  }
};
