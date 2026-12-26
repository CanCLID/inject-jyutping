import browser from 'webextension-polyfill';

import MessageManager from '../MessageManager';
import './index.css';

/**
 * Check if a string contains Chinese characters.
 * @param s The string to be checked
 * @return Whether the string contains at least one Chinese character.
 */
function hasHanChar(s: string): boolean {
    return /[\p{Unified_Ideograph}\u3006\u3007]/u.test(s);
}

/**
 * Determine whether an HTML element should be handled by inject-jyutping
 * by checking its lang tag.
 * @param lang The lang tag of an HTML element
 * @return If the lang tag is reasonable to be handled, returns
 * true. Otherwise returns false.
 */
function isTargetLang(locale: string): boolean {
    const [lang] = locale.split('-', 1);
    return lang !== 'ja' && lang !== 'ko' && lang !== 'vi';
}

/**
 * Create a ruby element with the character and the pronunciation.
 * @param ch The character in a ruby element
 * @param pronunciation The pronunciation in a ruby element
 * @return The ruby element
 */
function makeRuby(ch: string, pronunciation: string): Element {
    const ruby = document.createElement('ruby');
    ruby.classList.add('inject-jyutping');
    ruby.textContent = ch;

    const rt = document.createElement('rt');
    rt.lang = 'yue-Latn';
    rt.dataset['content'] = pronunciation;
    if (pronunciation.length >= 6) {
        rt.dataset['width'] = 'long';
    } else if (pronunciation.length === 5) {
        rt.dataset['width'] = 'mid';
    }
    ruby.appendChild(rt);

    return ruby;
}

const IGNORED_SELECTOR = 'ruby, option, textarea, script, style, noscript, title, svg';
const STRUCTURAL_PARENT_DISPLAY_RE = /(?:^|-)flex$|(?:^|-)grid$|(?:^|-)box$/;
const JYUTPING_FONT_RE = /jyutping/i;

function isIgnoredElement(element: Element | null): boolean {
    if (!element) {
        return true;
    }
    if (element.closest(IGNORED_SELECTOR) !== null) {
        return true;
    }
    return element instanceof HTMLElement && element.isContentEditable;
}

function hasJyutpingFont(element: Element | null): boolean {
    if (!element) {
        return false;
    }
    return JYUTPING_FONT_RE.test(getComputedStyle(element).fontFamily);
}

/**
 * Check whether replacing a direct TextNode child of `element` with multiple
 * sibling <ruby> elements would shatter a flex, grid, or webkit-box layout
 * (causing nowrap overflow, unintended per-character gaps, or column stacking).
 */
function needsGroupWrapper(element: Element | null): boolean {
    let cur = element;
    while (cur) {
        const display = getComputedStyle(cur).display;
        if (display === 'contents') {
            cur = cur.parentElement;
            continue;
        }
        return STRUCTURAL_PARENT_DISPLAY_RE.test(display);
    }
    return false;
}

function getClosestLang(element: Element | null): string {
    return (element?.closest('[lang]:not([lang=""])') as HTMLElement | null)?.lang || '';
}

const port = browser.runtime.connect();
const mm: MessageManager<{ convert(msg: string): [string, string | null][] }> = new MessageManager(port);
const pendingNodes = new WeakMap<Node, string>();

const mo = new MutationObserver(changes => {
    for (const change of changes) {
        if (change.type === 'characterData') {
            const target = change.target;
            forEachText(target, convertText, getClosestLang(target.parentElement));
        } else {
            for (const node of change.addedNodes) {
                const element = node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;
                forEachText(node, convertText, getClosestLang(element));
            }
        }
    }
});

