"use client";

import { useState } from "react";
import { L, type Locale } from "@/lib/i18n";

export default function ReportFeedback({ locale, slug }: { locale: Locale; slug: string }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const t = (s: string) => L(s, locale);
  return (
    <details className="my-5 rounded-xl border border-stone-300 p-4" data-nosnippet="">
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
  );
}
