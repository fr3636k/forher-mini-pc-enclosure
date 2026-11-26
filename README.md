# 豐禾｜超音波錄影盒 3D 設計提案

目前版本：**V15（紙箱原型）**

- 公開展示：<https://fr3636k.github.io/forher-mini-pc-enclosure/>
- 公開原始碼：[fr3636k/forher-mini-pc-enclosure](https://github.com/fr3636k/forher-mini-pc-enclosure)

在瀏覽器展示超音波錄影盒的設計：一個放在超音波機左側、裝小主機與影像擷取器的 19 × 14 × 7 cm 盒子。可以旋轉縮放 3D 模型、切換視角、查看每條線怎麼接、看七片紙板拆解，並下載設計圖（PDF）與 3D 模型（GLB）。

網站只做設計展示，不會操作診間設備、錄影、讀取健保卡或處理病患資料。

## 設計內容

老師要求先用紙箱做出等大實體，再說明尺寸。網站與 3D 模型依紙箱實物（照片與影片）製作。

| 項目 | 尺寸 | 來源 |
| --- | --- | --- |
| 外觀 | 長 19 × 深 14 × 高 7 cm | 實物 |
| F 圓洞板 | 8 × 7 cm，背面左端 | 實物 |
| G 隔板 | 8 × 7 cm，從背面往前立 8 cm | 實物 |
| 圓洞（前、後各一） | 直徑約 1.8 cm，前後對齊 | 照片估計 |
| 隔板位置 | 距左端約 5.5 cm，隔出左側小格 | 照片估計 |
| 前側門 | 19 × 7 cm 整片，沿左端折線向外打開 | 影片 |
| 背面開口 | 圓洞板以外約 11 × 7 cm 開放，主機接頭外露 | 照片 |
| 主機 | 參考 124 × 124 × 53.7 mm，放隔板右側 | 參考規格 |
| 擷取器 | 參考 44 × 90 × 18 mm，放左格，HDMI 端朝前、USB 端朝後 | 參考規格 |

紙板共 7 片：A 上板、B 底板、C 左板、D 右板、E 前側門、F 圓洞板、G 隔板。詳細規格見 [木作規格.md](木作規格.md)。

### 放置與接線

紙箱放在超音波機左側、操作台下方，背面朝機身，前側門朝外。

| 線路 | 走法 |
| --- | --- |
| ① 影像（藍） | 超音波機 HDMI 輸出 → 繞到紙箱前面 → 前側門圓孔 → 擷取器 HDMI IN；擷取器 USB → 背面圓洞 → 主機背面 USB |
| ② 讀卡（青） | 超音波機上方的 USB 讀卡機 → 往後沿操作台 → 背面開口 → 主機背面 USB |
| ③ 電源（橙） | 插座 → 盒外變壓器 → 主機背面 DC（從背面看在開口右邊，靠圓洞板） |
| ④ 網路（紫） | 牆上網路孔 → 主機背面網路孔 |

主機背面 HDMI／DP 是輸出，不接超音波影像；另一個網路孔備用。詳見 [設備與接線說明.md](設備與接線說明.md)。

### 待確認

- HDMI 接頭約 2 × 1 cm，直徑 1.8 cm 的前孔可能穿不過。
- 紙箱在超音波機旁的固定方式未定。
- 讀卡機位置、牆上網路孔位置與超音波機外形都是示意。
- 主機與擷取器尺寸是參考值，請以實機量測為準。

## 網站功能

- **四個視角**：放置與連線（預設）、外觀尺寸、背面孔位、紙板拆解。網址可加 `#wiring`、`#overview`、`#back`、`#inside` 直接開啟。
- **單獨看一條線**：在「放置與連線」點線路按鈕，或用 `#wiring/video`、`#wiring/reader`、`#wiring/power`、`#wiring/network`。
- **板厚**：頁面最上方輸入板厚（2–15 mm），3D 模型即時以該板厚重建（外觀不變），並顯示主機是否放得下。只影響網頁預覽，不影響下載檔。
- **前側門**：按「打開側門」或在 3D 中點門即可開關。
- **紙板卡片**：點卡片會切到拆解圖，並標示對應紙板。
- **下載**：PDF 設計圖與 GLB 3D 模型（含超音波機情境）。

## 本機預覽

需要 Node.js 與支援 WebGL 的瀏覽器。Three.js 已隨附，不需要 `npm install`。

```powershell
npm run dev          # 或執行 .\start-preview.ps1
```

開啟 <http://127.0.0.1:8787>。不要直接雙擊 `dist/index.html`，瀏覽器會擋 `file://` 載入模組。

## 修改尺寸

尺寸集中在 `dist/model.js` 的 `cardboard` 常數（單位 mm）。改完依序執行：

```powershell
npm run build:model      # 檢查尺寸與線材，輸出 dist/models/forher-recorder-v15-cardboard.glb
npm run build:drawings   # 重產紙板卡片、part-a～g.svg、boards.svg 與 PDF（需 Google Chrome）
npm run check            # 語法檢查
```

`build:model` 會檢查：外觀尺寸、圓洞是否通、主機與擷取器放得下、線材不穿過紙板或主機、背面接頭不被圓洞板擋住、門能往左打開。任何一項不符就會報錯、不輸出檔案。

改了接線或文字，另需同步 `dist/app.js`（視角說明與標籤）、`dist/index.html`（側欄圖例）與本文件、`木作規格.md`、`設備與接線說明.md`。

## 專案結構

```text
超音波木盒/
├─ .github/workflows/pages.yml   推送 main 後自動發布到 GitHub Pages
├─ dist/                         網站本體（發布來源）
│  ├─ index.html                 頁面結構、紙板卡片、側欄圖例
│  ├─ style.css                  樣式與手機版面
│  ├─ app.js                     場景、視角、標籤、板厚、下載
│  ├─ model.js                   紙箱、主機、擷取器與盒內線材（cardboard 常數）
│  ├─ site-view.js               超音波機情境：紙箱位置、讀卡機、網路孔、整條線路
│  ├─ cart-view.js               超音波機外形（照片參考，非原廠尺寸）
│  ├─ boards.js                  紙板卡片與 3D 連動
│  ├─ boards.svg、part-a～g.svg  紙板平面圖
│  ├─ 豐禾超音波錄影盒-板件設計圖.pdf
│  ├─ models/                    GLB（v15-cardboard 為現行版，其餘為舊版回溯）
│  ├─ assets/、vendor/、utils/   品牌圖片、Three.js 與輔助程式（vendor 勿直接修改）
├─ scripts/
│  ├─ export-cardboard-model.mjs 檢查並匯出 GLB
│  └─ build-cardboard-drawings.mjs 產生紙板圖與 PDF
├─ serve.mjs、start-preview.ps1  本機預覽
└─ *.md                          說明文件
```

## 部署

公開網站由 GitHub Pages 發布，來源是 `dist/`。

1. 修改後執行 `npm run check`，並用本機預覽確認。
2. 提交，執行 `git push github main`。
3. GitHub Actions 會先跑 `npm run check`，再發布 `dist/`，約 1–2 分鐘生效。到儲存庫的 Actions 頁確認「Deploy to GitHub Pages」成功。

舊的 Sites 網址已不再更新；`.openai/hosting.json`、`netlify.toml` 與 `ultrasound-3d-web.zip` 是舊版遺留，已不使用。

## Git 提交規範

提交訊息採用 Conventional Commits：

```text
<type>(<scope>): <簡短說明>
```

`scope` 用簡短英文描述影響範圍，例如 `model`、`ui`、`docs`、`build`、`deploy`；沒有明確範圍可省略。

| 類型 | 用途 | 範例 |
| --- | --- | --- |
| `feat` | 新功能或新內容 | `feat(ui): 新增板厚輸入` |
| `fix` | 修正錯誤 | `fix(model): 修正電源插頭穿過圓洞板` |
| `docs` | 文件更新 | `docs: 文件整理為 V15 紙箱原型` |
| `ci` | 自動化與部署流程 | `ci(deploy): 改用 GitHub Pages 發布` |
| `refactor` | 不改變功能的程式整理 | `refactor(ui): 整理視角切換邏輯` |

- 主旨用現在式，直接描述完成的變更，結尾不加句號。
- 一個 commit 只處理一個主要目的。
- 提交前執行 `npm run check`，並確認下載檔案存在。
- 不使用 `Update Site source` 之類的泛用訊息。

## 相關文件

- [木作規格.md](木作規格.md)：七片紙板尺寸、孔位與組裝。
- [設備與接線說明.md](設備與接線說明.md)：盒內設備、四條線與待確認事項。
- [技術與部署說明.md](技術與部署說明.md)：技術、部署與要改哪個檔案。
- [GitHub使用說明.md](GitHub使用說明.md)：提交與推送流程。
- [Blender修改說明.md](Blender修改說明.md)：GLB 匯入 Blender。
- [AGENTS.md](AGENTS.md)：AI 代理的提交規範。

V14 以前的木盒設計（掛鉤、支撐臂、左掀上蓋等）已退役，可從 git 提交 `0a7d65f` 以前的歷史查看。
