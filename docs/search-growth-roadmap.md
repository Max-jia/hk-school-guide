# 港学荟自然搜索增长方案执行记录

沿用12月10日建立的 Search Console 基线。Google 网页搜索按完整7天日均衡量。Bing、Yahoo 的引荐访问在 GA4 单独观察。阶段目标依方案原顺序为200–250、450–600、900–1,100次每日自然点击，再持续争取1,200以上。曝光、CTR和排名要以发布后的数据复核。

| 原方案 | 已有基础 | 顺序待办 |
|---|---|---|
| 第1个月，搜索基础及 Bing | 上一轮有报告及名录标题、索引策略、内链和关闭广告记录。历史记录显示 Bing 已添加站点并提交 Sitemap。本轮准备 IndexNow 验证文件及发布后提交脚本。 | 核对当前 Bing 帐户和站点状态。以当前生产版本为基线发布，配置生产 key，再验证实际回执。 |
| 第2–3个月，补足内链和实用内容 | 小一36网、40所中一面试指南及报名日历 .ics 已上线。选校对比专题共100篇，含31篇幼稚园、28篇小学及41篇中学。年度收费专题及幼稚园学费减免计算工具已建立。 | 三批均已齐备，核对繁简专题、Sitemap 与 IndexNow 回执。持续按学段观察曝光、点击及收录。 |
| 第4–6个月，中学数据、屋苑和属性聚合 | 已有中学校网分析、学校名录及地址校网查询工具。18区全港中学DSE、升学出口及英语授课指南已完整覆盖（含沙田、九龙城、南区、湾仔、中西区、油尖旺、深水埗、黄大仙、观塘、东区、西贡区、荃湾区、葵青区、屯门、元朗、北区、大埔及离岛区），并完成全港439校授意语言与7类公开试口径审计，以及300个主要屋苑与36个小一校网交互地图。 | 按学年滚动更新校网及官方概览变动；持续跟进尚待补证中学（目前余26校，其中含技术拦截与未公布整体数字学校），维持一贯口徑与来源标准。 |
| 第2–9个月，资料发布与来源引用 | 4份旗舰公开研究专题及配套CSV/PDF/PNG/Press简报均已上线并挂载Schema.org `Dataset` 结构化数据（`primary-fee-changes`、`p1-allocation-2025`、`kg-closures-vacancies`、`secondary-emi-dse-2026`）；全部11个工具路由（含`/tools`及10个交互工具）已具备 `WebApplication` + `FAQPage`；`Organization` 已预留 `NEXT_PUBLIC_ORG_SAME_AS` 环境变量钩子。 | **站外运维待办**：建立并核实官方品牌社交账号后在生产环境配置 `NEXT_PUBLIC_ORG_SAME_AS`；向教育媒体与家长社群分发4份可引用的研究简报并记录外链引用。 |
| 报告体验及家长回传 | 单校报告首屏速览、学校对比矩阵、`一条龙／直属／联系`升中图谱、教育成本计算器、2027中一自行匹配器及家长匿名提交API（`/api/parent-feedback`）已就位；并已建立 `src/content/parent-feedback-verified.json` 已核实库、`scripts/review-parent-feedback.mjs` 导出/校验脚本及 `ReportFeedback` 与校方官方档案分栏展示UI。 | 按运营节奏执行 `review-parent-feedback.mjs --export` 审核待审队列，经人工去重及脱敏后再合入 `parent-feedback-verified.json` 发布。 |

## 2026-12-18 执行里程碑与当前基线