function forEachText(node: Node, callback: (node: Node) => void, lang = '') {
    if (node.nodeType === Node.TEXT_NODE) {
        if (!isTargetLang(lang) || isIgnoredElement(node.parentElement)) {
            return;
        }
        if (hasHanChar(node.nodeValue || '')) {
            callback(node);
        }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
        const element = node as Element;
        if (isIgnoredElement(element)) {
            return;
        }
        const effectiveLang = (element as HTMLElement).lang || lang;
        if (!isTargetLang(effectiveLang)) {
            return;
        }
        for (const child of element.childNodes) {
            forEachText(child, callback, effectiveLang);
        }
    }
}

const toneReplacements: Record<string, string> = {
    '1': 'ˉ¹',
    '2': '´²',
    '3': '-³',
    '4': 'ˎ₄',
    '5': 'ˏ₅',
    '6': 'ˍ₆',
};

const regex = /[1-6]/g;

async function convertText(node: Node) {
    const text = node.nodeValue || '';
    if (!text || pendingNodes.get(node) === text) {
        return;
    }
    const initialParent = node.parentElement;
    if (isIgnoredElement(initialParent) || hasJyutpingFont(initialParent)) {
        return;
    }
    // Read layout display before awaiting so initial-pass reads batch without layout thrashing.
    const initialNeedsWrap = needsGroupWrapper(initialParent);

    pendingNodes.set(node, text);
    try {
        const conversionResults = await mm.sendMessage('convert', text);
        if (pendingNodes.get(node) !== text || !node.isConnected || node.nodeValue !== text) {
            return;
        }
        const currentParent = node.parentElement;
        if (isIgnoredElement(currentParent) || (currentParent !== initialParent && hasJyutpingFont(currentParent))) {
            return;
        }
        const wrapInGroup = currentParent === initialParent ? initialNeedsWrap : needsGroupWrapper(currentParent);
        let container: DocumentFragment | HTMLSpanElement;
        if (wrapInGroup) {
            const group = document.createElement('span');
            group.classList.add('inject-jyutping-group');
            container = group;
        } else {
            container = document.createDocumentFragment();
        }
        for (const [k, v] of conversionResults) {
            if (v === null) {
                container.appendChild(document.createTextNode(k));
            } else {
                const processedV = contourEnabled ? v.replace(regex, digit => toneReplacements[digit]) : v;
                container.appendChild(makeRuby(k, processedV));
            }
        }
        node.parentNode?.replaceChild(container, node);
    } finally {
        if (pendingNodes.get(node) === text) {
            pendingNodes.delete(node);
        }
    }
}

let initialized = false;

function init() {
    if (initialized || !document.body) {
        return;
    }
    initialized = true;
    forEachText(document.body, convertText, document.body.lang || document.documentElement.lang);
    // Listen for new added nodes, or content changes of nodes
    mo.observe(document.body, {
        characterData: true,
        childList: true,
        subtree: true,
    });
}

browser.runtime.onMessage.addListener(msg => {
    if (typeof msg === 'object' && msg && 'name' in msg) {
        if (msg.name === 'do-inject-jyutping') {
            document.documentElement.classList.remove('inject-jyutping-hidden');
            init();
        } else if (msg.name === 'toggle-jyutping') {
            if (!initialized) {
                document.documentElement.classList.remove('inject-jyutping-hidden');
                init();
            } else {
                document.documentElement.classList.toggle('inject-jyutping-hidden');
            }
        }
    }
    return undefined;
});

type RubySize = 'sm' | 'md' | 'lg';

function normalizeRubySize(value: unknown): RubySize {
    return value === 'sm' || value === 'lg' ? value : 'md';
}

function applyRubySize(value: unknown) {
    document.documentElement.dataset['injectJyutpingSize'] = normalizeRubySize(value);
}

let contourEnabled: boolean = false;

browser.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local' && 'rubySize' in changes) {
        applyRubySize(changes['rubySize']?.newValue);
    }
});

async function autoInit() {
    const storage = await browser.storage.local.get(['enabled', 'contourEnabled', 'rubySize']);
    contourEnabled = storage['contourEnabled'] === true;
    applyRubySize(storage['rubySize']);
    if (storage['enabled'] !== false) {
        init();
    }
}

autoInit();
