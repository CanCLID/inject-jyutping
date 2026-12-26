import browser from 'webextension-polyfill';

import './index.css';

type RubySize = 'sm' | 'md' | 'lg';

const i = browser.i18n.getMessage;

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
const sizeSmLabel = document.getElementById('size-sm-label') as HTMLSpanElement;
const sizeMdLabel = document.getElementById('size-md-label') as HTMLSpanElement;
const sizeLgLabel = document.getElementById('size-lg-label') as HTMLSpanElement;
const rubySizeRts = Array.from(rubySizePanel.querySelectorAll('rt'));

const refreshPrompt = document.getElementById('refresh-prompt') as HTMLDivElement;
const refreshPromptText = document.getElementById('refresh-prompt-text') as HTMLParagraphElement;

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

function syncPreview() {
    const enabled = autoInjectCheckbox.checked;
    const contourEnabled = toneContourRadio.checked;
    const rubySize = getSelectedRubySize();

    autoInjectRow.dataset['active'] = String(enabled);
    contourDisplayPanel.dataset['active'] = 'true';
    contourDisplayPanel.dataset['contour'] = String(contourEnabled);
    rubySizePanel.dataset['active'] = 'true';
    rubySizePanel.dataset['size'] = rubySize;

    for (const rt of autoInjectRts) {
        const nextText = contourEnabled ? rt.dataset['contour'] : rt.dataset['plain'];
        if (nextText) {
            rt.textContent = nextText;
        }
        rt.setAttribute('aria-hidden', String(!enabled));
    }

    for (const rt of [...contourDisplayRts, ...rubySizeRts]) {
        const nextText = contourEnabled ? rt.dataset['contour'] : rt.dataset['plain'];
        if (nextText) {
            rt.textContent = nextText;
        }
        rt.setAttribute('aria-hidden', 'false');
    }
}

function syncRefreshNotice() {
    const changed = autoInjectCheckbox.checked !== initialEnabled || toneContourRadio.checked !== initialContourEnabled;
    refreshPrompt.dataset['visible'] = String(changed);
}

/* Initialize state */
(async () => {
    document.documentElement.lang = i('langCode');
    autoInjectNativeText.textContent = i('popupCheckboxText');
    contourDisplayNativeText.textContent = i('popupContourCheckboxText');
    rubySizeNativeText.textContent = i('popupRubySizeText');
    sizeSmLabel.textContent = i('rubySizeSmall') || '細';
    sizeMdLabel.textContent = i('rubySizeMedium') || '中';
    sizeLgLabel.textContent = i('rubySizeLarge') || '大';
    refreshPromptText.textContent = i('refreshPromptText');

    const storage = await browser.storage.local.get(['enabled', 'contourEnabled', 'rubySize']);
    initialEnabled = storage['enabled'] !== false;
    initialContourEnabled = storage['contourEnabled'] === true;
    const initialSize = normalizeRubySize(storage['rubySize']);

    autoInjectCheckbox.checked = initialEnabled;
    tonePlainRadio.checked = !initialContourEnabled;
    toneContourRadio.checked = initialContourEnabled;
    sizeSmRadio.checked = initialSize === 'sm';
    sizeMdRadio.checked = initialSize === 'md';
    sizeLgRadio.checked = initialSize === 'lg';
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