- **Sitemap Index 架构与规模**：`https://hkschool.guide/sitemap.xml` 已拆分为 **5 组静态子 Sitemap（`core` / `reports` / `blog` / `schools` / `estates`）**，合并去重后精准包含 **5,357 条 URL**（移除 84 条低效 `/directory/page/N` 分页路径，补齐学校档案/文章/工具真实 `<lastmod>`，新增 26 个 `/en` 英文着陆页）。
- **已上线站点与数据能力**（`codex/school-net-humanizer-release-20261115` 等合并基线）：
  - `/lists/secondary-emi-dse-2026`（全港 439 校语言与升学透明度专题，含 10 份可下载资产；12月17日完成7所「尚待補證」官网覆核，将「學士入讀人數或比例」增至 **82 校 / 18.7%**、「尚待補證」降至 **26 校 / 5.9%**）
  - `/lists/kg-closures-vacancies`、`/lists/primary-fee-changes`、`/lists/p1-allocation-2025`（三大公开研究专题及配套下载资产，报告页按需分片载入压至 160–220 KB）
  - `/tools/primary-to-secondary-pathways`、`/tools/hk-education-cost-calculator`、`/tools/s1-discretionary-matcher`、`/tools/school-net-map`、`/tools/admissions-calendar-2027`（ISR 24h 静态缓存）等全套 11 个升学工具路由（大工具页均已改为静态 JSON 懒加载瘦身）
  - **E-E-A-T 与 GEO 体系**：繁简 `/about`、`/contact`、`/privacy`、`/terms` 信任页；全站 5 项 HTTP 安全头与 `og:image`；`/llms.txt` 与 `/llms-full.txt`；602 屋苑 + 202 对比页完整 JSON-LD 图谱与首屏结论卡；41 篇 `/cn/new-arrivals/*` 深度扩写；18 区页面合法承接 Band/排名搜索意图；独立 `/en` 26 页英文开放数据集群；以及 `docs/outreach/` 开源仓发布包与数字 PR 素材。
- **剩余后台配置与站外运维待办**（不阻塞站内功能，由人工与控制台推进）：
  1. 在 Vercel Domains 将 `www.hkschool.guide` 由 307 临时重定向改为 308 Permanent Redirect；
  2. （按需）配置生产环境变量 `INDEXNOW_KEY` 并执行 `submit-indexnow.mjs` / `publish-production.mjs` 推送流程；
  3. 在 Google Search Console 提交 `https://hkschool.guide/sitemap.xml` 分片索引监控收录率，并按「高曝光低 CTR / 排名 4–15 位」榜单滚动优化标题；
  4. 按 `docs/outreach/` 清单发布 GitHub 开源仓与 Wikidata 实体条目，核实外链后启用 `NEXT_PUBLIC_ORG_SAME_AS`，并开展 4 份研究简报媒体投稿与社区分发；
  5. 持续跟进余下 26 所「尚待補證」中学官网更新及运行 `review-parent-feedback.mjs` 审核家长回传。

中学页把学校公开表现、派位组别和民间 Band 分类分开呈现。应届考生的332A达标占比和全级学生升读大学占比需要各自分母，不能混排。教学语言按年级和科目处理。屋苑页以当届教育局街道及门牌资料核对；地图定位只供初步查找。

## IndexNow 发布后提交

Node.js 24。按 IndexNow 官方协议，生产构建和发布端配置同一个 `INDEXNOW_KEY`。根目录以 `/<key>.txt` 提供验证文本。启用时生成随机 key，凭据留在现有部署环境中。

验收生产候选部署后，用发布命令传入候选 ID 和该批新增或修改的网址。命令会确认 Vercel 项目和候选状态，切换正式域名，核对正式 Sitemap 和验证文本，再自动向 Bing 提交该批标准网址。

```sh
node scripts/submit-indexnow.mjs --dry-run /tools/admissions-calendar-2027 /cn/tools/admissions-calendar-2027
node scripts/publish-production.mjs <候选部署ID> /tools/admissions-calendar-2027 /cn/tools/admissions-calendar-2027
```

200表示已收到，202表示已收到且等待验证。实际收录另查 Bing Webmaster。脚本提交 Sitemap 内新增或修改的网址。需要通知退役页面时，先核实应返还的404、410或重定向，再另行确认其提交清单。[IndexNow 官方协议](https://www.indexnow.org/documentation)

## 报名日历下载

筛选学段、学年和状态后可下载 .ics。对应事件为仍可赶上的已知截止日，逐项附官方公告。只公布日期的事件显示为全天，已公布时刻的事件按香港时间换算。文件匯入后为当时的快照。面试及开放日须另按各校公告补录。
