# 跨平台实证长帖与社群分发模板（2026 年 12 月）

> **内容准则**：坚持「先给真实数据和反常识结论，只附开放数据出处，不做硬广口号」。避免夸大宣传，禁止贴任何虚构「Band 1 名校榜单」。

---

## 一、Reddit `r/HongKong` 英文长帖（Open Data 分享帖）

**Suggested Title**：`[Open Data] I compiled EDB/CHSC public records across 439 HK secondary schools, 708 kindergartens & all 36 P1 school nets — here are 4 data surprises (no fake Band labels)`

**Body Draft**：
> Navigating Hong Kong schools in English is frustrating because most blogs just recycle unverified "Band 1/2/3" lists without citing any primary source. Over the past few months I compiled four primary-source datasets from Education Bureau (EDB) CSVs, LegCo written replies, Fee Certificates, and the 2025/26 Secondary School Profiles — all free under CC BY-NC 4.0.
>
> Four numbers that stood out from the raw records:
> 1. **Secondary EMI vs Graduate Disclosures (439 schools, 1,733 S1 classes)**: 227 schools (51.7%) teach S1 Mathematics fully in English, and 113 (25.7%) split EMI math by stream/class. Yet only **82 schools (18.7%)** actually publish verified *bachelor's degree enrolment* shares — 98 schools (22.3%) report university *offers* or intentions instead, and 26 remain pending primary verification. Also, 3 districts (**Kwai Tsing, Tsuen Wan, Tuen Mun**) have **0 DSS secondary schools**.
> 2. **Kindergarten Contraction (2015–2026/27)**: EDB's 2025 enrolment stats show K1 enrolment dropped from **65,323 (2015)** to **34,454 (2025)**, with **110 closures** over 5 academic years. As of November 2026, **77.7% (550 of 708)** of Scheme kindergartens still listed K1 vacancies.
> 3. **DSS & Private Primary Tuition (93 schools / 95 programmes)**: Using EDB Fee Certificates rather than rough guesses, the 2026/27 median P1 tuition is **HK$28,600/yr** for DSS primary schools (21 schools) and **HK$106,128/yr** for verified Private primary entries (range HK$40,000–315,000).
> 4. **Primary One Part B Across 36 Nets (2025)**: Out of 17,088 home-net Part B placements, **77.4% (13,218)** got one of their top three choices — though EDB still does not publish per-school applicant ratios.
>
> Everything (interactive English district guides + direct CSV links) is live at **https://hkschool.guide/en** (439-school dataset: https://hkschool.guide/en/datasets/secondary-emi-dse-2026). Happy to take PRs / correction pointers if anyone spots a missing school report URL.

---

## 二、知乎深度实证长帖（高才通 / 港漂家长选校防踩坑向）

**建议标题**：`逐校核对香港 439 所中学年报后，我发现坊间「Band 1 榜单」最容易误导内地家长的 4 个统计陷阱`

**正文提纲与关键实证段落**：
1. **破除迷思**：香港教育局从不公布官方中学 Band 1/2/3 分级或全港小学排名；学生组别（Banding）随小六毕业生呈分试浮动，不是学校的终身标签。
2. **数据实测（439 所中学，1,733 班中一）**：
   - 51.7%（227 校）中一数学全英授课，25.7%（113 校）按班组用英文，22.6%（99 校）中文授课。
   - **最大口径陷阱**：413 校虽有公开试或升学资料，但只有 **82 校（18.7%）**公布「学士实际入读比例」，另有 **98 校（22.3%）**只公布「联招取录意向/Offers」，把两者混在一起排榜等同于关公战秦琼。
   - **直资盲区**：全港 56 所直资中学里，葵青、荃湾、屯门 3 区直资数为 0，住在这三区的家庭如果希望报读直资必须跨区通勤。
3. **幼小同步观察（给幼小衔接/新来港家庭）**：
   - 幼稚园 K1 在读十年由 65,323 人降至 34,454 人，2026 年 11 月 **77.7%** 参加计划幼稚园仍有 K1 空缺，但热门直私小学（93 校）2026/27 私立中位数已达 **106,128 港元**，直资小学中位数 **28,600 港元**。
   - 小一统一派位乙部（2025 年 17,088 人）整体 **77.4%** 获派首三志愿，但具体小一校网必须精准核对门牌而非只看大区名。
4. **开放查询工具**：
   - 新来港及高才通 41 篇问答汇编：`https://hkschool.guide/cn/new-arrivals`
   - 439 所中学语言与升学口径逐校核对：`https://hkschool.guide/cn/lists/secondary-emi-dse-2026`
   - 300 热门屋苑门牌查校网：`https://hkschool.guide/cn/estates`

---

## 三、小红书图文框架（信息图卡 + 短文对照）

- **首图主标**：`查完香港教育局公开年报｜我把最容易被机构误导的 4 组选校数字摊开`
- **图 2–5（可直接使用 `public/data/*.png` 信息图或重新排版）**：
  - 图 2：439 所中学 7 类升学口径（重点标注：`82 校实际学士入读` vs `98 校录取意向` vs `26 校尚待补证`）。
  - 图 3：708 所幼稚园空缺图（标注：`77.7% 仍有 K1 空缺`，打破“幼稚园一律挤破头”焦虑）。
  - 图 4：93 所直私小学五年学费表（标注：直资中位数 `$28,600` vs 私立中位数 `$106,128`，且区分升班阶梯收费）。
  - 图 5：36 小一校网乙部 2025 实录（`77.4%` 首三志愿 + 门牌贴区界必须看地址地图）。
- **文末引导语（合规无硬广）**：所有原件出处和 36 校网门牌工具都整理在个人主页开放数据站（hkschool.guide），看「新来港问答」和「18区中小学幼园盘点」就能直接查对校方原表。
