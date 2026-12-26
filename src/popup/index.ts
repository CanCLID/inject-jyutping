import browser from 'webextension-polyfill';

import './index.css';

type RubySize = 'sm' | 'md' | 'lg';

const i = browser.i18n.getMessage;
const JYUTPING_SPLIT_RE = /^(?:(gw|kw|ng|[bpmfdtnlgkhwzcsj])(?=[aeiou]|yu|m[1-6]|ng[1-6])|())([a-z]+)([1-6])$/;
const toneReplacements: Record<string, string> = {
    '1': 'ˉ¹',
    '2': '´²',
    '3': '-³',
    '4': 'ˎ₄',
    '5': 'ˏ₅',
    '6': 'ˍ₆',
};

const autoInjectRow = document.getElementById('auto-inject') as HTMLDivElement;
const autoInjectNativeText = document.getElementById('auto-inject-native-text') as HTMLDivElement;
const autoInjectCheckbox = document.getElementById('auto-inject-checkbox') as HTMLInputElement;
const autoInjectRts = Array.from(autoInjectRow.querySelectorAll('rt'));

const contourDisplayPanel = document.getElementById('contour-display') as HTMLDivElement;
const contourDisplayNativeText = document.getElementById('contour-display-native-text') as HTMLDivElement;
const tonePlainRadio = document.getElementById('tone-plain-radio') as HTMLInputElement;
const toneContourRadio = document.getElementById('tone-contour-radio') as HTMLInputElement;
const contourDisplayRts = Array.from(contourDisplayPanel.querySelectorAll('rt'));

const rubySizePanel = document.getElementById('ruby-size') as HTMLDivElement;
const rubySizeNativeText = document.getElementById('ruby-size-native-text') as HTMLDivElement;
const sizeSmRadio = document.getElementById('size-sm-radio') as HTMLInputElement;
const sizeMdRadio = document.getElementById('size-md-radio') as HTMLInputElement;
const sizeLgRadio = document.getElementById('size-lg-radio') as HTMLInputElement;
const rubySizeRts = Array.from(rubySizePanel.querySelectorAll('rt'));

const colorModePanel = document.getElementById('color-mode') as HTMLDivElement;
const colorModeNativeText = document.getElementById('color-mode-native-text') as HTMLDivElement;
const colorOffRadio = document.getElementById('color-off-radio') as HTMLInputElement;
const colorOnRadio = document.getElementById('color-on-radio') as HTMLInputElement;
const colorOffSwatch = document.getElementById('color-off-swatch') as HTMLSpanElement;
const colorOnSwatch = document.getElementById('color-on-swatch') as HTMLSpanElement;
const colorModeRts = Array.from(colorModePanel.querySelectorAll('rt'));

const refreshPrompt = document.getElementById('refresh-prompt') as HTMLDivElement;
const refreshPromptText = document.getElementById('refresh-prompt-text') as HTMLParagraphElement;
const refreshButton = document.getElementById('refresh-button') as HTMLButtonElement;
const refreshButtonText = document.getElementById('refresh-button-text') as HTMLSpanElement;

let initialEnabled = true;
let initialContourEnabled = false;

function normalizeRubySize(value: unknown): RubySize {
    return value === 'sm' || value === 'lg' ? value : 'md';
}

function getSelectedRubySize(): RubySize {
    if (sizeSmRadio.checked) {
        return 'sm';
    }
    if (sizeLgRadio.checked) {
        return 'lg';
    }
    return 'md';
}

function renderSegmentedSyllable(target: HTMLElement, plainSyllable: string, contourEnabled: boolean) {
    const match = plainSyllable.match(JYUTPING_SPLIT_RE);
    if (!match) {
        target.textContent = contourEnabled ? plainSyllable.replace(/[1-6]/g, d => toneReplacements[d]) : plainSyllable;
        return;
    }
    const initial = match[1] || '';
    const finalPart = match[3] || '';
    const toneDigit = match[4] || '';
    const toneDisplay = contourEnabled ? toneReplacements[toneDigit] || toneDigit : toneDigit;

    const frag = document.createDocumentFragment();
    if (initial) {
        const sI = document.createElement('span');
        sI.className = 'jp-i';
        sI.textContent = initial;
        frag.appendChild(sI);
    }
    const sF = document.createElement('span');
    sF.className = 'jp-f';
    sF.textContent = finalPart;
    frag.appendChild(sF);

    const sT = document.createElement('span');
    sT.className = toneDigit <= '3' ? 'jp-t jp-t--high' : 'jp-t jp-t--low';
    sT.textContent = toneDisplay;
    frag.appendChild(sT);

    target.replaceChildren(frag);
}

