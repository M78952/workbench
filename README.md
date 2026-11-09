# 工作臺

Windows 桌面程序：文件分類目錄、BOM 物料導入與查詢、六種語言常用語對照。界面可切換繁體中文、简体中文、English、Français、Deutsch、日本語。

## 下載

到 [Releases](../../releases) 下載 `Workbench-x.x.x-Setup.exe`（工作臺安裝版），雙擊安裝。

程序沒有數字簽名，第一次運行時 Windows 可能提示「Windows 已保護你的電腦」，點「更多信息」→「仍要運行」。

## 功能

- **文件分組**：右側列表按分組顯示，每個分組可收起或展開（下次打開仍記得），分組可新建、改名、刪除，拖動分組標題調整順序，拖動條目換分組（也可拖到左側分組上）。按分組和標籤登記文件的鏈接或路徑，支持批量貼入路徑，點「打開」直接用對應軟件打開。登記的是文件夾時，點名稱或「展開」就在原地列出裡面的內容，按類型分組（文件夾、PDF、Word、Excel、PPT、圖紙、圖片、壓縮包等），子文件夾可以繼續展開。
- **BOM 物料**：導入 Excel（.xlsx/.xls）或 CSV，自動識別中英文列名；按編碼、型號、供應商搜索；展開一行可看同型號的歷史採購記錄和最低價。
- **常用語**：六種語言對照，可搜索、一鍵複製；預置 18 條現場和工作常用語。

## 數據

數據保存在本機 `%APPDATA%\工作臺\data\`（頂部「數據文件夾」可打開）。用「導出數據」生成 .json 文件發給同事，對方「導入數據」即可合併：相同條目以導入的為準，新條目會加上。

## 開發

需要 Node.js。

```bash
npm install
npm start          # 開發運行
npm run dist       # 打包安裝版和免安裝版到 dist/
```

如果打包時 NSIS 報「could not open file」，是項目路徑太長，把項目複製到較短的路徑（例如 `C:\wb`）再打包。

自動化測試（不打包進程序）：

```bash
WB_SMOKE=full WB_USERDATA=<一個空文件夾> npx electron .
```

## 結構

- `main.js`：主進程，讀寫數據文件、導出導入、打開文件
- `preload.js`：給界面提供的接口
- `renderer/`：界面（`index.html`、`app.js`），`vendor/` 由 `npm install` 自動生成
- `seed/phrases.json`：首次運行時寫入的常用語
- `test/smoke-full.js`：端到端測試
