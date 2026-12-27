import browser from 'webextension-polyfill';

import './index.css';

type RubySize = 'sm' | 'md' | 'lg';

const i = browser.i18n.getMessage;
const JYUTPING_SPLIT_RE = /^(?:(gw|kw|ng|[bpmfdtnlgkhwzcsj])(?=[aeiou]|yu|m[1-6]|ng[1-6])|())([a-z]+)([1-6])$/;

const autoInjectRow = document.getElementById('auto-inject') as HTMLDivElement;
const autoInjectNativeText = document.getElementById('auto-inject-native-text') as HTMLDivElement;
const autoInjectCheckbox = document.getElementById('auto-inject-checkbox') as HTMLInputElement;
const autoInjectRts = Array.from(autoInjectRow.querySelectorAll('rt'));

const contourDisplayPanel = document.getElementById('contour-display') as HTMLDivElement;
const contourDisplayNativeText = document.getElementById('contour-display-native-text') as HTMLDivElement;
const tonePlainRadio = document.getElementById('tone-plain-radio') as HTMLInputElement;
const toneContourRadio = document.getElementById('tone-contour-radio') as HTMLInputElement;
const toneContourSwatch = document.getElementById('tone-contour-swatch') as HTMLSpanElement;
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

function renderSegmentedSyllable(target: HTMLElement, plainSyllable: string, contourEnabled: boolean, colorize = true) {
    const match = plainSyllable.match(JYUTPING_SPLIT_RE);
    if (!match) {
        target.textContent = plainSyllable;
        return;
    }
    const initial = match[1] || '';
    const finalPart = match[3] || '';
    const toneDigit = match[4] || '';
    const toneRegClass = toneDigit <= '3' ? 'jp-t--high' : 'jp-t--low';

    const frag = document.createDocumentFragment();
    if (initial) {
        const sI = document.createElement('span');
        if (colorize) {
            sI.className = 'jp-i';
        }
        sI.textContent = initial;
        frag.appendChild(sI);
    }
    const sF = document.createElement('span');
    if (colorize) {
        sF.className = 'jp-f';
    }
    sF.textContent = finalPart;
    frag.appendChild(sF);

    if (contourEnabled) {
        const sC = document.createElement('span');
        sC.className = colorize ? `jp-c jp-c--${toneDigit} ${toneRegClass}` : `jp-c jp-c--${toneDigit}`;
        sC.setAttribute('aria-hidden', 'true');
        frag.appendChild(sC);
    }

    const sT = document.createElement('span');
    const baseToneClass = colorize ? `jp-t ${toneRegClass}` : 'jp-t';
    sT.className = contourEnabled ? `${baseToneClass} jp-t--contour jp-t--t${toneDigit}` : baseToneClass;
    sT.textContent = toneDigit;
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

    renderSegmentedSyllable(toneContourSwatch, 'zi6', true, false);
    renderSegmentedSyllable(colorOffSwatch, 'zi6', contourEnabled, false);
    renderSegmentedSyllable(colorOnSwatch, 'zi6', contourEnabled, true);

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
    const changed = autoInjectCheckbox.checked !== initialEnabled;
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
    const initialContourEnabled = storage['contourEnabled'] === true;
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
    syncRefreshNotice();
    window.close();
});
