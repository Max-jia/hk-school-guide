#!/usr/bin/env python3
"""
從官方核驗源 `src/content/selection-secondary.json`（439 所中學，源自《中學概覽 2026》及各校公開年報／文憑試公告）
與 `src/content/districts.json` 可複算構建：
`src/content/secondary-emi-dse-2026.json`
"""

from __future__ import annotations

import json
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SRC_SEC = ROOT / "src/content/selection-secondary.json"
SRC_DIST = ROOT / "src/content/districts.json"
SRC_BLOG_META = ROOT / "src/content/blog-meta.json"
OUT_JSON = ROOT / "src/content/secondary-emi-dse-2026.json"

SCOPE_ORDER = [
    "學士入讀人數或比例",
    "取錄或升學意向",
    "分科成績或達標率",
    "畢業去向分布",
    "個別例子或跨屆資料",
    "較早屆別",
    "尚待補證",
]


def classify_moi(school: dict) -> str:
    en = school.get("en") or ""
    mix = school.get("mix") or ""
    if "數學" in en:
        return "emi"
    if "數學" in mix:
        return "mix"
    return "cmi"


def main() -> None:
    secondary = json.loads(SRC_SEC.read_text(encoding="utf-8"))
    districts = json.loads(SRC_DIST.read_text(encoding="utf-8"))
    blog_slugs = {
        row["slug"]
        for row in json.loads(SRC_BLOG_META.read_text(encoding="utf-8"))
        if isinstance(row, dict) and "slug" in row
    }

    district_by_zh = {d["zh"]: d for d in districts}
    by_district: dict[str, list[dict]] = defaultdict(list)

    for s in secondary:
        dzh = s.get("district", "")
        if dzh not in district_by_zh:
            raise ValueError(f"Unknown district {dzh!r} for school {s.get('name')}")
        by_district[dzh].append(s)

    scope_counts = Counter()
    kind_counts = Counter()
    moi_counts = Counter()
    total_classes = 0
    dp_participating = 0
    non_central = 0

    schools_out: list[dict] = []
    for s in secondary:
        dzh = s["district"]
        dinfo = district_by_zh[dzh]
        moi = classify_moi(s)
        moi_counts[moi] += 1
        kind = s.get("kind", "")
        kind_counts[kind] += 1
        scope = s.get("outcomeScope", "尚待補證")
        scope_counts[scope] += 1

        cls_str = str(s.get("classes", "")).strip()
        cls_num = int(cls_str) if cls_str.isdigit() else 0
        total_classes += cls_num

        dp_raw = s.get("dp", "")
        if dp_raw != "不接受自行分配申請":
            dp_participating += 1
        central_raw = s.get("central", "")
        if central_raw == "不參加統一派位":
            non_central += 1

        exam = s.get("exam") or {}
        refs = exam.get("refs") or []
        ext_ref_url = ""
        ext_ref_label = ""
        for item in refs:
            if isinstance(item, list) and len(item) >= 2 and str(item[0]).startswith("http"):
                ext_ref_url = str(item[0])
                ext_ref_label = str(item[1])
                break

        results = exam.get("results") or []
        result_summary = str(results[0]) if results else ""

        schools_out.append(
            {
                "id": s["id"],
                "name": s["name"],
                "slug": s["slug"],
                "districtSlug": dinfo["slug"],
                "districtZh": dzh,
                "kind": kind,
                "sex": s.get("sex", ""),
                "classes": cls_num,
                "moiTier": moi,
                "enSubjects": s.get("en", ""),
                "mixNote": s.get("mix", ""),
                "dp": dp_raw,
                "central": central_raw,
                "outcomeScope": scope,
                "cohort": exam.get("cohort", ""),
                "reportSlug": s.get("report", ""),
                "primaryRefUrl": ext_ref_url,
                "primaryRefLabel": ext_ref_label,
                "resultSummary": result_summary,
            }
        )

    schools_out.sort(key=lambda r: (r["districtSlug"], r["name"]))

    districts_out: list[dict] = []
    for d in districts:
        dzh = d["zh"]
        dslug = d["slug"]
        rows = by_district[dzh]
        total = len(rows)
        s1_classes = sum(int(str(r.get("classes", "0"))) for r in rows if str(r.get("classes", "")).isdigit())
        dss_cnt = sum(1 for r in rows if r.get("kind") == "直資")
        gov_cnt = sum(1 for r in rows if r.get("kind") == "官立")
        aided_cnt = sum(1 for r in rows if r.get("kind") == "資助")
        emi_cnt = sum(1 for r in rows if classify_moi(r) == "emi")
        mix_cnt = sum(1 for r in rows if classify_moi(r) == "mix")
        cmi_cnt = total - emi_cnt - mix_cnt
        has_exam_cnt = sum(1 for r in rows if r.get("exam"))
        deg_cnt = sum(1 for r in rows if r.get("outcomeScope") == "學士入讀人數或比例")
        pend_cnt = sum(1 for r in rows if r.get("outcomeScope") == "尚待補證")

        candidate_slug = f"{dslug}-secondary-dse-english-medium"
        article_slug = candidate_slug if candidate_slug in blog_slugs else ""

        districts_out.append(
            {
                "slug": dslug,
                "zh": dzh,
                "en": d["en"],
                "total": total,
                "s1Classes": s1_classes,
                "dssCount": dss_cnt,
                "govCount": gov_cnt,
                "aidedCount": aided_cnt,
                "emiMath": emi_cnt,
                "emiMathPct": round(emi_cnt * 100.0 / total, 1) if total else 0.0,
                "mixMath": mix_cnt,
                "cmiMath": cmi_cnt,
                "emiOrMixPct": round((emi_cnt + mix_cnt) * 100.0 / total, 1) if total else 0.0,
                "hasExam": has_exam_cnt,
                "hasExamPct": round(has_exam_cnt * 100.0 / total, 1) if total else 0.0,
                "degreeEnrolled": deg_cnt,
                "degreeEnrolledPct": round(deg_cnt * 100.0 / total, 1) if total else 0.0,
                "pending": pend_cnt,
                "districtArticleSlug": article_slug,
            }
        )

    has_exam_total = sum(d["hasExam"] for d in districts_out)
    total_schools = len(schools_out)

    # 嚴格數據斷言
    assert total_schools == 439, f"Expected 439 schools, got {total_schools}"
    assert total_classes == 1733, f"Expected 1733 classes, got {total_classes}"
    assert moi_counts["emi"] == 227, f"Expected 227 emiMath, got {moi_counts['emi']}"
    assert moi_counts["mix"] == 113, f"Expected 113 mixMath, got {moi_counts['mix']}"
    assert moi_counts["cmi"] == 99, f"Expected 99 cmiMath, got {moi_counts['cmi']}"
    assert kind_counts["資助"] == 352
    assert kind_counts["直資"] == 56
    assert kind_counts["官立"] == 29
    assert kind_counts["按位津貼"] == 2
    assert scope_counts["學士入讀人數或比例"] == 82
    assert scope_counts["取錄或升學意向"] == 98
    assert scope_counts["分科成績或達標率"] == 85
    assert scope_counts["畢業去向分布"] == 79
    assert scope_counts["個別例子或跨屆資料"] == 39
    assert scope_counts["較早屆別"] == 30
    assert scope_counts["尚待補證"] == 26
    assert has_exam_total == 413
    assert sum(d["total"] for d in districts_out) == total_schools
    assert sum(d["s1Classes"] for d in districts_out) == total_classes
    assert sum(d["emiMath"] for d in districts_out) == 227
    assert sum(d["mixMath"] for d in districts_out) == 113
    assert sum(d["cmiMath"] for d in districts_out) == 99
    assert sum(d["degreeEnrolled"] for d in districts_out) == 82
    assert sum(d["pending"] for d in districts_out) == 26

    scope_breakdown = [
        {
            "scope": sc,
            "count": scope_counts[sc],
            "pct": round(scope_counts[sc] * 100.0 / total_schools, 1),
        }
        for sc in SCOPE_ORDER
    ]

    payload = {
        "meta": {
            "title": "香港 18 區中學授課語言與升學資料透明度報告（2026/27 核驗）",
            "schoolYear": "2026/27",
            "verifiedOn": "2026-12-17",
            "sources": [
                {
                    "label": "家庭與學校合作事宜委員會《中學概覽 2025/2026》（439 所官立、資助、直資及按位津貼中學）",
                    "url": "https://www.chsc.hk/ssp2026/",
                },
                {
                    "label": "各校官方網站、學校周年報告（2024/25 及 2025/26 學年）與公開文憑試／升學公告",
                    "url": "https://hkschool.guide/lists/secondary-emi-dse-2026",
                },
            ],
            "limitations": [
                "授課語言分類依據《中學概覽》「以英文為教學語言」及「按班別／組別訂定教學語言」兩欄逐科核對；多所學校在非英文授課科目亦設英語延展教學活動或部分班組以英語授課。",
                "公開試與升學資料按校方實際公布口徑分成七類（outcomeScope）；「取錄或升學意向」（98 所）不等同於「學士入讀人數或比例」（82 所），統計時嚴格分開計算。",
                "本數據專題不設民間「Band 1/2/3」標籤，26 所列為「尚待補證」的學校多為新開辦未有中六畢業生、只設特定課程、未於公開年報列出當屆整體數字或官網受技術攔截。",
            ],
        },
        "summary": {
            "totalSchools": total_schools,
            "totalS1Classes": total_classes,
            "kinds": {
                "aided": kind_counts["資助"],
                "dss": kind_counts["直資"],
                "gov": kind_counts["官立"],
                "caput": kind_counts["按位津貼"],
            },
            "emiMath": moi_counts["emi"],
            "emiMathPct": round(moi_counts["emi"] * 100.0 / total_schools, 1),
            "mixMath": moi_counts["mix"],
            "mixMathPct": round(moi_counts["mix"] * 100.0 / total_schools, 1),
            "cmiMath": moi_counts["cmi"],
            "cmiMathPct": round(moi_counts["cmi"] * 100.0 / total_schools, 1),
            "hasExam": has_exam_total,
            "hasExamPct": round(has_exam_total * 100.0 / total_schools, 1),
            "degreeEnrolled": scope_counts["學士入讀人數或比例"],
            "degreeEnrolledPct": round(scope_counts["學士入讀人數或比例"] * 100.0 / total_schools, 1),
            "offerOrIntent": scope_counts["取錄或升學意向"],
            "subjectRates": scope_counts["分科成績或達標率"],
            "destinationDist": scope_counts["畢業去向分布"],
            "examplesOrMulti": scope_counts["個別例子或跨屆資料"],
            "earlierCohort": scope_counts["較早屆別"],
            "pending": scope_counts["尚待補證"],
            "pendingPct": round(scope_counts["尚待補證"] * 100.0 / total_schools, 1),
            "dpParticipating": dp_participating,
            "nonCentral": non_central,
            "districtsWithZeroDss": [d["zh"] for d in districts_out if d["dssCount"] == 0],
            "scopeBreakdown": scope_breakdown,
        },
        "districts": districts_out,
        "schools": schools_out,
    }

    OUT_JSON.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(
        f"Generated {OUT_JSON.relative_to(ROOT)}: "
        f"schools={total_schools}, classes={total_classes}, "
        f"emi={moi_counts['emi']}, mix={moi_counts['mix']}, cmi={moi_counts['cmi']}, "
        f"degreeEnrolled={scope_counts['學士入讀人數或比例']}, pending={scope_counts['尚待補證']}"
    )


if __name__ == "__main__":
    main()
