[English](README-en.md)

<p align="center">
  <a href="https://canclid.org/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./assets/canclid-lockup-horizontal-on-dark.svg"/>
      <source media="(prefers-color-scheme: light)" srcset="./assets/canclid-lockup-horizontal.svg"/>
      <img src="./assets/canclid-lockup-horizontal.svg" alt="CanCLID 粵語計算語言學基礎建設組" width="240"/>
    </picture>
  </a>
</p>

<h1 align="center">注入粵拼 Inject Jyutping</h1>

<p align="center">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/%E6%8E%88%E6%AC%8A-BSD--2--Clause-0969da?style=flat&labelColor=12151C" alt="License: BSD-2-Clause" height="24"/></a>
  <a href="https://github.com/CanCLID/inject-jyutping/releases"><img src="https://img.shields.io/github/v/release/CanCLID/inject-jyutping?style=flat&label=%E7%A9%A9%E5%AE%9A%E7%89%88%E6%9C%AC&labelColor=12151C&color=0969da" alt="穩定版本" height="24"/></a>
  <a href="https://github.com/CanCLID/inject-jyutping/actions/workflows/build.yml"><img src="https://img.shields.io/github/actions/workflow/status/CanCLID/inject-jyutping/build.yml?style=flat&label=%E7%B7%A8%E8%AD%AF%E6%B8%AC%E8%A9%A6&labelColor=12151C&logo=github&logoColor=white" alt="編譯測試" height="24"/></a>
  <picture><source media="(prefers-color-scheme: dark)" srcset="./assets/badges/divider-dark.svg"/><source media="(prefers-color-scheme: light)" srcset="./assets/badges/divider-light.svg"/><img src="./assets/badges/divider-light.svg" alt="" height="24"/></picture>
  <a href="https://chrome.google.com/webstore/detail/inject-jyutping/lfgpgjkjglogbndlkikjgbbfoiofbdjp"><img src="https://img.shields.io/chrome-web-store/v/lfgpgjkjglogbndlkikjgbbfoiofbdjp?style=flat&label=Chrome&labelColor=12151C&color=0969da&logo=googlechrome&logoColor=white" alt="Chrome Web Store" height="24"/></a>
  <a href="https://addons.mozilla.org/firefox/addon/inject-jyutping/"><img src="https://img.shields.io/amo/v/inject-jyutping?style=flat&label=Firefox&labelColor=12151C&color=0969da&logo=firefoxbrowser&logoColor=white" alt="Firefox Add-ons" height="24"/></a>
  <picture><source media="(prefers-color-scheme: dark)" srcset="./assets/badges/divider-dark.svg"/><source media="(prefers-color-scheme: light)" srcset="./assets/badges/divider-light.svg"/><img src="./assets/badges/divider-light.svg" alt="" height="24"/></picture>
  <a href="https://jyutping.org/jyutping/"><picture><source media="(prefers-color-scheme: dark)" srcset="./assets/badges/jyutping-zh-dark.svg"/><source media="(prefers-color-scheme: light)" srcset="./assets/badges/jyutping-zh-light.svg"/><img src="./assets/badges/jyutping-zh-light.svg" alt="粵拼標準參考" height="24"/></picture></a>
  <a href="https://t.me/rime_cantonese"><picture><source media="(prefers-color-scheme: dark)" srcset="./assets/badges/telegram-zh-dark.svg"/><source media="(prefers-color-scheme: light)" srcset="./assets/badges/telegram-zh-light.svg"/><img src="./assets/badges/telegram-zh-light.svg" alt="Telegram 交流組" height="24"/></picture></a>
</p>

<p align="center">
  本項目由<a href="https://canclid.org/">粵語計算語言學基礎建設組 CanCLID</a>開發同維護，按「<a href="./LICENSE">BSD 2-Clause</a>」協議開源發佈。
</p>

<p align="center">
  <img src="./store/promo/marquee-1400x560.png" alt="注入粵拼 Inject Jyutping 預覽" width="840"/>
</p>

---

