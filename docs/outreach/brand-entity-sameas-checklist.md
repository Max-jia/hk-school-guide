# 品牌实体巩固与站外权威（E-E-A-T / `sameAs`）上线核对清单

> **核心背景**：前期 SEO 审计发现 `hkschool.guide` 存在同名品牌词撞车风险（部分搜索会将英文词 `HK Schools Guide` 指向其他站点）。本清单用于在站外建立不可替代的实体图谱节点，并将多渠道权威引用统一回流至 `Organization.sameAs`。

---

## 1. 品牌命名与实体消歧原则（中英统一）

| 语言界面 | 主展示名称 | 附带消歧标识符 | 说明 |
| --- | --- | --- | --- |
| 繁体中文 | **港學薈** | `hkschool.guide` | 保持全站 `<title>` 后缀与 `Organization.name` 一致 |
| 简体中文 | **港学荟** | `hkschool.guide` | `/cn` 分支专用 |
| English (`/en`) | **HK School Guide** | **`(hkschool.guide)`** | 标题与页脚统一带域名后缀 `(hkschool.guide)`，明确区别于其他同名站点 |

---

## 2. GitHub 开源仓库上线步骤

1. 在 GitHub（建议用专门 Org，例如 `github.com/hkschool-guide`）创建公开仓库 **`hk-school-open-data`**。
2. 运行导出脚本生成干净发布包：
   ```bash
   node docs/outreach/hk-school-open-data/sync-datasets.mjs --out ../hk-school-open-data
   ```
3. 推送到 GitHub 后，在仓库 About 栏填写：
   - **Website**: `https://hkschool.guide/en`
   - **Topics**: `hong-kong`, `education`, `open-data`, `hkdse`, `primary-one-admission`, `school-net`
4. 发布首个 GitHub Release `v2026.12.18`，并在 `CITATION.cff` 与仓库 Description 保留完整回链。

---

## 3. Wikidata 实体声明检查表（手动录入时按此字段对齐）

建立或补充 **HK School Guide (hkschool.guide)** 的 Wikidata Item（建议由人工按 Wikidata Notability 指引提交，并确保已有 GitHub 公开数据仓库 + 独立媒体引用后再提交，避免被误删）：

- **Label (en)**: `HK School Guide` / **Alias**: `hkschool.guide`, `港學薈`, `港学荟`
- **Label (zh-hant)**: `港學薈` · **Label (zh-hans)**: `港学荟`
- **Description (en)**: `Independent Hong Kong education open-data platform compiling EDB and CHSC school records`
- **Statements**:
  - `instance of (P31)`: `website (Q35127)` / `open data portal (Q27041451)`
  - `official website (P856)`: `https://hkschool.guide`
  - `language of work or name (P407)`: `Traditional Chinese`, `Simplified Chinese`, `English`
  - `country (P17)` / `area served`: `Hong Kong (Q8646)`
  - `copyright license (P275)`: `Creative Commons Attribution-NonCommercial 4.0 International (Q69364960)`
  - `source code repository URL (P1324)`: 填入 `https://github.com/<your-org>/hk-school-open-data`

---

## 4. Vercel 线上环境变量配置（上线外链后立即生效）

`src/lib/structured-data.ts` 与 `src/lib/en-data.ts` 均已预留 `orgSameAsUrls()` 读取 `NEXT_PUBLIC_ORG_SAME_AS`，无需改代码重新写死链接。

当 GitHub 仓库、YouTube、LinkedIn、Reddit、Wikidata 等真实主页逐一上线后：

1. 在 Vercel Project Settings → Environment Variables（Production）新增或更新：
   ```env
   NEXT_PUBLIC_ORG_SAME_AS=https://github.com/<org>/hk-school-open-data,https://www.wikidata.org/wiki/Q...
   ```
   > 只填入 **100% 真实存在且公开可访问的 `https://` URL**，逗号分隔；切勿填入未创建的占位 URL。
2. （可选，等你准备接入 Bing/IndexNow 时配置）：
   - 设置 `INDEXNOW_KEY` 并配合已预置/待开启机制自动推送更新页。
3. **域名前缀规范核查（Vercel Domains）**：
   - 确认 Vercel 后台将 `www.hkschool.guide` 配置为 **308 Permanent Redirect** 指向 `hkschool.guide`（Apex 域名），避免任何重复收录与权重分散。
4. 重新触发一次生产部署，然后访问页面源码检查 `<script type="application/ld+json">` 中的 `Organization.sameAs` 是否已包含全部真实外部节点。
