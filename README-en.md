[粵語](README.md)

<p align="center">
  <a href="https://canclid.org/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./assets/canclid-lockup-horizontal-on-dark.svg"/>
      <source media="(prefers-color-scheme: light)" srcset="./assets/canclid-lockup-horizontal.svg"/>
      <img src="./assets/canclid-lockup-horizontal.svg" alt="CanCLID — Cantonese Computational Linguistics Infrastructure Development Workgroup" width="240"/>
    </picture>
  </a>
</p>

<h1 align="center">注入粵拼 Inject Jyutping</h1>

<p align="center">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-BSD--2--Clause-0969da?style=flat&labelColor=12151C" alt="License: BSD-2-Clause" height="24"/></a>
  <a href="https://github.com/CanCLID/inject-jyutping/releases"><img src="https://img.shields.io/github/v/release/CanCLID/inject-jyutping?style=flat&label=Release&labelColor=12151C&color=0969da" alt="Release" height="24"/></a>
  <a href="https://github.com/CanCLID/inject-jyutping/actions/workflows/build.yml"><img src="https://img.shields.io/github/actions/workflow/status/CanCLID/inject-jyutping/build.yml?style=flat&label=Build&labelColor=12151C&logo=github&logoColor=white" alt="Build Status" height="24"/></a>
  <picture><source media="(prefers-color-scheme: dark)" srcset="./assets/badges/divider-dark.svg"/><source media="(prefers-color-scheme: light)" srcset="./assets/badges/divider-light.svg"/><img src="./assets/badges/divider-light.svg" alt="" height="24"/></picture>
  <a href="https://chrome.google.com/webstore/detail/inject-jyutping/lfgpgjkjglogbndlkikjgbbfoiofbdjp"><img src="https://img.shields.io/chrome-web-store/v/lfgpgjkjglogbndlkikjgbbfoiofbdjp?style=flat&label=Chrome&labelColor=12151C&color=0969da&logo=googlechrome&logoColor=white" alt="Chrome Web Store" height="24"/></a>
  <a href="https://addons.mozilla.org/firefox/addon/inject-jyutping/"><img src="https://img.shields.io/amo/v/inject-jyutping?style=flat&label=Firefox&labelColor=12151C&color=0969da&logo=firefoxbrowser&logoColor=white" alt="Firefox Add-ons" height="24"/></a>
  <picture><source media="(prefers-color-scheme: dark)" srcset="./assets/badges/divider-dark.svg"/><source media="(prefers-color-scheme: light)" srcset="./assets/badges/divider-light.svg"/><img src="./assets/badges/divider-light.svg" alt="" height="24"/></picture>
  <a href="https://jyutping.org/en/jyutping/"><picture><source media="(prefers-color-scheme: dark)" srcset="./assets/badges/jyutping-en-dark.svg"/><source media="(prefers-color-scheme: light)" srcset="./assets/badges/jyutping-en-light.svg"/><img src="./assets/badges/jyutping-en-light.svg" alt="Jyutping Standard" height="24"/></picture></a>
  <a href="https://t.me/rime_cantonese"><picture><source media="(prefers-color-scheme: dark)" srcset="./assets/badges/telegram-en-dark.svg"/><source media="(prefers-color-scheme: light)" srcset="./assets/badges/telegram-en-light.svg"/><img src="./assets/badges/telegram-en-light.svg" alt="Telegram Group" height="24"/></picture></a>
</p>

<p align="center">
  Developed and maintained by the <a href="https://canclid.org/">Cantonese Computational Linguistics Infrastructure Development Workgroup (CanCLID)</a>.<br/>
  Released under the <a href="./LICENSE">BSD 2-Clause License</a>.
</p>

<p align="center">
  <img src="./store/promo/marquee-1400x560.png" alt="Inject Jyutping Preview" width="840"/>
</p>

---

Automatically adds Cantonese pronunciation (LSHK Jyutping) to Chinese characters on webpages — a powerful tool for learning Jyutping and Cantonese, available for Google Chrome, Mozilla Firefox, and Microsoft Edge.

## Install

- **[Chrome Web Store](https://chrome.google.com/webstore/detail/inject-jyutping/lfgpgjkjglogbndlkikjgbbfoiofbdjp)** (for Chrome, Edge, and other Chromium browsers)
- **[Firefox Browser Add-Ons](https://addons.mozilla.org/firefox/addon/inject-jyutping/)**
- **[GitHub Releases](https://github.com/CanCLID/inject-jyutping/releases)** (prebuilt ZIP packages)

## Key Features

- **Context-Aware Word Pronunciation**: Powered by the built-in [rime-cantonese](https://github.com/rime/rime-cantonese) lexicon (via [to-jyutping](https://github.com/CanCLID/to-jyutping)) to automatically select the right pronunciation in context across both Traditional and Simplified Chinese webpages.
- **Color-Coded Phonetics (Default ON, Can Be Turned Off)**: Distinguishes initials (indigo-violet), finals (teal), upper tones 1–3 (amber), and lower tones 4–6 (crimson) with a color-blind-friendly palette that automatically adapts to light themes, dark modes, and colored banners.
- **Visual Tone Contours**: Switch freely between numeric tones (`zi6`) and tone contour marks (`ziˍ₆`) to see the pitch contours of Cantonese's six tones at a glance.
- **Live 3-Step Sizing**: Choose from Small / Medium / Large (`細 / 中 / 大`) annotation sizes with instant live preview and no page reload, preserving the webpage's original typeface and clean layout.
- **Clean Copy & Paste**: Annotations never interfere with text selection or copying — copied paragraphs remain pure Chinese characters.
- **Keyboard Shortcut**: Press <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>J</kbd> (customizable in browser extension shortcut settings) to toggle Jyutping on the current tab anytime.
- **Annotate Selected Text**: Only want to annotate part of a page? Highlight the text and choose **Inject Jyutping** from the right-click menu to annotate just your selection.
- **100% Offline & Private**: All conversion happens locally on your device — no browsing content is ever collected or sent to external servers.

## Preview

| Popup Controls | Right-Click Selection Injection |
| :---: | :---: |
| <img src="./store/screenshots/01-popup-ui.png" alt="Popup controls" width="420"/> | <img src="./store/screenshots/08-selection-inject-yue.png" alt="Right-click selection injection" width="420"/> |
| **jyutping.org (Monochrome on Colored Banner)** | **Cantonese Wikipedia (Color-Coded & Tone Contours)** |
| <img src="./store/screenshots/02-jyutping-org.png" alt="jyutping.org preview" width="420"/> | <img src="./store/screenshots/03-wiki-article.png" alt="Cantonese Wikipedia preview" width="420"/> |

## Development

Run the following commands to install dependencies and start watch mode:

```sh
npm i
npm start
```

Then open your browser's Extensions page, click **Load Unpacked**, and select the `dist` directory.

To create a production build, run:

```sh
npm run build
```

## Acknowledgements

Thank you to [canto.hk Visual Fonts](https://canto.hk/visual-fonts/) for providing Cantonese pronunciation data.

## Known Limitations & Contact

- **Google Docs**: Since 2021, Google Docs switched to canvas-based rendering, preventing extensions from accessing document text inside Google Docs ([Google Workspace update](https://workspaceupdates.googleblog.com/2021/05/Google-Docs-Canvas-Based-Rendering-Update.html)).
- **Jyutping Standard**: [jyutping.org](https://jyutping.org/)
- **Feedback & Support**: Open a [GitHub Issue](https://github.com/CanCLID/inject-jyutping/issues) or email [support@jyutping.org](mailto:support@jyutping.org)
