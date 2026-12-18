"use client";

import { useState, type FormEvent } from "react";
import { trackMonetizationEvent } from "@/lib/analytics";
import type { Locale } from "@/lib/locale";

export type AlertStage = "pn_kg" | "primary" | "secondary" | "new_arrivals";

type CopyBundle = {
  badge: string;
  heading: string;
  desc: string;
  stageLabel: string;
  stages: Record<AlertStage, string>;
  emailLabel: string;
  emailPlaceholder: string;
  submit: string;
  submitting: string;
  success: string;
  invalidEmail: string;
  rateLimited: string;
  unavailablePrefix: string;
  unavailableLink: string;
  genericError: string;
  privacyPrefix: string;
  privacyLink: string;
  privacySuffix: string;
};

const COPY: Record<Locale, CopyBundle> = {
  tc: {
    badge: "免費升學節點提醒",
    heading: "訂閱 2027/28 重要報名截止與放榜提醒（免費）",
    desc: "只發教育局及熱門學校公開的截止交表、面試撞期、放榜註冊日與公開數據更新，不發高頻推銷信。",
    stageLabel: "選擇關注學段",
    stages: {
      pn_kg: "PN／K1 幼稚園",
      primary: "小一派位",
      secondary: "中一升學",
      new_arrivals: "內地來港插班",
    },
    emailLabel: "接收提醒的電郵",
    emailPlaceholder: "name@example.com",
    submit: "訂閱免費提醒",
    submitting: "提交中…",
    success: "已收到訂閱！我們會在重要升學節點前電郵提醒你。",
    invalidEmail: "請輸入有效的電郵地址。",
    rateLimited: "提交過於頻繁，請稍候 1 分鐘再試。",
    unavailablePrefix: "提醒儲存服務暫時維護中，你亦可先發信至 ",
    unavailableLink: "登記 2027/28 提醒",
    genericError: "訂閱暫未成功，請稍後再試。",
    privacyPrefix: "我們絕不售賣電郵；隨時可電郵 jiayongchun001@gmail.com 退訂。詳見",
    privacyLink: "隱私說明",
    privacySuffix: "。",
  },
  sc: {
    badge: "免费升学节点提醒",
    heading: "订阅 2027/28 重要报名截止与放榜提醒（免费）",
    desc: "只发教育局及热门学校公开的截止交表、面试撞期、放榜注册日与公开数据更新，不发高频推销信。",
    stageLabel: "选择关注学段",
    stages: {
      pn_kg: "PN／K1 幼稚园",
      primary: "小一派位",
      secondary: "中一升学",
      new_arrivals: "内地来港插班",
    },
    emailLabel: "接收提醒的电邮",
    emailPlaceholder: "name@example.com",
    submit: "订阅免费提醒",
    submitting: "提交中…",
    success: "已收到订阅！我们会在重要升学节点前电邮提醒你。",
    invalidEmail: "请输入有效的电邮地址。",
    rateLimited: "提交过于频繁，请稍候 1 分钟再试。",
    unavailablePrefix: "提醒储存服务暂时维护中，你亦可先发信至 ",
    unavailableLink: "登记 2027/28 提醒",
    genericError: "订阅暂未成功，请稍后再试。",
    privacyPrefix: "我们绝不售卖电邮；随时可电邮 jiayongchun001@gmail.com 退订。详见",
    privacyLink: "隐私说明",
    privacySuffix: "。",
  },
};

const STAGE_ORDER: AlertStage[] = ["pn_kg", "primary", "secondary", "new_arrivals"];

export default function AdmissionsAlertBox({
  locale = "tc",
  defaultStage = "primary",
  placement,
  entryPage,
}: {
  locale?: Locale;
  defaultStage?: AlertStage;
  placement: string;
  entryPage: string;
}) {
  const c = COPY[locale];
  const [stage, setStage] = useState<AlertStage>(defaultStage);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorCode, setErrorCode] = useState<string>("");

  const privacyHref = locale === "sc" ? "/cn/privacy" : "/privacy";
  const fallbackMailto = `mailto:jiayongchun001@gmail.com?subject=${encodeURIComponent(
    `${c.unavailableLink}（${c.stages[stage]}）`,
  )}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setState("error");
      setErrorCode("invalid_fields");
      return;
    }

    setState("loading");
    setErrorCode("");
    trackMonetizationEvent("alert_subscribe_submit", { stage, placement, locale });

    try {
      const res = await fetch("/api/alerts/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, stage, locale, entryPage }),
      });
      if (res.status === 201) {
        setState("success");
        setEmail("");
        trackMonetizationEvent("alert_subscribe_success", { stage, placement, locale });
        return;
      }
      const data = await res.json().catch(() => null);
      setState("error");
      setErrorCode(typeof data?.code === "string" ? data.code : `http_${res.status}`);
    } catch {
      setState("error");
      setErrorCode("network_error");
    }
  }

  return (
    <section
      aria-label={c.heading}
      data-alert-placement={placement}
      className="my-8 rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-5 sm:p-6"
    >
      <p className="m-0 font-mono text-xs tracking-[0.12em] text-[var(--p-secondary)]">
        {c.badge}
      </p>
      <h2 className="m-0 mt-1.5 font-serif text-xl font-bold text-[var(--p-fg)] sm:text-2xl">
        {c.heading}
      </h2>
      <p className="m-0 mt-2 text-sm leading-6 text-[var(--p-secondary)]">{c.desc}</p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
        <div role="group" aria-label={c.stageLabel} className="flex flex-wrap gap-2">
          {STAGE_ORDER.map((key) => {
            const active = stage === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setStage(key)}
                className={`min-h-9 cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? "border-[var(--p-fg)] bg-[var(--p-fg)] text-[var(--p-bg)]"
                    : "border-[var(--p-gray-300)] bg-[var(--p-bg)] text-[var(--p-fg)] hover:border-[var(--p-fg)]"
                }`}
              >
                {c.stages[key]}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="sr-only" htmlFor={`alert-email-${placement}`}>
            {c.emailLabel}
          </label>
          <input
            id={`alert-email-${placement}`}
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={c.emailPlaceholder}
            className="min-h-11 flex-1 rounded-lg border border-[var(--p-gray-300)] bg-[var(--p-bg)] px-3.5 py-2 text-sm text-[var(--p-fg)] outline-none focus:border-[var(--p-fg)]"
          />
          <button
            type="submit"
            disabled={state === "loading"}
            className="min-h-11 cursor-pointer rounded-lg bg-[var(--p-fg)] px-5 py-2 text-sm font-semibold text-[var(--p-bg)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {state === "loading" ? c.submitting : c.submit}
          </button>
        </div>
      </form>

      {state === "success" && (
        <p className="m-0 mt-3 text-sm font-semibold text-[#155944]" role="status">
          {c.success}
        </p>
      )}
      {state === "error" && (
        <p className="m-0 mt-3 text-sm text-[#8f2d2d]" role="alert">
          {errorCode === "invalid_fields" ? (
            c.invalidEmail
          ) : errorCode === "rate_limited" ? (
            c.rateLimited
          ) : errorCode === "storage_unavailable" ? (
            <>
              {c.unavailablePrefix}
              <a href={fallbackMailto} className="underline underline-offset-4">
                jiayongchun001@gmail.com
              </a>
            </>
          ) : (
            c.genericError
          )}
        </p>
      )}

      <p className="m-0 mt-3 text-xs leading-5 text-[var(--p-secondary)]">
        {c.privacyPrefix}
        <a href={privacyHref} className="underline underline-offset-2">
          {c.privacyLink}
        </a>
        {c.privacySuffix}
      </p>
    </section>
  );
}
