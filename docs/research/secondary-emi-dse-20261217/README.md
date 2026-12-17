# 香港 18 區中學授課語言與升學資料透明度研究（2026-12-17）

## 數據來源與口徑
1. **學校名單、資助類別、中一班數與分科授課語言**：取自《中學概覽 2025/2026》（`https://www.chsc.hk/ssp2026/`）全數 **439 所** 官立、資助、直資及按位津貼中學記錄（匯整於 `src/content/selection-secondary.json`）。
2. **升學與公開試實證口徑**：逐校比對校網官方公開試摘要及學校周年報告，嚴格區分 7 類 `outcomeScope`：
   - `學士入讀人數或比例`（80 校，18.2%）
   - `取錄或升學意向`（98 校，22.3%）
   - `分科成績或達標率`（84 校，19.1%）
   - `畢業去向分布`（78 校，17.8%）
   - `個別例子或跨屆資料`（39 校，8.9%）
   - `較早屆別`（29 校，6.6%）
   - `尚待補證`（31 校，7.1%）
3. **複算腳本**：運行 `python3 docs/research/secondary-emi-dse-20261217/build.py` 可從源 JSON 重新生成並校驗 `src/content/secondary-emi-dse-2026.json`。
4. **渲染可下載資產**：運行 `node scripts/render-secondary-emi-dse.mjs` 生成繁簡雙語 10 份檔案於 `public/data/secondary-emi-dse-2026-*`。
