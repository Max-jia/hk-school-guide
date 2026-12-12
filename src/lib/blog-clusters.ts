import { schoolComparisonStages } from "./school-comparison-series";
import { secondaryInterviewGuides } from "@/lib/secondary-interview-guides";
import blogMeta from "@/content/blog-meta.json";
import type { BlogMetaEntry } from "@/lib/blog";

export type BlogCluster = {
  slug: string;
  kind?: "series";
  title: string;
  description: string;
  intent: string;
  coreSlug: string;
  articleSlugs: string[];
  sections?: { title: string; clusterSlug: string; articleSlugs: string[] }[];
};

/** Editorial topic hubs. Keep membership deliberate; broad category labels are not a substitute for a cluster. */
export const BLOG_CLUSTERS: BlogCluster[] = [
  {
    "slug": "school-net-series",
    "kind": "series",
    "title": "香港校网逐网分析：小学与升中",
    "description": "36篇小学及11篇升中分析，比较官津、直资私立选择，并用官方人数与历史学额作条件估算。未知条件和来源局限逐项说明。",
    "intent": "按真实住址和孩子需要比较校网的家庭",
    "coreSlug": "primary-net-11-analysis",
    "articleSlugs": [
      "primary-net-11-analysis",
      "primary-net-12-analysis",
      "primary-net-14-analysis",
      "primary-net-16-analysis",
      "primary-net-18-analysis",
      "primary-net-31-analysis",
      "primary-net-32-analysis",
      "primary-net-34-analysis",
      "primary-net-35-analysis",
      "net40-ranking",
      "primary-net-41-analysis",
      "primary-net-43-analysis",
      "primary-net-45-analysis",
      "primary-net-46-analysis",
      "primary-net-48-analysis",
      "primary-net-62-analysis",
      "primary-net-64-analysis",
      "primary-net-65-analysis",
      "primary-net-66-analysis",
      "primary-net-70-analysis",
      "primary-net-71-analysis",
      "primary-net-72-analysis",
      "primary-net-73-analysis",
      "primary-net-74-analysis",
      "primary-net-80-analysis",
      "primary-net-81-analysis",
      "primary-net-83-analysis",
      "primary-net-84-analysis",
      "primary-net-88-analysis",
      "primary-net-89-analysis",
      "primary-net-91-analysis",
      "primary-net-95-analysis",
      "primary-net-96-analysis",
      "primary-net-97-analysis",
      "primary-net-98-analysis",
      "primary-net-99-analysis",
      "central-western-secondary-net-analysis",
      "wan-chai-secondary-net-analysis",
      "yau-tsim-mong-secondary-net-analysis",
      "sham-shui-po-secondary-net-analysis",
      "kowloon-city-secondary-net-analysis",
      "tsuen-wan-secondary-net-analysis",
      "kwai-tsing-secondary-net-analysis",
      "tai-po-secondary-net-analysis",
      "sha-tin-secondary-net-analysis",
      "tuen-mun-secondary-net-analysis",
      "yuen-long-secondary-net-analysis"
    ],
    "sections": [
      {
        "title": "小学",
        "clusterSlug": "school-net-primary",
        "articleSlugs": [
          "primary-net-11-analysis",
          "primary-net-12-analysis",
          "primary-net-14-analysis",
          "primary-net-16-analysis",
          "primary-net-18-analysis",
          "primary-net-31-analysis",
          "primary-net-32-analysis",
          "primary-net-34-analysis",
          "primary-net-35-analysis",
          "net40-ranking",
          "primary-net-41-analysis",
          "primary-net-43-analysis",
          "primary-net-45-analysis",
          "primary-net-46-analysis",
          "primary-net-48-analysis",
          "primary-net-62-analysis",
          "primary-net-64-analysis",
          "primary-net-65-analysis",
          "primary-net-66-analysis",
          "primary-net-70-analysis",
          "primary-net-71-analysis",
          "primary-net-72-analysis",
          "primary-net-73-analysis",
          "primary-net-74-analysis",
          "primary-net-80-analysis",
          "primary-net-81-analysis",
          "primary-net-83-analysis",
          "primary-net-84-analysis",
          "primary-net-88-analysis",
          "primary-net-89-analysis",
          "primary-net-91-analysis",
          "primary-net-95-analysis",
          "primary-net-96-analysis",
          "primary-net-97-analysis",
          "primary-net-98-analysis",
          "primary-net-99-analysis"
        ]
      },
      {
        "title": "升中",
        "clusterSlug": "school-net-secondary",
        "articleSlugs": [
          "central-western-secondary-net-analysis",
          "wan-chai-secondary-net-analysis",
          "yau-tsim-mong-secondary-net-analysis",
          "sham-shui-po-secondary-net-analysis",
          "kowloon-city-secondary-net-analysis",
          "tsuen-wan-secondary-net-analysis",
          "kwai-tsing-secondary-net-analysis",
          "tai-po-secondary-net-analysis",
          "sha-tin-secondary-net-analysis",
      "tuen-mun-secondary-net-analysis",
      "yuen-long-secondary-net-analysis"
        ]
      }
    ]
  },
  {
    "slug": "school-net-primary",
    "title": "香港小学校网逐网分析",
    "description": "36个小学校网逐网比较2025年乙部志愿结果、官津小学和独立招生选择，附本区学校填表示例。",
    "intent": "准备2027小一入学及比较住址的家庭",
    "coreSlug": "primary-net-11-analysis",
    "articleSlugs": [
      "primary-net-11-analysis",
      "primary-net-12-analysis",
      "primary-net-14-analysis",
      "primary-net-16-analysis",
      "primary-net-18-analysis",
      "primary-net-31-analysis",
      "primary-net-32-analysis",
      "primary-net-34-analysis",
      "primary-net-35-analysis",
      "net40-ranking",
      "primary-net-41-analysis",
      "primary-net-43-analysis",
      "primary-net-45-analysis",
      "primary-net-46-analysis",
      "primary-net-48-analysis",
      "primary-net-62-analysis",
      "primary-net-64-analysis",
      "primary-net-65-analysis",
      "primary-net-66-analysis",
      "primary-net-70-analysis",
      "primary-net-71-analysis",
      "primary-net-72-analysis",
      "primary-net-73-analysis",
      "primary-net-74-analysis",
      "primary-net-80-analysis",
      "primary-net-81-analysis",
      "primary-net-83-analysis",
      "primary-net-84-analysis",
      "primary-net-88-analysis",
      "primary-net-89-analysis",
      "primary-net-91-analysis",
      "primary-net-95-analysis",
      "primary-net-96-analysis",
      "primary-net-97-analysis",
      "primary-net-98-analysis",
      "primary-net-99-analysis"
    ]
  },
  {
    "slug": "school-net-secondary",
    "title": "香港升中校网逐网分析",
    "description": "11个升中网的历史名册、官方小六男女底数和条件估算；学校民间分类、未知净留存及共享位假设分别说明。",
    "intent": "比较升中选校组合及直资私立申请的家庭",
    "coreSlug": "central-western-secondary-net-analysis",
    "articleSlugs": [
      "central-western-secondary-net-analysis",
      "wan-chai-secondary-net-analysis",
      "yau-tsim-mong-secondary-net-analysis",
      "sham-shui-po-secondary-net-analysis",
      "kowloon-city-secondary-net-analysis",
      "tsuen-wan-secondary-net-analysis",
      "kwai-tsing-secondary-net-analysis",
      "tai-po-secondary-net-analysis",
      "sha-tin-secondary-net-analysis",
      "tuen-mun-secondary-net-analysis",
      "yuen-long-secondary-net-analysis"
    ]
  }
,
{
  "slug": "k12-terminology",
  "kind": "series",
  "title": "香港教育术语与黑话指南",
  "description": "10篇文章按幼稚园、小学、中学和新来港家庭分类，解释术语含义、对家庭的影响和可采取的行动。可从头连续阅读，也可直接进入所属阶段。",
  "intent": "初次接触香港教育，或需要查明具体术语及申请条件的家庭",
  "coreSlug": "hk-kg-terminology-types",
  "articleSlugs": [
    "hk-kg-terminology-types",
    "hk-kg-terminology-admissions",
    "hk-primary-terminology-system",
    "hk-primary-terminology-admissions",
    "hk-primary-terminology-learning",
    "hk-secondary-terminology-pathways",
    "hk-secondary-terminology-admissions",
    "hk-secondary-terminology-subjects",
    "hk-secondary-terminology-dse",
    "hk-new-arrival-terminology"
  ],
  "sections": [
    {
      "title": "幼稚园",
      "clusterSlug": "k12-terminology-kg",
      "articleSlugs": [
        "hk-kg-terminology-types",
        "hk-kg-terminology-admissions"
      ]
    },
    {
      "title": "小学",
      "clusterSlug": "k12-terminology-primary",
      "articleSlugs": [
        "hk-primary-terminology-system",
        "hk-primary-terminology-admissions",
        "hk-primary-terminology-learning"
      ]
    },
    {
      "title": "中学",
      "clusterSlug": "k12-terminology-secondary",
      "articleSlugs": [
        "hk-secondary-terminology-pathways",
        "hk-secondary-terminology-admissions",
        "hk-secondary-terminology-subjects",
        "hk-secondary-terminology-dse"
      ]
    },
    {
      "title": "新来港家庭",
      "clusterSlug": "k12-terminology-new-arrivals",
      "articleSlugs": [
        "hk-new-arrival-terminology"
      ]
    }
  ]
},
{
  "slug": "k12-terminology-kg",
  "kind": "series",
  "title": "幼稚园术语与黑话",
  "description": "从学校分类读到班级、年龄和注册安排，说明这些名称对家长选择有什么影响。",
  "intent": "需要查阅幼稚园常见术语、判断申请及选校条件的家庭",
  "coreSlug": "hk-kg-terminology-types",
  "articleSlugs": [
    "hk-kg-terminology-types",
    "hk-kg-terminology-admissions"
  ]
},
{
  "slug": "k12-terminology-primary",
  "kind": "series",
  "title": "小学术语与黑话",
  "description": "按学校制度、申请录取和日常学习阅读，弄清小一派位与学习评估的区别。",
  "intent": "需要查阅小学常见术语、判断申请及选校条件的家庭",
  "coreSlug": "hk-primary-terminology-system",
  "articleSlugs": [
    "hk-primary-terminology-system",
    "hk-primary-terminology-admissions",
    "hk-primary-terminology-learning"
  ]
},
{
  "slug": "k12-terminology-secondary",
  "kind": "series",
  "title": "中学术语与黑话",
  "description": "从呈分与升中衔接读到中学申请、高中选科、DSE和大学申请。",
  "intent": "需要查阅中学常见术语、判断申请及选校条件的家庭",
  "coreSlug": "hk-secondary-terminology-pathways",
  "articleSlugs": [
    "hk-secondary-terminology-pathways",
    "hk-secondary-terminology-admissions",
    "hk-secondary-terminology-subjects",
    "hk-secondary-terminology-dse"
  ]
},
{
  "slug": "k12-terminology-new-arrivals",
  "kind": "series",
  "title": "新来港家庭术语与黑话",
  "description": "理解插班、年级安排、受养人身份和语言适应，准备当前入学及家庭远期规划。",
  "intent": "需要查阅新来港家庭常见术语、判断申请及选校条件的家庭",
  "coreSlug": "hk-new-arrival-terminology",
  "articleSlugs": [
    "hk-new-arrival-terminology"
  ]
},
  {
    slug: "kg-system",
    "kind": "series",
    "title": "香港幼稚园制度与入学：三篇系列",
    "description": "从班级与资助开始，逐步了解报名、面试、注册和升小衔接。每篇集中回答一个阶段的问题，并列出家长下一步可做的事。",
    "intent": "希望系统了解香港幼稚园，并结合未来生活地点、课程和预算做准备的内地来港家庭",
    "coreSlug": "hk-kg-system-1",
    "articleSlugs": [
      "hk-kg-system-1",
      "hk-kg-system-2",
      "hk-kg-system-3"
    ]
  },
  {
    slug: "primary-system",
    "kind": "series",
    "title": "香港小学制度与入学：三篇系列",
    "description": "从学校类别与家庭路线开始，逐步了解小一申请、派位、入学适应和升中。每篇集中回答一个阶段的问题，并列出家长下一步可做的事。",
    "intent": "希望系统了解香港小学，并结合未来生活地点、课程和预算做准备的内地来港家庭",
    "coreSlug": "hk-primary-system-1",
    "articleSlugs": [
      "hk-primary-system-1",
      "hk-primary-system-2",
      "hk-primary-system-3"
    ]
  },
  {
    slug: "primary-admission",
    title: "小一派位与入学申请",
    description: "按申请阶段看懂小一派位：先确认制度与计分，再比较学校类别，最后准备放榜后的后备行动。每年日期和个别学校收生规则都要以当届公告复核。",
    intent: "准备申请、正在选校，或需要为派位结果预留后路的家庭",
    coreSlug: "hk-p1-admission-guide-2027",
    articleSlugs: ["hk-p1-admission-guide-2027", "p1-scoring-guide", "school-types-guide", "p1-offer-registration-guide", "primary-interview-guide", "knocking-letter-guide", "primary-transfer-guide", "talent-scheme-school-guide"],
  },
  {
    slug: "primary-school-net",
    title: "小学选校与校网判断",
    description: "把住址、校网、学校名单和竞争情况放在同一张决策图里。校网是筛选条件之一，不等于录取概率；跨网、借地址和排名数据都要看清适用边界。",
    intent: "正在按地区缩小小学名单，或比较不同校网的家庭",
    coreSlug: "hk-school-net-diy-analysis",
    articleSlugs: ["hk-school-net-diy-analysis", "school-net-41-vs-12", "net40-ranking", "psp-2026-guide", "primary-rankings-2026"],
  },
  {
    slug: "primary-school-profiles",
    title: "小学选择、学习与升中",
    description: "先用综合文章建立比较框架，再按学校专题核对课程、收费、收生和升学安排。单校文章不是排名；招生条件、学费和升学数据须按当届校方资料复核。",
    intent: "已经有目标学校名单，想比较具体学校特点、成本和升学路径的家庭",
    coreSlug: "school-types-guide",
    articleSlugs: ["school-types-guide", "primary-school-learning-guide", "primary-transfer-guide", "through-train-guide", "breakout-schools-2026", "true-light-primary-search", "gt-primary-guide", "spcps-primary", "eduhk-jcps-guide", "good-hope-primary-guide", "hyps-primary", "dgs-primary", "lht-primary", "plk-camoes-primary", "hkuga-primary", "st-joseph-primary", "st-margaret-primary", "delia-primary"],
  },
  {
    slug: "kindergarten-interviews",
    title: "幼稚园面试专题",
    description: "核对幼稚园面试、第二轮、放榜与注册安排，按学校查面见语言，也可读家长回答与候补处理指南。",
    intent: "准备幼稚园申请、想了解个别学校面见形式的家庭",
    coreSlug: "hk-kg-interview-prep-guide-2027-28",
    articleSlugs: [
    "kg-interview-language-cantonese-putonghua",
    "kg-interview-day-checklist",
    "kg-interview-child-silent",
    "kg-parent-child-interview-parents-guide",
    "kg-interview-results-waitlist-registration",
    "hk-k1-results-calendar-2027-28",
    "learning-habitat-k1-results-2027-28",
    "victoria-ocean-pride-kg-interview-guide",
    "learning-habitat-hampton-loft-kg-interview-guide",
    "topkids-yuen-long-kg-interview-guide",
    "plk-tam-au-yeung-siu-fong-kg-interview-guide",
    "good-health-tsing-yi-south-kg-interview-guide",
    "yew-chung-somerset-kg-interview-guide",
    "think-laguna-city-kg-interview-guide",
    "tutor-time-kowloon-tong-kg-interview-guide",
    "christian-youth-centre-kg-interview-guide",
    "st-margaret-mary-kg-interview-guide",
    "immaculate-heart-mary-kg-interview-guide",
    "st-nicholas-kg-interview-guide",
    "luk-yeung-kg-interview-guide",
    "ming-wai-north-point-kg-interview-guide",
    "st-pauls-church-kg-interview-guide",
    "creative-primary-school-kg-interview-guide",
    "hk-true-light-tai-hang-kg-interview-guide",
    "st-stephens-girls-kg-interview-guide",
    "kowloon-ling-liang-kg-interview-guide",
    "raimondi-kg-interview-guide",
    "precious-blood-happy-valley-kg-interview-guide",
    "kowloon-city-baptist-kg-interview-guide",
    "holy-trinity-centre-kg-interview-guide",
    "creative-kowloon-tong-kg-interview-guide",
    "kiangsu-chekiang-kg-interview-guide",
    "cckg-interview-guide",
    "york-klt-kg-interview-guide",
    "pooi-to-kg-interview-guide",
    "tsung-tsin-kg-interview-guide",
    "tak-sun-kg-interview-guide",
    "kowloon-rhenish-kg-interview-guide",
    "st-rose-of-lima-kg-interview-guide",
    "soka-kg-interview-guide",
    "heep-yunn-kg-interview-guide",
    "kowloon-true-light-kg-interview-guide",
    "alliance-kg-interview-guide",
    "keen-mind-kg-interview-guide",
    "kau-yan-kg-interview-guide",
    "skh-kg-interview-guide",
    "good-hope-kg-interview-guide",
    "pui-ching-kg-interview-guide",
    "learning-habitat-chatham-lv-kg-interview-guide",
    "braemar-hill-kg-interview-guide",
    "cannan-kowloon-tong-kg-interview-guide",
    "st-pauls-kg-interview-guide",
    "hong-kong-ling-liang-kg-interview-guide",
    "victoria-south-horizons-kg-interview-guide",
    "munsang-kg-interview-guide",
    "yau-yat-chuen-interview-guide",
    "stcat-interview"
],
  },
  {
    slug: "kindergarten-admission",
    title: "幼稚园申请与面试准备",
    description: "按申请资格、学校身份、文件与校本流程、面见、注册和候补后备逐步准备。教育局安排与学校报名程序并不相同；每届日期及个别要求都要以当届公告复核。",
    intent: "准备报读 K1、比较学校申请要求，或为面试做准备的家庭",
    coreSlug: "hk-kg-k1-application-roadmap-2027-28",
    articleSlugs: ["hk-kg-k1-application-roadmap-2027-28", "hk-kg-interview-prep-guide-2027-28", "kg-open-day-guide-2026", "hk-kg-k1-transparency-audit-2027-28", "stcat-interview", "kg-english-guide", "kg-waitlist-transfer-guide"],
  },
  {
    slug: "kindergarten-selection",
    title: "幼稚园比较与升小衔接",
    description: "不只看热度或校名，比较课程、语言、收费、照顾安排与升小路径。个别学校的公开数据和家庭体验要分开读，联系或衔接也不等于保证升读。",
    intent: "在几所幼稚园之间取舍，或想判断幼稚园特点是否适合孩子的家庭",
    coreSlug: "kg-school-types-guide",
    articleSlugs: ["kg-school-types-guide", "kg-school-hours-care-guide", "kg-english-guide", "hk-english-putonghua-kindergarten-comparison", "kg-primary-outcomes-guide", "kg-open-day-guide-2026", "trending-kindergartens-2026", "plk-skh-kg-comparison", "ma-on-shan-kg-2026", "cheungchau-kg", "munsang-kg-search", "soka-kg-search", "pooi-to-kg", "skh-kg", "lh-kg"],
  },
  {
    slug: "kindergarten-fees-support",
    title: "幼稚园学费与资助预算",
    description: "区分幼稚园教育计划、学费减免、就学开支津贴与幼儿中心支援，再把校方收费、杂费与家庭现金流逐项核对。N班能否获得支援，要看服务及家庭资格。",
    intent: "需要估算幼稚园实际支出，或想了解资助资格与申请时间的家庭",
    coreSlug: "kg-subsidy-guide",
    articleSlugs: ["kg-subsidy-guide", "hong-kong-kindergarten-fees-2026-27", "kg-school-hours-care-guide", "n-class-guide", "lh-kg", "wellcome-kg", "funful-kg", "zenith-kg", "mulberry-kg"],
  },
  {
    slug: "popular-school-comparisons",
    kind: "series",
    title: "香港熱門學校比較：幼稚園、小學與中學",
    description: "31篇幼稚園、28篇小學及41篇中學比較。按校舍查班制和學費，對照小一入學與升中銜接，或比較2027/28中一學額、入圍、面試和評分。",
    intent: "手上有兩所候選學校，想比較學費、教學與升學去向的家庭",
    coreSlug: "veo-vs-causeway-bay-victoria",
    articleSlugs: Object.keys(schoolComparisonStages),
  },
  {
    slug: "secondary-school-interviews-2027",
    kind: "series",
    title: "2027/28香港中一面試指南：40所中學逐校查",
    description: "查每校交表日期、誰獲邀面試、面試語言及取錄準則。官津自行分配與直資校本申請按各校日程整理，每篇附官方資料及當屆證實的內容。",
    intent: "正在揀自行志願、報直資或已收到面試通知的家庭",
    coreSlug: "queens-college-s1-interview-2027",
    articleSlugs: Object.values(secondaryInterviewGuides),
  },
  {
    slug: "secondary-admission",
    title: "升中申请、派位与直资取舍",
    description: "从2027/28升中总流程，进入自行两校、统一派位、直资offer与叩门插班。分别核对文件、时限及后备安排，校本日期和空缺以当届公告为准。",
    intent: "正在准备升中申请、比较offer，或需要叩门与转校安排的家庭",
    coreSlug: "secondary-admission-guide",
    articleSlugs: ["secondary-admission-guide", "secondary-discretionary-guide", "queens-college-s1-interview-2027", "hk-s1-discretionary-new-arrivals-2027", "secondary-central-allocation-guide", "secondary-dss-offer-guide", "secondary-transfer-guide", "secondary-new-arrival-guide", "through-train-guide"],
  },
  {
    slug: "secondary-selection",
    title: "中学选校与家庭条件",
    description: "分清孩子派位组别与学校非官方Banding，再看逐科语言、六年成本和可用支援。名气和考试成绩要与孩子实际学习条件一起判断。",
    intent: "正在缩小中学名单、比较语言与预算，或安排新来港入学的家庭",
    coreSlug: "secondary-banding-guide",
    articleSlugs: ["secondary-banding-guide", "secondary-language-guide", "secondary-school-cost-guide", "secondary-new-arrival-guide", "secondary-admission-guide", "sha-tin-secondary-dse-english-medium", "kowloon-city-secondary-dse-english-medium", "southern-secondary-dse-english-medium", "wan-chai-secondary-dse-english-medium", "central-western-secondary-dse-english-medium", "yau-tsim-mong-secondary-dse-english-medium", "sham-shui-po-secondary-dse-english-medium", "wong-tai-sin-secondary-dse-english-medium", "kwun-tong-secondary-dse-english-medium", "eastern-secondary-dse-english-medium", "sai-kung-secondary-dse-english-medium", "tsuen-wan-secondary-dse-english-medium", "kwai-tsing-secondary-dse-english-medium", "tuen-mun-secondary-dse-english-medium", "yuen-long-secondary-dse-english-medium", "north-secondary-dse-english-medium", "tai-po-secondary-dse-english-medium", "islands-secondary-dse-english-medium"],
  },
  {
    slug: "secondary-curriculum",
    title: "中学课程、成绩与选科",
    description: "读懂DSE和升学数字，再比较DSE、IB与A-Level的课程、中文及转轨代价。中三选科从学校实际开科、孩子能力和大学先修条件一起考虑。",
    intent: "想比较高中路线、审读学校成绩，或准备中三选科的家庭",
    coreSlug: "secondary-curriculum-pathways-guide",
    articleSlugs: ["secondary-curriculum-pathways-guide", "secondary-results-guide", "secondary-subject-choice-guide", "secondary-language-guide", "secondary-transfer-guide", "secondary-school-cost-guide"],
  },
  {
    slug: "school-fees-2026-27",
    title: "2026/27香港学校学费总览",
    description: "按幼稚园、小学和中学查学费。用同一学年的学校收费表比较全年金额，再单列膳费、交通和可申请的减免。",
    intent: "已列出心仪学校、准备比较一年实际开支的家庭",
    coreSlug: "hong-kong-primary-school-fees-2026-27",
    articleSlugs: ["hong-kong-primary-school-fees-2026-27", "hong-kong-international-school-fees-2026-27", "hong-kong-kindergarten-fees-2026-27", "kg-subsidy-guide", "dgs-primary", "secondary-school-cost-guide"],
  },
];

