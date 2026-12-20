export type PlanningAnalyticsEvent =
  | "planning_start"
  | "stage_selected"
  | "route_selected"
  | "planning_result_viewed"
  | "tool_opened_from_home"
  | "tool_opened_from_planning"
  | "report_opened_from_home"
  | "report_opened_from_planning"
  | "shortlist_started"
  | "planning_profile_saved"
  | "planning_profile_resumed"
  | "planning_workspace_completed"
  | "planning_task_completed"
  | "planning_school_check_completed"
  | "planning_source_opened";

export type ToolAnalyticsEvent =
  | "calendar_ics_download"
  | "jupas_scores_filter"
  | "jupas_scores_csv_download";

export type MonetizationAnalyticsEvent =
  | "affiliate_click"
  | "sponsor_inquiry_click"
  | "alert_subscribe_submit"
  | "alert_subscribe_success";

type AnalyticsParams = Record<string, string | number | boolean | undefined>;

export const PRODUCTION_ANALYTICS_HOSTS = new Set(["hkschool.guide", "www.hkschool.guide"]);

const RESERVED_GA4_PARAM_RENAMES: Record<string, string> = {
  source: "entry_source",
  medium: "entry_medium",
  campaign: "entry_campaign",
};

/** 仅生产环境且命中正式域名时允许上报 GA4，避免 dev/localhost/preview 污染生产指标。 */
export function isProductionAnalyticsEnvironment(hostname?: string): boolean {
  if (process.env.NODE_ENV !== "production") return false;
  const resolvedHost = hostname ?? (typeof window !== "undefined" ? window.location.hostname : "");
  return PRODUCTION_ANALYTICS_HOSTS.has(resolvedHost);
}

/** 过滤空值并将 GA4 保留归因字段重命名为自定义字段，防止覆盖流量来源归因。 */
export function sanitizeAnalyticsParams(params: AnalyticsParams): Record<string, string | number | boolean> {
  const cleanParams: Record<string, string | number | boolean> = {};

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    const renamedKey = RESERVED_GA4_PARAM_RENAMES[key];
    if (renamedKey) {
      if (params[renamedKey] === undefined) {
        cleanParams[renamedKey] = value;
      }
      continue;
    }
    cleanParams[key] = value;
  }

  return cleanParams;
}

export function trackPlanningEvent(event: PlanningAnalyticsEvent, params: AnalyticsParams = {}): void {
  trackEvent(event, params);
}

export function trackBlogRelatedEvent(event: "blog_related_view" | "blog_related_click", params: AnalyticsParams = {}): void {
  trackEvent(event, params);
}

export function trackToolEvent(event: ToolAnalyticsEvent, params: AnalyticsParams = {}): void {
  trackEvent(event, params);
}

export function trackMonetizationEvent(event: MonetizationAnalyticsEvent, params: AnalyticsParams = {}): void {
  trackEvent(event, params);
}

function trackEvent(event: string, params: AnalyticsParams): void {
  if (typeof window === "undefined") return;
  if (!isProductionAnalyticsEnvironment(window.location.hostname)) return;

  const cleanParams = sanitizeAnalyticsParams(params);
  const win = window as Window & {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  };
  if (typeof win.gtag === "function") {
    win.gtag("event", event, cleanParams);
    return;
  }

  const dataLayer = (win.dataLayer ||= []);
  win.gtag = function gtagShim() {
    // gtag.js 约定 dataLayer 接收 Arguments 对象而非普通数组
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments);
  };
  win.gtag("event", event, cleanParams);
}
