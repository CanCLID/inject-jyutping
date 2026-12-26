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

const toneReplacements: Record<string, string> = {
    '1': 'ˉ¹',
    '2': '´²',
    '3': '-³',
    '4': 'ˎ₄',
    '5': 'ˏ₅',
    '6': 'ˍ₆',
};

const regex = /[1-6]/g;
const JYUTPING_SPLIT_RE = /^(?:(gw|kw|ng|[bpmfdtnlgkhwzcsj])(?=[aeiou]|yu|m[1-6]|ng[1-6])|())([a-z]+)([1-6])$/;

/**
 * Create a ruby element with the character and its pronunciation split into
 * initial, final, and tone pseudo-element slots so each part can be colored
 * independently without introducing selectable text nodes inside <rt>.
 */
function makeRuby(ch: string, rawPronunciation: string, isLightText: boolean): Element {
    const ruby = document.createElement('ruby');
    ruby.classList.add('inject-jyutping');
    if (isLightText) {
        ruby.dataset['lightText'] = '1';
    }
    ruby.textContent = ch;

    const rt = document.createElement('rt');
    rt.lang = 'yue-Latn';

    const match = rawPronunciation.match(JYUTPING_SPLIT_RE);
    const finalSpan = document.createElement('span');
    let displayLen: number;

    if (match) {
        const initial = match[1] || '';
        const finalPart = match[3] || '';
        const toneDigit = match[4] || '';
        const toneDisplay = contourEnabled ? toneReplacements[toneDigit] || toneDigit : toneDigit;

        if (initial) {
            rt.dataset['i'] = initial;
        }
        finalSpan.dataset['f'] = finalPart;
        rt.dataset['t'] = toneDisplay;
        rt.dataset['reg'] = toneDigit <= '3' ? 'high' : 'low';
        displayLen = initial.length + finalPart.length + toneDisplay.length;
    } else {
        const processed = contourEnabled ? rawPronunciation.replace(regex, digit => toneReplacements[digit]) : rawPronunciation;
        finalSpan.dataset['f'] = processed;
        displayLen = processed.length;
    }

    if (displayLen >= 6) {
        rt.dataset['width'] = 'long';
    } else if (displayLen === 5) {
        rt.dataset['width'] = 'mid';
    }

    rt.appendChild(finalSpan);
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

function isLightCssColor(color: string): boolean {
    const rgbMatch = color.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
    if (rgbMatch) {
        const r = Number(rgbMatch[1]) / 255;
        const g = Number(rgbMatch[2]) / 255;
        const b = Number(rgbMatch[3]) / 255;
        return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55;
    }
    const okMatch = color.match(/ok(?:lab|lch)\(\s*([\d.]+)(%?)/i);
    if (okMatch) {
        const l = okMatch[2] === '%' ? Number(okMatch[1]) / 100 : Number(okMatch[1]);
        return l > 0.65;
    }
    const labMatch = color.match(/(?:^|[^k])(?:lab|lch)\(\s*([\d.]+)(%?)/i);
    if (labMatch) {
        return Number(labMatch[1]) > 62;
    }
    const colorFnMatch = color.match(/color\(\s*[a-z0-9-]+\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i);
    if (colorFnMatch) {
        const r = Number(colorFnMatch[1]);
        const g = Number(colorFnMatch[2]);
        const b = Number(colorFnMatch[3]);
        return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55;
    }
    return false;
}

interface ParentStyleInfo {
    skipFont: boolean;
    needsWrap: boolean;
    isLightText: boolean;
}

/**
 * Inspect the parent's computed style once to detect Jyutping webfonts,
 * flex/grid/webkit-box containers that need a single wrapper item, and whether
 * the local text color is light (dark mode or dark/colored banners).
 */
function inspectParentStyle(element: Element | null): ParentStyleInfo {
    if (!element) {
        return { skipFont: true, needsWrap: false, isLightText: false };
    }
    const style = getComputedStyle(element);
    const skipFont = JYUTPING_FONT_RE.test(style.fontFamily);
    const isLightText = isLightCssColor(style.color);

    let needsWrap = false;
    let cur: Element | null = element;
    let curDisplay = style.display;
    while (cur) {
        if (curDisplay === 'contents') {
            cur = cur.parentElement;
            curDisplay = cur ? getComputedStyle(cur).display : '';
            continue;
        }
        needsWrap = STRUCTURAL_PARENT_DISPLAY_RE.test(curDisplay);
        break;
    }

    return { skipFont, needsWrap, isLightText };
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

async function convertText(node: Node) {
    const text = node.nodeValue || '';
    if (!text || pendingNodes.get(node) === text) {
        return;
    }
    const initialParent = node.parentElement;
    if (isIgnoredElement(initialParent)) {
        return;
    }
    // Read computed styles before awaiting so initial-pass reads batch without layout thrashing.
    const initialStyle = inspectParentStyle(initialParent);
    if (initialStyle.skipFont) {
        return;
    }

    pendingNodes.set(node, text);
    try {
        const conversionResults = await mm.sendMessage('convert', text);
        if (pendingNodes.get(node) !== text || !node.isConnected || node.nodeValue !== text) {
            return;
        }
        const currentParent = node.parentElement;
        if (isIgnoredElement(currentParent)) {
            return;
        }
        const styleInfo = currentParent === initialParent ? initialStyle : inspectParentStyle(currentParent);
        if (styleInfo.skipFont) {
            return;
        }

        let container: DocumentFragment | HTMLSpanElement;
        if (styleInfo.needsWrap) {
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
                container.appendChild(makeRuby(k, v, styleInfo.isLightText));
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

function collectRangeTextNodes(range: Range): Text[] {
    if (range.collapsed) {
        return [];
    }
    const { startContainer, startOffset, endContainer, endOffset, commonAncestorContainer } = range;

    if (startContainer === endContainer && startContainer.nodeType === Node.TEXT_NODE) {
        const textNode = startContainer as Text;
        if (isIgnoredElement(textNode.parentElement) || startOffset >= endOffset || startOffset >= textNode.data.length) {
            return [];
        }
        if (endOffset < textNode.data.length) {
            textNode.splitText(endOffset);
        }
        const target = startOffset > 0 ? textNode.splitText(startOffset) : textNode;
        return [target];
    }

    const walker = document.createTreeWalker(commonAncestorContainer, NodeFilter.SHOW_TEXT);
    const rawNodes: Text[] = [];
    let current = walker.nextNode();
    while (current) {
        const textNode = current as Text;
        if (
            !isIgnoredElement(textNode.parentElement) &&
            range.intersectsNode(textNode) &&
            !(textNode === startContainer && startOffset >= textNode.data.length) &&
            !(textNode === endContainer && endOffset === 0)
        ) {
            rawNodes.push(textNode);
        }
        current = walker.nextNode();
    }

    const targets: Text[] = [];
    for (const node of rawNodes) {
        let target = node;
        if (node === endContainer && endOffset < node.data.length) {
            node.splitText(endOffset);
        }
        if (node === startContainer && startOffset > 0) {
            target = node.splitText(startOffset);
        }
        targets.push(target);
    }
    return targets;
}

function injectSelection() {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
        return;
    }
    const ranges: Range[] = [];
    for (let idx = 0; idx < selection.rangeCount; idx++) {
        const range = selection.getRangeAt(idx);
        if (!range.collapsed) {
            ranges.push(range.cloneRange());
        }
    }
    if (ranges.length === 0) {
        return;
    }

    document.documentElement.classList.remove('inject-jyutping-hidden');
    const targets: Text[] = [];
    for (const range of ranges) {
        targets.push(...collectRangeTextNodes(range));
    }
    selection.removeAllRanges();

    for (const textNode of targets) {
        forEachText(textNode, convertText, getClosestLang(textNode.parentElement));
    }
}

browser.runtime.onMessage.addListener(msg => {
    if (typeof msg === 'object' && msg && 'name' in msg) {
        if (msg.name === 'do-inject-jyutping') {
            document.documentElement.classList.remove('inject-jyutping-hidden');
            init();
        } else if (msg.name === 'do-inject-jyutping-selection') {
            injectSelection();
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

function applyColorMode(value: unknown) {
    document.documentElement.dataset['injectJyutpingColor'] = value === false ? 'off' : 'on';
}

let contourEnabled: boolean = false;

browser.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local') {
        return;
    }
    if ('rubySize' in changes) {
        applyRubySize(changes['rubySize']?.newValue);
    }
    if ('colorEnabled' in changes) {
        applyColorMode(changes['colorEnabled']?.newValue);
    }
});

async function autoInit() {
    const storage = await browser.storage.local.get(['enabled', 'contourEnabled', 'rubySize', 'colorEnabled']);
    contourEnabled = storage['contourEnabled'] === true;
    applyRubySize(storage['rubySize']);
    applyColorMode(storage['colorEnabled']);
    if (storage['enabled'] !== false) {
        init();
    }
}

autoInit();
