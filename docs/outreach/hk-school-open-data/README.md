# hk-school-open-data (港學薈開放教育數據集)

[![License: CC BY-NC 4.0](https://img.shields.io/badge/License-CC%20BY--NC%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by-nc/4.0/)

Clean, primary-source CSV distributions compiled by **[hkschool.guide](https://hkschool.guide)** ([English Hub](https://hkschool.guide/en) · [繁體中文](https://hkschool.guide/lists) · [简体中文](https://hkschool.guide/cn/lists)) from Hong Kong Education Bureau (EDB), Committee on Home-School Co-operation (CHSC), Legislative Council, and individual school annual report documents.

> **Editorial Guardrail (Zero Fabricated Rankings)**: Hong Kong's Education Bureau does not publish official secondary Band 1/2/3 classifications or primary school rankings. This repository omits unofficial Band tags and strictly preserves each dataset's denominator, cohort, and primary official URL.

---

## Included Datasets (12 CSV Files + 8 Press Notes)

| Dataset | Scope | Interactive Web Report (TC / EN) | CSV Files (`tc` & `sc`) |
| --- | --- | --- | --- |
| **1. Secondary EMI & DSE Disclosure Transparency (2025/26)** | 439 secondary schools, 1,733 S1 classes, 56 DSS schools; 227 (51.7%) full EMI math; 82 (18.7%) bachelor's enrolment; 26 pending | [TC](https://hkschool.guide/lists/secondary-emi-dse-2026) · [EN](https://hkschool.guide/en/datasets/secondary-emi-dse-2026) | `secondary-emi-dse-2026-districts-{tc,sc}.csv`, `secondary-emi-dse-2026-schools-{tc,sc}.csv` |
| **2. Kindergarten Closures & K1 Vacancies (2015–2026/27)** | 2015–2025 enrolment (`65,323 -> 34,454` K1); 110 closures in 5 yrs; 550/708 (77.7%) Scheme KGs with K1 vacancies (Nov 2026) | [TC](https://hkschool.guide/lists/kg-closures-vacancies) · [EN](https://hkschool.guide/en/datasets/kg-closures-vacancies) | `kg-closures-vacancies-districts-{tc,sc}.csv`, `kg-closures-vacancies-schools-{tc,sc}.csv` |
| **3. DSS & Private Primary 5-Year Tuition (2022/23–2026/27)** | 93 schools (95 curriculum streams); 2026/27 medians: DSS HK$28,600, Private HK$106,128 | [TC](https://hkschool.guide/lists/primary-fee-changes) · [EN](https://hkschool.guide/en/datasets/primary-fee-changes) | `primary-fee-changes-{tc,sc}.csv` |
| **4. POA Central Allocation Part B (2024–2025)** | All 36 school nets; 2025 Part B (`17,088` home-net placements: `13,218` Top-3 = `77.4%`) | [TC](https://hkschool.guide/lists/p1-allocation-2025) · [EN](https://hkschool.guide/en/datasets/p1-allocation-2025) | `p1-part-b-2024-25-{tc,sc}.csv` |

---

## Data Dictionary (Verified CSV Headers)

### `secondary-emi-dse-2026-districts-tc.csv` / `-sc.csv`
Columns: `地區, 英文名, 中學總數, 中一總班數, 資助數, 直資數, 官立數, 全英數學(校), 全英數學佔比, 按班組英數(校), 中文數學(校), 含英語數學合計佔比, 有公開試/升學記錄(校), 公開學士實際入讀比例(校), 尚待補證(校), 來源出處`

### `secondary-emi-dse-2026-schools-tc.csv` / `-sc.csv`
Columns: `地區, 學校名稱, 資助類型, 學生性別, 中一班數, 數學授課語言檔位, 英文授課科目, 按班組教學備註, 自行分配狀態, 統一派位狀態, 公開升學資料口徑, 屆別, 站內學校檔案, 深度報告, 官方公開資料出處`

### `kg-closures-vacancies-districts-tc.csv` / `-sc.csv`
Columns: `地區, 2020/21停辦..2024/25停辦, 五年停辦合計, 2025學額, 2025學生人數, 2025未用學額, 2025未用率, 2024/25公布校數, 2024/25_K1有空缺, 2025/26公布校數, 2025/26_K1有空缺, 2026/27公布校數, 2026/27_K1有空缺, 2026/27_K1候補, 2026/27_K1額滿, 2026/27_K1空缺比例, 2026/27_K2有空缺, 2026/27_K3有空缺, 2026/27任意級別有空缺, 2026/27任意級別空缺比例, 停辦出處1, 停辦出處2, 學額出處, 2026/27空缺出處`

### `kg-closures-vacancies-schools-tc.csv` / `-sc.csv`
Columns: `地區, 學校註冊編號, 中文校名, 英文校名, K1空缺, K2空缺, K3空缺, 截至日期, 站內學校檔案, 官方CSV出處`

### `primary-fee-changes-tc.csv` / `-sc.csv`
Columns: `學校編號, 學校, 校部, 類別` + yearly tuples `(2022/23..2026/27 小一學費（港元）, 依據, 原件, 按年差額, 按年升跌, 核實情況)` + `2022/23至2026/27同級差額（港元）, 四年累計變化（%）, 首尾兩年依據, 備註, 證書生效日（日.月.年）, 證書年費（港元，未必適用於本學年）, 教育局證書, 校方補充資料, 2026學校詳情, 2022/23..2026/27概覽資料表, 其他核對原件`

### `p1-part-b-2024-25-tc.csv` / `-sc.csv`
Columns: `年度, 住址校網, 乙部獲派總人數, 首三人數, 第四至十人數, 第十一及後人數, 第四及後合計人數, 首三佔比, 第四至十佔比, 第十一及後佔比, 原表頁碼, 教育局年報連結`

---

## Syncing Datasets Before Publishing to GitHub

Run from the main repository root:

```bash
node docs/outreach/hk-school-open-data/sync-datasets.mjs --out /tmp/hk-school-open-data
```

This copies all 12 CSV files, 8 press summaries, `README.md`, `CITATION.cff`, and `LICENSE` into a clean standalone export directory and writes a SHA-256 `manifest.json`.

---

## Citation & License

- **License**: Creative Commons Attribution-NonCommercial 4.0 International (**CC BY-NC 4.0**). See [`LICENSE`](./LICENSE).
- **Methodology & Corrections**: https://hkschool.guide/about/data-methodology · https://hkschool.guide/contact
