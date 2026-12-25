import browser from 'webextension-polyfill';
import { getJyutpingList } from 'to-jyutping';

import MessageManager from '../MessageManager';

/* Communicate with content script */

browser.runtime.onConnect.addListener(port => {
    const mm: MessageManager<{ convert(msg: string): [string, string | null][] }> = new MessageManager(port);
    mm.registerHandler('convert', getJyutpingList);
});

/* Context Menu */

browser.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'do-inject-jyutping' && tab?.id !== undefined) {
        browser.tabs.sendMessage(tab.id, { name: 'do-inject-jyutping' }).catch(() => {});
    }
});

/* Keyboard Shortcut */

browser.commands.onCommand.addListener(async command => {
    if (command === 'toggle-jyutping') {
        const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
        if (tab?.id !== undefined) {
            browser.tabs.sendMessage(tab.id, { name: 'toggle-jyutping' }).catch(() => {});
        }
    }
});

(async () => {
    await browser.contextMenus.removeAll();
    browser.contextMenus.create({
        id: 'do-inject-jyutping',
        title: browser.i18n.getMessage('contextMenuItemDoInjectJyutping'),
        contexts: ['page'],
    });
})();
