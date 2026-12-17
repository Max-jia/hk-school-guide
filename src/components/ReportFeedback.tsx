"use client";

import { useState } from "react";
import verifiedFeedback from "@/content/parent-feedback-verified.json";
import { L, type Locale } from "@/lib/i18n";

export type VerifiedParentFeedbackEntry = {
  id: string;
  term: string;
  workload: number;
  english: number;
  recommend: number;
  note?: string;
  verifiedAt?: string;
};

type VerifiedFeedbackStore = {
  updatedAt: string;
  policy: string;
  bySlug: Record<string, VerifiedParentFeedbackEntry[]>;
};

const feedbackStore = verifiedFeedback as VerifiedFeedbackStore;

function averageScore(entries: VerifiedParentFeedbackEntry[], key: "workload" | "english" | "recommend") {
  const rated = entries.map((e) => e[key]).filter((v) => v > 0);
  if (!rated.length) return null;
  const avg = rated.reduce((sum, v) => sum + v, 0) / rated.length;
  return `${avg.toFixed(1)} / 5（${rated.length}）`;
}

export default function ReportFeedback({ locale, slug }: { locale: Locale; slug: string }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const t = (s: string) => L(s, locale);
  const entries = feedbackStore.bySlug[slug] ?? [];
  const workloadAvg = averageScore(entries, "workload");
  const englishAvg = averageScore(entries, "english");
  const recommendAvg = averageScore(entries, "recommend");

  return (
    <section
      aria-label={t("家長匿名回饋")}
      className="my-5 rounded-xl border border-stone-300 bg-stone-50/60 p-4"
      data-nosnippet=""
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-serif text-base font-bold text-stone-900">
          {t("已核實就讀與面試家長回饋")}
        </h2>
        <span className="text-xs text-[var(--p-secondary)]">
          {t("與校方官方公開檔案分開列示")}
        </span>
      </div>
      {entries.length > 0 ? (
        <div className="mt-3 space-y-3">
          {(workloadAvg || englishAvg || recommendAvg) && (
            <dl className="grid gap-2 rounded-lg border border-stone-200 bg-white p-3 text-xs sm:grid-cols-3">
              {workloadAvg && (
                <div>
                  <dt className="text-[var(--p-secondary)]">{t("功課量（1少–5多）")}</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums">{t(workloadAvg)}</dd>
                </div>
              )}
              {englishAvg && (
                <div>
                  <dt className="text-[var(--p-secondary)]">{t("英文要求（1低–5高）")}</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums">{t(englishAvg)}</dd>
                </div>
              )}
              {recommendAvg && (
                <div>
                  <dt className="text-[var(--p-secondary)]">{t("推薦程度（1低–5高）")}</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums">{t(recommendAvg)}</dd>
                </div>
              )}
            </dl>
          )}
          <ul className="space-y-2 text-sm">
            {entries.map((item) => (
              <li key={item.id} className="rounded-lg border border-stone-200 bg-white p-3">
                <p className="text-xs text-[var(--p-secondary)]">
                  {t(`學年 ${item.term}`)}
                  {item.verifiedAt ? ` · ${t("核對")} ${item.verifiedAt}` : ""}
                </p>
                {item.note && <p className="mt-1 leading-relaxed text-stone-800">{t(item.note)}</p>}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-2 text-xs leading-relaxed text-[var(--p-secondary)]">
          {t("本校暫無已核實就讀家長回饋；此區與校方公開檔案分開列示，歡迎在讀或畢業生家長於下方匿名補充。")}
        </p>
      )}
      <details className="mt-3 rounded-lg border border-stone-300 bg-white p-3">
      <summary className="cursor-pointer font-semibold">{t("分享這所學校的面試或在讀體驗")}</summary>
      <p className="my-3 text-sm">
        {t(
          "限親身經歷。可只填一項，沒體驗過的請留空。請勿填姓名、聯絡方式或可識別孩子的細節。內容只供編輯核對，待審記錄最多保存90天，不會直接公開或更改學校評級。",
        )}
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const f = new FormData(form);
          const values = {
            slug,
            term: f.get("term"),
            note: String(f.get("note")).trim(),
            workload: Number(f.get("workload")),
            english: Number(f.get("english")),
            recommend: Number(f.get("recommend")),
          };
          if (!values.note && !values.workload && !values.english && !values.recommend) {
            setStatus("請至少填一項。");
            return;
          }
          setBusy(true);
          try {
            const r = await fetch("/api/parent-feedback", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(values),
            });
            if (r.status === 201) {
              form.reset();
              setStatus("已交給編輯核對。");
            } else
              setStatus(
                r.status === 429
                  ? "提交太頻密，請稍後再試。"
                  : r.status === 400
                    ? "請移除網址、聯絡資料或特殊符號。"
                    : "暫時未能保存，請稍後再試。",
              );
          } catch {
            setStatus("連線失敗，尚未保存。");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          {t("入學或在讀學年")}{" "}
          <select className="rounded border p-2" name="term" defaultValue="2026/27">
            {["2025/26", "2026/27", "2027/28"].map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
        <div className="my-4 grid gap-3 sm:grid-cols-3">
          {[
            ["workload", "功課量（少至多）"],
            ["english", "英文要求（低至高）"],
            ["recommend", "推薦程度（低至高）"],
          ].map(([id, label]) => (
            <label key={id}>
              {t(label)}
              <select className="mt-1 w-full rounded border p-2" name={id}>
                <option value="0">{t("不評分")}</option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <label>
          {t("面試環節或在讀觀察（選填）")}
          <input
            className="my-2 w-full rounded border p-2"
            name="note"
            maxLength={160}
            placeholder={t("可寫年級、面試輪次和當天用過的語言")}
          />
        </label>
        <button className="mt-2 rounded-lg bg-[#175744] px-4 py-2 text-white" disabled={busy} type="submit">
          {t(busy ? "提交中…" : "不記名提交")}
        </button>
        <p role="status" className="mt-2">
          {t(status)}
        </p>
      </form>
      </details>
    </section>
  );
}