幫網頁漢字自動加粵拼，學習粵語拼音同粵語嘅強大工具，支援 Google Chrome、Mozilla Firefox 同 Microsoft Edge。

## 安裝

- **[Chrome Web Store](https://chrome.google.com/webstore/detail/inject-jyutping/lfgpgjkjglogbndlkikjgbbfoiofbdjp)**（適用於 Chrome、Edge 及其他 Chromium 瀏覽器）
- **[Firefox Browser Add-Ons](https://addons.mozilla.org/firefox/addon/inject-jyutping/)**
- **[GitHub Releases](https://github.com/CanCLID/inject-jyutping/releases)**（直接下載預編譯 ZIP 包）

## 主要功能

- **語境詞彙標音**：內置 [rime-cantonese](https://github.com/rime/rime-cantonese) 詞庫（經 [to-jyutping](https://github.com/CanCLID/to-jyutping)），根據語境自動揀啱讀音，支援繁體同簡體中文網頁。
- **聲韻調分色（預設開啓，可即時關閉）**：用清晰易睇、色覺友善嘅配色分開聲母（靛紫）、韻母（青綠）、陰調 1–3（琥珀橙）同陽調 4–6（緋紅），自動適應淺色、深色同彩色橫幅背景。
- **調形視覺顯示**：可以喺數字聲調（`zi6`）同調形符號（`ziˍ₆`）之間自由切換，一眼睇清粵語六個聲調嘅高低走勢。
- **三段大細即時調節**：提供「細／中／大」三級粵拼大細，一撳即刻生效唔使刷新頁面，仲會保留網頁原本嘅字體同整齊排版。
- **複製貼上唔帶粵拼**：粵拼標註唔會干擾選字同複製，複製網頁段落出嚟依然係乾乾淨淨嘅漢字。
- **快捷鍵**：隨時撳 <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>J</kbd>（可以喺瀏覽器擴充功能快捷鍵度自訂）開關目前分頁嘅粵拼顯示。
- **選定文字注入**：淨係想標部份文字？選定文字之後右鍵選單揀「注入粵拼」，單獨幫指定文字標粵拼。
- **完全離線、保障私隱**：所有轉換全部喺本機完成，唔會收集或者傳送任何瀏覽內容去外部伺服器。

## 效果預覽

| 彈出設定面板 | 選定文字右鍵單獨注入 |
| :---: | :---: |
| <img src="./store/screenshots/01-popup-ui.png" alt="彈出設定面板預覽" width="420"/> | <img src="./store/screenshots/08-selection-inject-yue.png" alt="選定文字右鍵單獨注入預覽" width="420"/> |
| **粵拼網站文章頁（深藍橫幅＋單色標音）** | **粵文維基百科詞條（聲韻分色＋趙氏調形）** |
| <img src="./store/screenshots/02-jyutping-org.png" alt="jyutping.org 文章預覽" width="420"/> | <img src="./store/screenshots/03-wiki-article.png" alt="粵文維基百科詞條預覽" width="420"/> |

## 開發

執行以下命令安裝依賴並啓動開發模式：

```sh
npm i
npm start
```

再去瀏覽器「擴充功能」頁撳「載入未封裝項目」並揀選 `dist` 資料夾。

要產生用於發佈嘅版本，請執行：

```sh
npm run build
```

## 致謝

感謝 [canto.hk 粵語工房（Visual Fonts）](https://canto.hk/visual-fonts/) 提供粵語字音數據。

## 已知限制與聯絡

- **Google Docs**：自從 2021 年開始，Google Docs 改用基於 canvas 嘅渲染方式，令本程式無法獲取文件內嘅文本，所以冇辦法繼續為 Google Docs 入面嘅漢字標註粵拼（詳見 [Google Workspace 更新公告](https://workspaceupdates.googleblog.com/2021/05/Google-Docs-Canvas-Based-Rendering-Update.html)）。
- **粵拼標準參考**：[jyutping.org](https://jyutping.org/)
- **意見反饋**：歡迎提交 [GitHub Issue](https://github.com/CanCLID/inject-jyutping/issues) 或電郵至 [support@jyutping.org](mailto:support@jyutping.org)