function syncPreview() {
    const enabled = autoInjectCheckbox.checked;
    const contourEnabled = toneContourRadio.checked;
    const rubySize = getSelectedRubySize();
    const colorEnabled = colorOnRadio.checked;

    autoInjectRow.dataset['active'] = String(enabled);
    contourDisplayPanel.dataset['active'] = 'true';
    contourDisplayPanel.dataset['contour'] = String(contourEnabled);
    rubySizePanel.dataset['active'] = 'true';
    rubySizePanel.dataset['size'] = rubySize;
    colorModePanel.dataset['active'] = 'true';
    colorModePanel.dataset['color'] = colorEnabled ? 'on' : 'off';
    document.body.dataset['size'] = rubySize;
    document.body.dataset['color'] = colorEnabled ? 'on' : 'off';

    colorOffSwatch.textContent = contourEnabled ? 'ziˍ₆' : 'zi6';
    renderSegmentedSyllable(colorOnSwatch, 'zi6', contourEnabled);

    for (const rt of autoInjectRts) {
        const plain = rt.dataset['plain'];
        if (plain) {
            renderSegmentedSyllable(rt, plain, contourEnabled);
        }
        rt.setAttribute('aria-hidden', String(!enabled));
    }

    for (const rt of [...contourDisplayRts, ...rubySizeRts, ...colorModeRts]) {
        const plain = rt.dataset['plain'];
        if (plain) {
            renderSegmentedSyllable(rt, plain, contourEnabled);
        }
        rt.setAttribute('aria-hidden', 'false');
    }
}

function syncRefreshNotice() {
    const changed = autoInjectCheckbox.checked !== initialEnabled || toneContourRadio.checked !== initialContourEnabled;
    refreshPrompt.dataset['visible'] = String(changed);
    refreshPrompt.setAttribute('aria-hidden', String(!changed));
    refreshButton.tabIndex = changed ? 0 : -1;
}

/* Initialize state */
(async () => {
    document.documentElement.lang = i('langCode');
    autoInjectNativeText.textContent = i('popupCheckboxText');
    contourDisplayNativeText.textContent = i('popupContourCheckboxText');
    rubySizeNativeText.textContent = i('popupRubySizeText');
    colorModeNativeText.textContent = i('popupColorModeText');
    refreshPromptText.textContent = i('refreshPromptText');
    refreshButtonText.textContent = i('refreshButtonText') || '刷新';

    const storage = await browser.storage.local.get(['enabled', 'contourEnabled', 'rubySize', 'colorEnabled']);
    initialEnabled = storage['enabled'] !== false;
    initialContourEnabled = storage['contourEnabled'] === true;
    const initialSize = normalizeRubySize(storage['rubySize']);
    const initialColorEnabled = storage['colorEnabled'] !== false;

    autoInjectCheckbox.checked = initialEnabled;
    tonePlainRadio.checked = !initialContourEnabled;
    toneContourRadio.checked = initialContourEnabled;
    sizeSmRadio.checked = initialSize === 'sm';
    sizeMdRadio.checked = initialSize === 'md';
    sizeLgRadio.checked = initialSize === 'lg';
    colorOffRadio.checked = !initialColorEnabled;
    colorOnRadio.checked = initialColorEnabled;
    syncPreview();

    requestAnimationFrame(() => {
        document.body.dataset['ready'] = 'true';
    });
})();

/* Handle state change */
autoInjectCheckbox.addEventListener('change', () => {
    browser.storage.local.set({ enabled: autoInjectCheckbox.checked });
    syncPreview();
    syncRefreshNotice();
});

for (const radio of [tonePlainRadio, toneContourRadio]) {
    radio.addEventListener('change', () => {
        if (!radio.checked) {
            return;
        }
        browser.storage.local.set({ contourEnabled: toneContourRadio.checked });
        syncPreview();
        syncRefreshNotice();
    });
}

for (const radio of [sizeSmRadio, sizeMdRadio, sizeLgRadio]) {
    radio.addEventListener('change', () => {
        if (!radio.checked) {
            return;
        }
        browser.storage.local.set({ rubySize: getSelectedRubySize() });
        syncPreview();
    });
}

for (const radio of [colorOffRadio, colorOnRadio]) {
    radio.addEventListener('change', () => {
        if (!radio.checked) {
            return;
        }
        browser.storage.local.set({ colorEnabled: colorOnRadio.checked });
        syncPreview();
    });
}

refreshButton.addEventListener('click', async () => {
    try {
        const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
        if (tab?.id !== undefined) {
            await browser.tabs.reload(tab.id);
        }
    } catch {
        // Ignore tabs that cannot be reloaded (e.g., restricted browser pages).
    }
    initialEnabled = autoInjectCheckbox.checked;
    initialContourEnabled = toneContourRadio.checked;
    syncRefreshNotice();
    window.close();
});
