# 用 Blender 修改模型

1. 在展示網頁點「下載 3D 模型」，或直接使用 `dist/models/forher-recorder-v15-cardboard.glb`。
2. 開啟 Blender，選 `File → Import → glTF 2.0 (.glb/.gltf)`，選擇檔案。
3. 用右上角 Outliner 選物件。物件名稱可辨識 A–G 七片紙板、主機、擷取器、讀卡機、超音波機與四條線。
4. 按 G 移動、R 旋轉、S 縮放；按 X／Y／Z 限制方向。
5. 要精確尺寸，先在 Scene Properties 設定 Metric，再到 N 面板 Item／Dimensions 檢查。GLB 使用公尺：190 mm 為 0.19 m。
6. 紙箱、主機與超音波機是分組物件，先展開父層級確認選到的物件。這是網格模型，不是參數式 CAD。
7. 用 `File → Save As` 另存 `.blend`。
8. 要分享時用 `File → Export → glTF 2.0`，格式選 GLB；必要時只匯出選取物件。

Blender 的修改不會自動改寫網站的 `model.js`。若要網站採用，需把修改實作回 `model.js` 後重跑 `npm run build:model`。

不要靠整體縮放改尺寸：整體縮放會同時改變板厚、孔徑和設備尺寸。這是外觀與配置模型，製作請依 [木作規格.md](木作規格.md) 的標註尺寸。

官方文件：<https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html>
