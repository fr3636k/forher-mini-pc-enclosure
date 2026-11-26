# 豐禾｜超音波錄影盒 3D 設計提案

目前以「V15 紙箱原型」為準；V14 以前的木盒紀錄僅供回溯。

目前版本：**V15.0（紙箱原型）**

公開展示：[https://fr3636k.github.io/forher-mini-pc-enclosure/](https://fr3636k.github.io/forher-mini-pc-enclosure/)（GitHub Pages，推送到 `main` 後自動發布）

公開原始碼：[fr3636k/forher-mini-pc-enclosure](https://github.com/fr3636k/forher-mini-pc-enclosure)

這是一個在瀏覽器中展示超音波錄影盒設計的靜態網站。使用者可以旋轉及縮放 3D 模型、切換展示視角、開關前側門、查看七片紙板拆解圖，並下載設計圖與 GLB 模型。

網站只負責設計展示，不會操作診間設備、錄影、讀取健保卡或處理病患資料。

## V15 紙箱原型（目前版本）

老師要求先以紙箱做出等大實體，再說明尺寸。網站與 3D 模型已依紙箱實物（照片兩張與影片一段）改為紙箱原型；V14 木盒、掛鉤與支撐臂已退役，可從 git 提交 `0a7d65f` 回溯。超音波機外形（`dist/cart-view.js`）沿用前版，紙箱放在機器左側原本的位置。

| 項目 | 尺寸 | 來源 |
| --- | --- | --- |
| 外觀 | 長19 × 深14 × 高7 cm | 實物 |
| F 圓洞板 | 8 × 7 cm，背面左端 | 實物 |
| G 隔板 | 8 × 7 cm，從背面往前立 8 cm | 實物 |
| 圓洞 | 直徑約 1.8 cm，置於圓洞板中央 | 照片估計 |
| 隔板位置 | 距左端約 5.5 cm，隔出左側小格 | 照片估計 |
| 前側門 | 19 × 7 cm 整片，沿左端折線向外打開 | 影片 |
| 前側門圓孔 | 與背面圓洞對齊（距左約 4 cm、Ø約 1.8 cm） | 照片 |
| 背面開口 | 約 11 × 7 cm，主機接頭外露 | 照片 |
| 主機 | 以 124 × 124 × 53.7 mm 為參考 | 沿用前版 |
| 擷取器 | 44 × 90 × 18 mm，放左格 | 沿用前版尺寸 |

紙板共 7 片（A 上、B 底、C 左、D 右、E 前側門、F 圓洞板、G 隔板），3D 中紙板厚度以 3 mm 示意。網站四個視角：放置與連線（預設，先讓人看到紙箱放在超音波機左側）、外觀尺寸、背面孔位、紙板拆解。網址可加 `#wiring`、`#overview`、`#back`、`#inside`，或 `#wiring/video`、`#wiring/reader`、`#wiring/power`、`#wiring/network` 直接開啟。3D 中點一下門即可開關。

接線方式：

| 線路 | 走法 |
| --- | --- |
| 影像（藍） | 超音波機 HDMI 輸出 → 繞到紙箱前面 → 前側門圓孔 → 左格擷取器 HDMI IN；擷取器 USB → 背面圓洞 → 主機背面 USB |
| 讀卡（青） | 超音波機上方（操作台左前角）的 USB 讀卡機 → 往後沿操作台 → 背面開口 → 主機背面 USB |
| 電源（橙） | 插座 → 盒外變壓器 → 背面開口 → 主機背面 DC（從背面看在開口右邊，靠圓洞板） |
| 網路（紫） | 牆上網路孔 → 背面開口 → 主機背面網路孔 |

主機背面 HDMI／DP 是輸出，不接超音波影像；另一個網路孔備用。前側門上有一個圓孔，與背面圓洞前後對齊；擷取器 USB 端朝後、HDMI 端朝前。

待確認：HDMI 接頭約 2 × 1 cm，照片估計的 Ø1.8 cm 前孔可能穿不過；紙箱在機器旁的固定方式未定。

尺寸修改集中在 `dist/model.js` 的 `cardboard` 常數；改完執行：

```powershell
npm run build:model      # 檢查尺寸、擷取器與線材淨空，輸出含超音波機的 dist/models/forher-recorder-v15-cardboard.glb
npm run build:drawings   # 重產紙板卡片、part-a～g.svg、boards.svg 與 PDF（需 Google Chrome）
npm run check
```

## 技術架構

專案採用純前端靜態架構，不需要後端伺服器、資料庫或建置工具。

```text
瀏覽器
  └─ dist/index.html                   網站入口與頁面結構
      ├─ dist/style.css                品牌樣式與響應式版面
      ├─ dist/app.js                   場景、相機、渲染與互動控制
      │   ├─ Three.js                  WebGL 3D 渲染
      │   ├─ OrbitControls             旋轉、縮放與鏡頭控制
      │   └─ dist/model.js             程序化建立紙箱與主機模型
      ├─ dist/boards.js                板件卡片與 3D 模型連動
      ├─ dist/boards.svg               板件平面圖向量來源
      ├─ dist/豐禾超音波錄影盒-板件設計圖.pdf  網站下載用設計圖
      └─ dist/models/*.glb             可下載／回溯的 3D 模型
```

本機開發時，`serve.mjs` 使用 Node.js 內建的 HTTP 模組提供 `dist/` 內容；正式環境則直接把 `dist/` 部署到靜態網站服務。

### 執行流程

1. 瀏覽器載入 `index.html`、CSS 與 JavaScript ES Modules。
2. `index.html` 的 import map 將套件名稱 `three` 對應到本機的 `vendor/three.module.js`。
3. `model.js` 以毫米為單位，程序化建立紙箱七片紙板與參考主機。
4. `app.js` 建立 Three.js 場景、相機、燈光與渲染器，並連接視角切換、上掀蓋、爆炸圖和標籤等操作。
5. `boards.js` 使用 `window.recorderDesign` 公開介面，把板件卡片的選擇同步到 3D 模型。
6. 下載按鈕直接提供預先匯出的 GLB，避免在訪客裝置上重新產生大型模型。

## 技術選型

| 項目 | 技術 | 用途 |
| --- | --- | --- |
| 網頁結構 | HTML5 | 頁面內容、控制元件與無障礙標記 |
| 介面樣式 | CSS3 | 品牌色、桌面／手機版面與互動狀態 |
| 應用邏輯 | 原生 JavaScript ES Modules | 模組拆分、事件處理與狀態控制 |
| 3D 渲染 | Three.js／WebGL | 模型、材質、燈光、陰影及相機控制 |
| 3D 交換格式 | GLB／glTF | Blender 匯入與設計模型下載 |
| 平面圖格式 | SVG | 可縮放的板件尺寸示意圖 |
| 本機伺服器 | Node.js | 提供靜態檔案與正確的 MIME Type |
| 正式部署 | 靜態網站託管 | 直接發布 `dist/`，不需後端執行環境 |

## 專案目錄

```text
超音波木盒/
├─ .openai/
│  └─ hosting.json             舊 Sites 設定（已不使用）
├─ dist/                       可直接部署的網站與主要原始碼
│  ├─ assets/                  Logo 與品牌圖片
│  ├─ models/                  GLB 模型檔案
│  ├─ utils/                   Three.js 輔助程式
│  ├─ vendor/                  隨專案提供的第三方函式庫
│  ├─ app.js                   3D 場景與互動主程式
│  ├─ boards.js                板件選取邏輯
│  ├─ boards.svg               板件平面圖向量來源
│  ├─ 豐禾超音波錄影盒-板件設計圖.pdf  網站下載用設計圖
│  ├─ index.html               網站入口
│  ├─ model.js                 3D 幾何與模型狀態
│  └─ style.css                網站樣式
├─ Blender修改說明.md          Blender 工作流程
├─ 木作規格.md                 尺寸、孔位與組裝規格
├─ 技術與部署說明.md           維護及部署細節
├─ netlify.toml                Netlify 靜態發布設定
├─ package.json                專案版本與開發指令
├─ serve.mjs                   本機預覽伺服器
└─ start-preview.ps1           Windows 預覽啟動腳本
```

`dist/vendor/` 是第三方程式碼，除非要升級函式庫，否則不應直接修改。

## 本機執行

### 需求

- Windows 10／11
- Node.js（建議使用目前仍受支援的 LTS 版本）
- 支援 WebGL 與 ES Modules 的現代瀏覽器

此專案已隨附 Three.js，不需要先執行 `npm install`。

### 啟動方式

在檔案總管執行：

```powershell
.\start-preview.ps1
```

或在專案目錄執行：

```powershell
npm run dev
```

接著開啟：<http://127.0.0.1:8787>

不要直接雙擊 `dist/index.html` 預覽。瀏覽器對 `file://` 的 ES Module 與資源載入有限制，應透過本機 HTTP 伺服器開啟。

### 語法檢查

```powershell
npm run check
```

此指令會檢查 `dist/app.js`、`dist/model.js`、`dist/boards.js`、`serve.mjs` 與 `scripts/` 內產生腳本的 JavaScript 語法。

## 核心模組

### `dist/model.js`

- 所有幾何尺寸以 **毫米** 表示。
- `buildProducts()` 建立紙箱七片紙板（A–G）與參考主機；尺寸集中在 `cardboard` 常數。
- `buildCart()` 建立超音波機與推車情境模型。
- 模型物件提供開門、爆炸、板件選取與配置切換等狀態方法。
- GLB 匯出時將根節點縮放為 `0.001`，把毫米轉換成公尺。

### `dist/app.js`

- 初始化 Renderer、Scene、Camera、燈光、陰影與 OrbitControls。
- 管理 `overview`、`box`、`inside`、`wiring` 四種視角。
- 處理前門角度、爆炸比例、標籤投影與下載操作。
- 使用 `ResizeObserver` 配合容器尺寸調整畫面。
- 使用 `IntersectionObserver` 與 Page Visibility API，在畫面不可見或分頁進入背景時暫停不必要的重繪。
- 只在鏡頭或模型狀態改變時要求下一幀，降低閒置時的 GPU 使用量。

### `dist/boards.js`

- 處理六片板件卡片的選取狀態。
- 選取板件後切換至爆炸視角，並讓對應的 3D 板件醒目顯示。
- 依賴 `app.js` 提供的 `window.recorderDesign` 介面，因此載入順序與公開方法名稱不可任意更改。

## 修改對照

| 想修改的內容 | 主要檔案 |
| --- | --- |
| 標題、說明文字、頁面結構 | `dist/index.html` |
| 顏色、字體、間距、手機版面 | `dist/style.css` |
| 紙箱尺寸、圓洞、隔板與主機位置 | `dist/model.js` |
| 視角、相機位置、前門、爆炸圖與下載功能 | `dist/app.js` |
| 板件卡片點擊後的行為 | `dist/boards.js` |
| 板件平面圖向量來源 | `dist/boards.svg` |
| 網站下載的 PDF 設計圖 | `dist/豐禾超音波錄影盒-板件設計圖.pdf` |
| 可下載的正式 3D 模型 | `dist/models/forher-recorder-v15-cardboard.glb` |
| 本機伺服器行為 | `serve.mjs` |
| 正式發布目錄 | `.openai/hosting.json`、`netlify.toml` |

## 尺寸與模型同步

目前尺寸資料不是由單一資料源自動產生。修改板件尺寸、孔位或組裝方式時，必須同步檢查：

1. `dist/model.js` 的 3D 幾何。
2. `dist/index.html` 的板件卡片與文字。
3. `dist/boards.svg` 的向量平面圖與網站下載用 PDF。
4. `木作規格.md` 的製作規格。
5. `dist/models/` 中提供下載的 GLB。
6. 預覽圖片、說明文件與網站壓縮檔。

Blender 中的修改不會自動回寫 `model.js`。目前網頁是以 JavaScript 即時建立模型，不是直接載入 GLB 作為畫面模型；詳細流程請參考 [Blender修改說明.md](Blender修改說明.md)。

## 部署

正式發布內容是整個 `dist/` 資料夾：

```text
發布來源：dist/
入口檔案：dist/index.html
```

修改本機檔案不會自動更新公開網站，推送到 GitHub 才會。建議流程如下：

1. 修改程式與相關文件。
2. 執行 `npm run check`。
3. 啟動本機預覽，測試桌面版與手機版。
4. 確認模型、平面圖、尺寸文字及下載 GLB 一致。
5. 提交並執行 `git push github main`；GitHub Actions（`.github/workflows/pages.yml`）會自動把 `dist/` 發布到 GitHub Pages。
6. 在 GitHub 的 Actions 頁確認部署成功後，開啟公開網址再次驗收。

發布來源是 `dist/`；`.openai/hosting.json` 與 `netlify.toml` 為舊設定，已不使用。

## 版本摘要

- **V4**：建立六片板件、爆炸圖、平面圖、穿線孔與獨立前門。
- **V4.1**：木盒與讀卡機移至超音波機左側，右側保留病床空間。
- **V4.2**：套用豐禾紫色品牌視覺，並加入按需重繪與陰影更新最佳化。
- **V4.3**：簡化板件說明，新增四視角滑動選取列與鍵盤操作。

## Git 提交規範

提交訊息採用 Conventional Commits，格式如下：

```text
<type>(<scope>): <簡短說明>
```

`scope` 應使用簡短英文描述影響範圍，例如 `download`、`model`、`ui`、`docs`、`build` 或 `deploy`。若變更沒有明確範圍，可以省略 scope。

| 類型 | 用途 | 本專案範例 |
| --- | --- | --- |
| `feat` | 新功能或新內容 | `feat(download): 新增 PDF 設計圖下載` |
| `fix` | 修正錯誤 | `fix(model): 修正前門旋轉位置` |
| `docs` | 文件更新 | `docs(readme): 更新部署與維護流程` |
| `test` | 測試新增或調整 | `test(build): 增加下載檔案檢查` |
| `refactor` | 不改變功能的程式整理 | `refactor(ui): 整理視角切換邏輯` |

撰寫提交訊息時請遵守以下原則：

- 主旨使用現在式，直接描述這次完成的變更。
- 主旨保持精簡，結尾不加句號。
- 一個 commit 只處理一個主要目的；功能、修正與文件若彼此無關應分開提交。
- 提交前至少執行 `npm run check`，並確認相關下載檔案存在。
- 若有不相容變更，在類型後加上 `!`，並於 commit body 說明遷移方式，例如 `feat(model)!: 調整尺寸資料格式`。

## 相關文件

- [技術與部署說明.md](技術與部署說明.md)：部署、維護與網站託管說明。
- [木作規格.md](木作規格.md)：板件尺寸、孔位與木作組裝方式。
- [Blender修改說明.md](Blender修改說明.md)：GLB 匯入 Blender 及修改限制。
- [LIVE-URL.txt](LIVE-URL.txt)：正式展示網址。

## V4.4 主機尺寸
新增第五視角「主機尺寸」；以 140 × 140 × 60 mm 主機本體對照盒內 202 × 202 × 82 mm，左右各 31 mm、上方 22 mm。此為本體幾何驗證，並非全設備、線材或散熱驗證。尺寸概覽為級距概估，非全市場極值或統計平均；沒有納入較大型主機的完整安裝保證。新增 size-view.js，原木盒及 GLB 尺寸不變。

介面調整：移除「出線位置」視角，保留配置示意、前門維修、木板爆炸圖、主機尺寸；原右側與後側穿線孔模型不變。

GitHub 公開儲存庫與後續提交方式：[GitHub 使用說明](GitHub使用說明.md)。代理提交須遵守 [AGENTS.md](AGENTS.md)。





## 尺寸與確認範圍（V14 木盒，僅供回溯）

H支撐臂：長150 × 側向厚10 × 高30 mm，固定段50、突出段100，共1件，無端墊塊。尺寸與固定方式待實物確認。

I末端軟墊：2件，各厚6 × 高30 × 前後寬18 mm。軟墊直接貼在木條前端；側向示意間隙16 mm，實機依間隙及壓縮量確認。

維持V11機身與後把手位置，不移動機身來湊短支撐。前端兩墊仍須接觸確定可承壓的機身側面，避開風口、接頭和活動蓋板。若15公分內無法接觸，先調整掛位或重新設計，不直接製作。

已核對：左側承掛、向前支撐、左掀上蓋與右側掛鉤分離、U形線口、前板電源操作孔、線路和下載圖一致。主機124 ×124 ×53.7與擷取卡45 ×90 ×20為參考；14 ×14 ×6尺寸視圖只驗證本體，側向餘隙31、未加墊上方餘隙22 mm，不包含線材／散熱／防滑墊。孔位依實際電源鍵定位。

未完成實機驗證：把手承重、9mm板與螺栓固定、木條抗旋轉、軟墊可承壓位置、開蓋淨空、散熱、線材彎曲空間與擷取卡相容性。這些不能由照片與3D外形確認。最新模型：dist/models/forher-recorder-v12-15cm-support.glb。


V12版面：內容最大寬1120px，桌面3D高470px、手機360px。滾輪只捲動網頁，模型用＋／−按鈕縮放；桌面拖曳旋轉不變。觸控預設pan-y且停用OrbitControls單指動作，需按「觸控旋轉」才操作模型；「返回滑頁」、重設或切換視角會恢復滑頁。第三方OrbitControls原檔未修改。


## V14 支撐尺寸（舊版木盒，僅供回溯）

支撐臂1件：長150 × 厚10 × 高30 mm，固定段50、突出段100。取消20 mm端墊塊；兩塊6厚 × 30高 × 18寬的軟墊直接貼在支撐臂前端。H項僅含支撐臂，I項仍為兩塊軟墊。

示意模型機身左側輪廓向木盒方向調整20 mm，使木條10＋軟墊6直接接觸機身；這是依使用者現場觀察調整的示意寬度，並非實測尺寸。木盒、後把手、掛鉤、前伸長度、上蓋、接線及窄版面維持。固定強度與實際間隙仍需木工實測確認。

模型、爆炸圖、SVG與PDF均已移除端墊塊。最新下載模型：dist/models/forher-recorder-v14-no-end-block.glb。
