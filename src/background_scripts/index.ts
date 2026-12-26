import browser from 'webextension-polyfill';
import { getJyutpingList } from 'to-jyutping';

import MessageManager from '../MessageManager';

/* Communicate with content script */

browser.runtime.onConnect.addListener(port => {
    const mm: MessageManager<{ convert(msg: string): [string, string | null][] }> = new MessageManager(port);
    mm.registerHandler('convert', getJyutpingList);
});

/* Context Menu */

async function setupContextMenu() {
    await browser.contextMenus.removeAll();
    browser.contextMenus.create({
        id: 'do-inject-jyutping',
        title: browser.i18n.getMessage('contextMenuItemDoInjectJyutping'),
        contexts: ['selection', 'page'],
    });
}

browser.runtime.onInstalled.addListener(() => {
    setupContextMenu().catch(() => {});
});

browser.runtime.onStartup.addListener(() => {
    setupContextMenu().catch(() => {});
});

browser.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId !== 'do-inject-jyutping' || tab?.id === undefined) {
        return;
    }
    if (info.selectionText) {
        const options = info.frameId !== undefined ? { frameId: info.frameId } : undefined;
        browser.tabs.sendMessage(tab.id, { name: 'do-inject-jyutping-selection' }, options).catch(() => {});
    } else {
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
