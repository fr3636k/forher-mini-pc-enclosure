# GitHub 使用說明

- 公開儲存庫：[fr3636k/forher-mini-pc-enclosure](https://github.com/fr3636k/forher-mini-pc-enclosure)
- 展示網站：<https://fr3636k.github.io/forher-mini-pc-enclosure/>

## 儲存庫與網站的關係

- GitHub 存放原始碼與版本紀錄。儲存庫是 Public，任何人都能查看與複製原始碼。
- 推送到 `main` 後，GitHub Actions 會自動檢查並把 `dist/` 發布到 GitHub Pages，約 1–2 分鐘生效。
- `package.json` 的 `private: true` 是避免誤發布到 npm，與儲存庫 Public／Private 無關。

## 更新流程

在 `C:\Users\fr336\Documents\豐禾\超音波木盒` 開啟終端機：

```powershell
npm run check
git status
# 只加入這次確定要提交的檔案，例如：
git add dist/index.html dist/app.js dist/style.css
git commit -m "feat(ui): 調整模型展示介面"
git push github main
```

推送後到儲存庫的 Actions 頁，確認「Deploy to GitHub Pages」成功，網站即更新。

遠端名稱是 `github`（可用 `git remote -v` 查看）。若之後重新 clone，遠端通常叫 `origin`，改用 `git push origin main`。

提交訊息格式見 [README.md](README.md) 的「Git 提交規範」。

## 查看與分享

老師只要看模型，分享展示網站網址即可；需要看程式碼的人再給儲存庫網址。

Public 不會讓別人直接修改 `main`。他們可以查看、複製或提出 Pull Request；寫入權限仍由儲存庫設定管理。
