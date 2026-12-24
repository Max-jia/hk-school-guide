export const transferGrades = ["P2", "P3", "P4", "P5", "P6"] as const;
export type TransferGrade = (typeof transferGrades)[number];

export const transferVacancyLabels = {
  limited: "校方曾公布少量學位",
  available: "校方曾公布有學位",
  conditional: "視乎學位空缺",
  unavailable: "校方曾公布額滿",
  unknown: "校方未公布",
} as const;

export type TransferNotice = {
  id: string;
  campusId: string;
  name: string;
  district: string;
  academicYear: string;
  grades: TransferGrade[];
  round: string;
  sourceUrl: string;
  checkedOn: string;
  deadlineCheckedOn?: string;
  publishedOn?: string;
  opensOn?: string;
  opensAt?: string;
  deadline?: string;
  deadlineTime?: string;
  assessmentPriorityBy?: string;
  status?: "closed" | "announced" | "accepting" | "not-accepted" | "waitlist";
  vacancy: keyof typeof transferVacancyLabels;
  nextStep?: string;
  visit?: string;
  entryTiming?: string;
  email?: string;
  formUrl?: string;
  guidanceUrl?: string;
  gradeGuideUrl?: string;
  applicationUrl?: string;
  unavailableFormUrl?: string;
  contactFirst?: boolean;
  yearRound?: boolean;
  standingGuide?: boolean;
  tuition?: { label: string; url: string };
  category?: string;
  phone?: string;
  note?: string;
};

export function transferApplicationStatus(notice: TransferNotice, day: string, now: number) {
  const { status, deadline, deadlineTime, opensOn, opensAt } = notice;
  if (status === "not-accepted") return "本輪不接受申請";
  if (day && day > `${Number(notice.academicYear.slice(0, 4)) + 1}-08-31`) return "已截止";
  if (status === "closed" || (day && deadline && (day > deadline ||
    (deadlineTime && now >= Date.parse(`${deadline}T${deadlineTime}:00+08:00`))))) return "已截止";
  if (deadline && !notice.deadlineCheckedOn) return "收表情況待覆核";
  if (day && opensOn && (day < opensOn ||
    (opensAt && now < Date.parse(`${opensOn}T${opensAt}:00+08:00`)))) return "尚未開始";
  if (status === "announced" && !opensOn) return "收表情況待覆核";
  if (status === "waitlist") return "候補登記待確認";
  if (!day) return "受理情況請向學校確認";
  if (!deadline && status === "accepting") {
    const age = (Date.parse(day) - Date.parse(notice.checkedOn)) / 86_400_000;
    if (age > 7 || age < 0) return "收表情況待覆核";
  }
  if (notice.contactFirst) return "先致電確認收表";
  if (notice.standingGuide) return "常設指引，收表待確認";
  if (notice.yearRound && status === "accepting") return "全年接受申請";
  if (day && deadline && (status === "accepting" || opensOn)) return "接受申請";
  if (status === "accepting") return "校方公告接受申請";
  return "受理情況請向學校確認";
}

export function isTransferOpen(status: string) {
  return status === "接受申請" || status === "校方公告接受申請" || status === "全年接受申請";
}

// The first six digits are the EDB school number. The remaining digits identify the campus.
export function countTransferSchools(notices: Pick<TransferNotice, "campusId">[]) {
  return new Set(notices.map(({ campusId }) => campusId.slice(0, 6))).size;
}

export function filterTransferNotices(
  notices: TransferNotice[],
  academicYear: string,
  district: string,
  grade: string,
): TransferNotice[] {
  return notices.filter((notice) => notice.academicYear === academicYear
    && (!district || notice.district === district)
    && (!grade || notice.grades.some((item) => item === grade)));
}
