import type { BlogRelatedConfig, BlogRelatedLink } from "./blog-related-links";
import type { BlogStage, BlogTopic } from "./blog-taxonomy";

export type BlogNextStepGroup = "report" | "school" | "directory" | "compare" | "tool";

export type BlogNextStepAction = {
  href: string;
  label: string;
  hint: string;
  group: BlogNextStepGroup;
  primary?: boolean;
};

type ResolvedStage = "kindergarten" | "primary" | "secondary" | "all";

const STAGE_MAP: Record<BlogStage, ResolvedStage> = {
  kg: "kindergarten",
  primary: "primary",
  secondary: "secondary",
  both: "all",
  "new-arrivals": "all",
};

const DIRECTORY_ACTIONS: Record<ResolvedStage, Omit<BlogNextStepAction, "primary">> = {
  kindergarten: {
    href: "/schools/kindergarten/directory",
    label: "瀏覽全港幼稚園名錄",
    hint: "按 18 區、免費計劃與學費找備選",
    group: "directory",
  },
  primary: {
    href: "/schools/primary/directory",
    label: "瀏覽全港小學名錄",
    hint: "按 36 校網、直私與教學語言篩選",
    group: "directory",
  },
  secondary: {
    href: "/schools/secondary/directory",
    label: "瀏覽全港中學名錄",
    hint: "按地區、授課語言與辦學類別篩選",
    group: "directory",
  },
  all: {
    href: "/schools",
    label: "按學段查全港學校名錄",
    hint: "幼稚園、小學、中學官方檔案",
    group: "directory",
  },
};

const CALENDAR_FALLBACK_ACTION: Omit<BlogNextStepAction, "primary"> = {
  href: "/tools/admissions-calendar-2027",
  label: "查 2027/28 香港入學日曆",
  hint: "按學段查報名、面試與下載 .ics",
  group: "tool",
};

export function isAdmissionOrInterviewBlog(slug: string, topic: BlogTopic): boolean {
  return topic === "admissions" || /(?:interview|results|discretionary|offer|waitlist|knock|calendar|admission)/i.test(slug);
}

function resolveStage(stage: BlogStage, sidebarGroups?: BlogRelatedConfig | null): ResolvedStage {
  if (sidebarGroups?.stage && sidebarGroups.stage !== "all") {
    return sidebarGroups.stage;
  }
  return STAGE_MAP[stage] ?? "all";
}

function formatReportLabel(label: string): string {
  return /深度[報报]告/.test(label) ? label : `讀${label}深度報告`;
}

function formatSchoolLabel(label: string): string {
  return /[檔档]案|名[錄录]/.test(label) ? `查${label}` : `查${label}官方檔案`;
}

function resolvePrimaryAction(input: {
  slug: string;
  resolvedStage: ResolvedStage;
  schoolReport?: { slug: string; label: string };
  sidebarLinks: BlogRelatedLink[];
}): BlogNextStepAction {
  const { slug, resolvedStage, schoolReport, sidebarLinks } = input;

  if (schoolReport) {
    return {
      href: `/reports/${schoolReport.slug}`,
      label: "讀同校深度報告",
      hint: schoolReport.label,
      group: "report",
      primary: true,
    };
  }

  const reportLink = sidebarLinks.find((link) => link.href.startsWith("/reports/"));
  if (reportLink) {
    return {
      href: reportLink.href,
      label: formatReportLabel(reportLink.label),
      hint: reportLink.description || "核對學費、課程與升學去向",
      group: "report",
      primary: true,
    };
  }

  const schoolLink = sidebarLinks.find(
    (link) => link.href.startsWith("/schools/") && !link.href.endsWith("/directory"),
  );
  if (schoolLink) {
    return {
      href: schoolLink.href,
      label: formatSchoolLabel(schoolLink.label),
      hint: schoolLink.description || "核對校址、辦學類別與官方資料",
      group: "school",
      primary: true,
    };
  }

  if (resolvedStage === "kindergarten") {
    const isPn = slug.includes("pn-") || slug.startsWith("pn");
    return {
      href: isPn ? "/tools/admissions-calendar-2027?stage=pn" : "/tools/admissions-calendar-2027?stage=k1",
      label: "查 2027/28 幼稚園入學日曆",
      hint: "逐校核對報名、放榜日與下載 .ics",
      group: "tool",
      primary: true,
    };
  }

  if (resolvedStage === "primary") {
    return {
      href: "/tools/p1-simulator",
      label: "試排小一派位志願",
      hint: "按 36 校網模擬自行與統一派位",
      group: "tool",
      primary: true,
    };
  }

  if (resolvedStage === "secondary") {
    return {
      href: "/tools/s1-discretionary-matcher",
      label: "中一自行兩校配對器",
      hint: "核對面試撞期與 DSE 公開表現",
      group: "tool",
      primary: true,
    };
  }

  return { ...CALENDAR_FALLBACK_ACTION, primary: true };
}

function resolveThirdAction(resolvedStage: ResolvedStage, primaryHref: string): Omit<BlogNextStepAction, "primary"> {
  if (resolvedStage === "kindergarten") {
    return {
      href: "/compare",
      label: "並排對比心儀幼稚園",
      hint: "同屏比較學費、班制與升小去向",
      group: "compare",
    };
  }

  if (resolvedStage === "primary") {
    return {
      href: "/compare",
      label: "並排對比心儀小學",
      hint: "同屏比較校網、學費與升中關係",
      group: "compare",
    };
  }

  if (resolvedStage === "secondary") {
    if (primaryHref !== "/tools/s1-discretionary-matcher") {
      return {
        href: "/tools/s1-discretionary-matcher",
        label: "中一自行兩校配對器",
        hint: "核對兩校面試撞期與 DSE 表現",
        group: "tool",
      };
    }
    return {
      href: "/lists/secondary-emi-dse-2026",
      label: "查 18 區 439 校語言與 DSE",
      hint: "全港中學授課語言與公開數據",
      group: "tool",
    };
  }

  return {
    href: "/compare",
    label: "並排對比心儀學校",
    hint: "同屏比較學費、課程與升學資料",
    group: "compare",
  };
}

/** 为放榜、面试与招生攻略生成首屏答案卡下方的 3 个不重复行动引导项。 */
export function buildBlogNextStepActions(input: {
  slug: string;
  stage: BlogStage;
  topic: BlogTopic;
  schoolReport?: { slug: string; label: string };
  sidebarGroups?: BlogRelatedConfig | null;
}): BlogNextStepAction[] {
  const { slug, stage, topic, schoolReport, sidebarGroups } = input;
  if (!isAdmissionOrInterviewBlog(slug, topic)) return [];

  const resolvedStage = resolveStage(stage, sidebarGroups);
  const sidebarLinks = sidebarGroups?.groups.flatMap((group) => group.links) ?? [];

  const primary = resolvePrimaryAction({ slug, resolvedStage, schoolReport, sidebarLinks });
  const directory = DIRECTORY_ACTIONS[resolvedStage];
  const third = resolveThirdAction(resolvedStage, primary.href);

  const actions: BlogNextStepAction[] = [];
  const seen = new Set<string>();
  const pushUnique = (item: BlogNextStepAction) => {
    if (seen.has(item.href)) return;
    seen.add(item.href);
    actions.push(item);
  };

  pushUnique(primary);
  pushUnique(directory);
  pushUnique(third);

  if (actions.length < 3) {
    pushUnique(CALENDAR_FALLBACK_ACTION);
  }
  if (actions.length < 3) {
    pushUnique(DIRECTORY_ACTIONS.all);
  }

  return actions.slice(0, 3);
}