const META = blogMeta as BlogMetaEntry[];

export function getBlogCluster(slug: string): BlogCluster | undefined {
  return BLOG_CLUSTERS.find((cluster) => cluster.slug === slug);
}

export function blogClustersForArticle(articleSlug: string): BlogCluster[] {
  return BLOG_CLUSTERS.filter((cluster) => cluster.articleSlugs.includes(articleSlug));
}

export function clusterArticles(cluster: BlogCluster): BlogMetaEntry[] {
  return cluster.articleSlugs
    .map((slug) => META.find((entry) => entry.slug === slug))
    .filter((entry): entry is BlogMetaEntry => Boolean(entry));
}

export function clusterCoreArticle(cluster: BlogCluster): BlogMetaEntry | undefined {
  return META.find((entry) => entry.slug === cluster.coreSlug);
}

/** Only the published primary guides appear here, including the retained 40-net URL. */
export const primaryNetArticles: Record<string, string> = Object.fromEntries(
  (getBlogCluster("school-net-primary")?.articleSlugs ?? []).map(slug => {
    const number = slug === "net40-ranking" ? "40" : slug.match(/^primary-net-(\d+)-analysis$/)?.[1];
    if (!number) throw new Error(`Unrecognised primary net article: ${slug}`);
    return [number, slug];
  })
);
