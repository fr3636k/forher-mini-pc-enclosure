# 開發與提交規範

先閱讀 README.md 的「Git 提交規範」。

- 提交使用 Conventional Commits：`<type>(<scope>): <中文簡短說明>`。
- 訊息必須描述實際變更；禁止使用 `Update Site source` 等泛用訊息。
- 提交前執行 `npm run check`，並確認相關下載檔案存在。
- 保留使用者未提交的修改，不擅自納入其他工作。
- 若發布工具會自動產生泛用提交，先依本規範完成有意義的提交，再執行封裝與發布；不得為了部署退回不符合規範的訊息。
- GitHub 用於原始碼版本管理，公開網站由 GitHub Pages 發布（`.github/workflows/pages.yml`，推送 `main` 後自動部署 `dist/`）。不另建網站、不更改網站存取權限。
