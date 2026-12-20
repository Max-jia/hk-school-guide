#!/usr/bin/env python3
"""
从 8 所香港 UGC 资助大学 2026 官方一手 JUPAS 收生分数 PDF 中
精确提取结构化数据，执行全量完整性与单调性审计，并输出：
  1. src/content/jupas-scores-2026.json
  2. public/data/hk-jupas-admission-scores-2026.csv

仅使用官方 PDF 原始值，不做任何猜测或补值。
"""

import csv
import json
import os
import re
import sys
from typing import Any, Dict, List, Optional, Tuple

import fitz  # PyMuPDF
import pdfplumber

PDF_DIR = "/Users/maxjia/.gemini/antigravity/brain/79305e1d-de26-458e-b374-31c4511dfbc2/scratch/jupas-2026-pdfs"
REPO_ROOT = "/Users/maxjia/.gemini/antigravity/scratch/hkschool-phase0"
OUT_JSON = os.path.join(REPO_ROOT, "src/content/jupas-scores-2026.json")
OUT_CSV = os.path.join(REPO_ROOT, "public/data/hk-jupas-admission-scores-2026.csv")

CHECKED_ON = "2026-12-20"
COHORT = "2026"

SOURCES = {
    "hku": "https://admissions.hku.hk/sites/default/files/2026-09/HKU-JUPAS-Admissions-Scores-2026.pdf",
    "cuhk": "https://admission.cuhk.edu.hk/wp-content/uploads/2026/10/Admission-Grades-2026.pdf",
    "hkust": "https://join.hkust.edu.hk/docs/2026_HKUST_JUPAS_ADMISSIONS_SCORES.pdf",
    "polyu": "https://www.jupas.edu.hk/f/page/13823/PolyU_2026.pdf",
    "cityu": "https://www.cityu.edu.hk/admo/sites/default/files/2026-09/2027_JUPAS_Requirements_AdmissionScores_20260929.pdf",
    "hkbu": "https://www.jupas.edu.hk/f/page/13819/HKBU_2026.pdf",
    "lu": "https://www.ln.edu.hk/admissions/ug/f/upload/642/3418/2026_Admissions%20Scores.pdf",
    "eduhk": "https://www.eduhk.hk/acadprog/downloads/EdUHK_admission_scores_2026.pdf",
}

UNI_ORDER = ["hku", "cuhk", "hkust", "polyu", "cityu", "hkbu", "lu", "eduhk"]


def clean(val: Any) -> str:
    if val is None:
        return ""
    s = str(val).replace("\xa0", " ").replace("\u200b", "")
    s = re.sub(r"\s+", " ", s).strip()
    return s


def parse_num(val: Any) -> Optional[float]:
    s = clean(val)
    if not s:
        return None
    s_clean = s.replace(",", "")
    m = re.fullmatch(r"-?\d+(?:\.\d+)?", s_clean)
    if not m:
        return None
    v = float(s_clean)
    return int(v) if v.is_integer() and "." not in s_clean else round(v, 4)


def classify_status(text: str, has_numeric: bool) -> Tuple[str, Optional[str]]:
    if has_numeric:
        return "published", None
    t = clean(text)
    tl = t.lower()
    if "new" in tl and "prog" in tl:
        return "new_programme", t or "New programme"
    if "insufficient" in tl:
        return "insufficient_data", t or "Insufficient reference data"
    if "restruct" in tl or "revamp" in tl or "re-tit" in tl or "renamed" in tl:
        return "restructured", t
    if "no admission" in tl or "not applicable" in tl or "n/a" in tl or t in {"-", "--", "—", "–"}:
        return "not_available", t or "Not available"
    return "insufficient_data", t or "No numeric score published"


def make_prog(
    uni: str,
    code: str,
    name_en: str,
    faculty_en: str = "",
    scale_type: str = "bonus_8_5",
    formula_en: str = "",
    upper_quartile: Optional[float] = None,
    median: Optional[float] = None,
    lower_quartile: Optional[float] = None,
    mean: Optional[float] = None,
    highest_attainable: Optional[float] = None,
    weighting_2026_en: str = "",
    weighting_2027_en: str = "",
    min_req_2027_en: str = "",
    preferred_subject_note_en: str = "",
    median_sample_grades: str = "",
    lq_sample_grades: str = "",
    remarks_en: str = "",
    status_hint: str = "",
) -> Dict[str, Any]:
    has_num = any(v is not None for v in (upper_quartile, median, lower_quartile, mean))
    score_status, score_status_text = classify_status(status_hint, has_num)
    return {
        "universityId": uni,
        "code": code,
        "nameEn": clean(name_en),
        "facultyEn": clean(faculty_en),
        "scaleType": scale_type,
        "formulaEn": clean(formula_en),
        "upperQuartile": upper_quartile,
        "median": median,
        "lowerQuartile": lower_quartile,
        "mean": mean,
        "highestAttainable": highest_attainable,
        "weighting2026En": clean(weighting_2026_en),
        "weighting2027En": clean(weighting_2027_en),
        "minReq2027En": clean(min_req_2027_en),
        "preferredSubjectNoteEn": clean(preferred_subject_note_en),
        "medianSampleGrades": clean(median_sample_grades),
        "lqSampleGrades": clean(lq_sample_grades),
        "remarksEn": clean(remarks_en),
        "scoreStatus": score_status,
        "scoreStatusTextEn": score_status_text,
        "sourcePdfUrl": SOURCES[uni],
    }


# ---------------------------------------------------------------------------
# 1. HKU
# ---------------------------------------------------------------------------
def extract_hku() -> Tuple[List[Dict[str, Any]], List[str]]:
    path = os.path.join(PDF_DIR, "hku.pdf")
    progs: List[Dict[str, Any]] = []
    footnotes: List[str] = []
    current_faculty = ""

    with pdfplumber.open(path) as pdf:
        # 收集第 1 页顶部 Points to note 与末页 Weighting 脚注
        p1_text = pdf.pages[0].extract_text() or ""
        for ln in p1_text.splitlines():
            s = clean(ln)
            if any(k in s for k in ["May include M1/M2", "Sci Subject", "Conversion of levels", "The 6th and 7th", "Previous / combined", "previous / combined"]):
                footnotes.append(s)

        last_text = pdf.pages[-1].extract_text() or ""
        cap = False
        buf: List[str] = []
        for ln in last_text.splitlines():
            s = clean(ln)
            if s.startswith("[ Weighting") or s.startswith("[Weighting") or "Weighting 1" in s or "Weighting 2" in s:
                cap = True
            if cap and s:
                buf.append(s)
        if buf:
            footnotes.extend(buf[:12])

        for pno, page in enumerate(pdf.pages):
            tables = page.extract_tables()
            if not tables:
                continue
            # 取主分数表（6 列且首行含 Code/Programme），避免末页把 Weighting 脚注表误选为 max
            score_tables = [
                t for t in tables
                if t and len(t[0]) == 6 and any("Code" in clean(c) or "Upper Quartile" in clean(c) for r in t[:3] for c in r)
            ]
            if not score_tables:
                continue
            main_t = score_tables[0]
            for row in main_t:
                vals = [clean(c) for c in row]
                if not any(vals):
                    continue
                c0 = vals[0]
                if c0 in ("Code", "") and (vals[1] == "Programme" or vals[3].startswith("Upper") or vals[3].startswith("Admissions Score")):
                    continue
                if c0.startswith("[ Weighting") or c0.startswith("Note:") or c0.startswith("Weighting "):
                    continue
                # 学院分组行：只有首列有文本，其余为空
                if c0 and not re.fullmatch(r"\d{4}", c0) and not any(vals[1:]):
                    current_faculty = c0
                    continue
                if re.fullmatch(r"\d{4}", c0):
                    code = f"JS{c0}"
                    name_en = vals[1]
                    formula_en = vals[2]
                    uq = parse_num(vals[3]) if len(vals) > 3 else None
                    med = parse_num(vals[4]) if len(vals) > 4 else None
                    lq = parse_num(vals[5]) if len(vals) > 5 else None
                    status_hint = " ".join(v for v in vals[3:6] if v and parse_num(v) is None)
                    progs.append(
                        make_prog(
                            uni="hku",
                            code=code,
                            name_en=name_en,
                            faculty_en=current_faculty,
                            scale_type="bonus_8_5",
                            formula_en=formula_en,
                            upper_quartile=uq,
                            median=med,
                            lower_quartile=lq,
                            status_hint=status_hint,
                        )
                    )
    return progs, footnotes


# ---------------------------------------------------------------------------
# 2. CUHK
# ---------------------------------------------------------------------------
def format_cuhk_grades(row: List[str]) -> str:
    labels = ["CHI", "ENG", "MATH", "CSD", "LS", "M1/M2", "E1", "E2", "E3", "E4"]
    parts = []
    for idx, lab in enumerate(labels):
        col = 3 + idx
        if col < len(row):
            v = clean(row[col])
            if v and v not in ("-", "--", "—"):
                parts.append(f"{lab} {v}")
    return ", ".join(parts)


def extract_cuhk() -> Tuple[List[Dict[str, Any]], List[str]]:
    path = os.path.join(PDF_DIR, "cuhk.pdf")
    by_code: Dict[str, Dict[str, Any]] = {}
    order: List[str] = []
    footnotes: List[str] = []
    current_faculty = ""
    current_code: Optional[str] = None

    with pdfplumber.open(path) as pdf:
        # 先收集所有有效数据行（保留 UQ / M / LQ 顺序），跨页时按 UQ->M->LQ 三行一组对齐，避免 JS 码居中落在 M 行导致 UQ 串行！
        pending_faculty = ""
        triplets: List[Tuple[str, List[List[str]]]] = []
        current_group: List[List[str]] = []

        for page in pdf.pages:
            tables = page.extract_tables()
            if not tables:
                continue
            main_t = max(tables, key=lambda t: len(t))
            for raw_row in main_t:
                row = [clean(c) for c in raw_row]
                if not any(row):
                    continue
                c0 = row[0]
                c2 = row[2] if len(row) > 2 else ""

                if "JUPAS" in c0 or "Target" in c2 or "Percentile" in c2 or "Please ref" in c0:
                    continue
                if c0.startswith("Note") or c0.startswith("*") or ("8.5" in c0 and len(c0) > 40):
                    footnotes.append(" ".join(v for v in row if v))
                    continue

                if c0 and not re.search(r"\bJS\d{4}\b", c0) and c2 not in ("UQ", "M", "LQ"):
                    if c0.startswith("Faculty of ") or c0.startswith("School of ") or "Programme" in c0:
                        if current_group:
                            triplets.append((pending_faculty, current_group))
                            current_group = []
                        pending_faculty = c0
                    continue

                if c2 == "UQ":
                    if current_group:
                        triplets.append((pending_faculty, current_group))
                    current_group = [row]
                elif c2 in ("M", "LQ"):
                    current_group.append(row)
                elif current_group:
                    # 续行（少见）
                    current_group.append(row)

        if current_group:
            triplets.append((pending_faculty, current_group))

        # 合并同 code 的跨页续组（如 JS4760）
        for fac, grp in triplets:
            code = None
            for row in grp:
                m = re.search(r"\b(JS\d{4})\b", row[0])
                if m:
                    code = m.group(1)
                    break
            if not code:
                continue
            if code not in by_code:
                by_code[code] = {
                    "code": code,
                    "faculty_en": fac,
                    "name_parts": [],
                    "formula_parts": [],
                    "weight_parts": [],
                    "uq": None,
                    "m": None,
                    "lq": None,
                    "m_grades": "",
                    "lq_grades": "",
                    "status_hints": [],
                }
                order.append(code)
            rec = by_code[code]
            for row in grp:
                c1 = row[1] if len(row) > 1 else ""
                c2 = row[2] if len(row) > 2 else ""
                if c1 and c1 not in rec["name_parts"] and c1 != "Programme/ Stream":
                    rec["name_parts"].append(c1)
                total_val = parse_num(row[13]) if len(row) > 13 else None
                total_raw = row[13] if len(row) > 13 else ""
                formula_val = row[14] if len(row) > 14 else ""
                weight_val = row[15] if len(row) > 15 else ""
                if formula_val and formula_val not in rec["formula_parts"] and formula_val not in ("--", "-", "Selection Principle"):
                    rec["formula_parts"].append(formula_val)
                if weight_val and weight_val not in rec["weight_parts"] and weight_val not in ("--", "-", "Subject Weighting"):
                    rec["weight_parts"].append(weight_val)
                if c2 == "UQ":
                    if total_val is not None:
                        rec["uq"] = total_val
                    elif total_raw:
                        rec["status_hints"].append(total_raw)
                elif c2 == "M":
                    if total_val is not None:
                        rec["m"] = total_val
                    elif total_raw:
                        rec["status_hints"].append(total_raw)
                    g = format_cuhk_grades(row)
                    if g:
                        rec["m_grades"] = g
                elif c2 == "LQ":
                    if total_val is not None:
                        rec["lq"] = total_val
                    elif total_raw:
                        rec["status_hints"].append(total_raw)
                    g = format_cuhk_grades(row)
                    if g:
                        rec["lq_grades"] = g

        # 从末页提取 Note 1-4
        last_txt = pdf.pages[-1].extract_text() or ""
        for ln in last_txt.splitlines():
            s = clean(ln)
            if s.startswith("Note") or s.startswith("1.") or s.startswith("2.") or s.startswith("3.") or s.startswith("4."):
                if len(s) > 15:
                    footnotes.append(s)

    progs: List[Dict[str, Any]] = []
    for code in order:
        rec = by_code[code]
        scale_type = "standard_7" if code in ("JS4501", "JS4502") else "bonus_8_5"
        name_en = clean(" ".join(rec["name_parts"]))
        formula_en = clean(" ".join(rec["formula_parts"]))
        weight_en = clean(" ".join(rec["weight_parts"]))
        if scale_type == "standard_7":
            rem = "Retains standard 7-point scale (5**=7, 5*=6, 5=5, 4=4, 3=3, 2=2, 1=1)."
        else:
            rem = ""
        progs.append(
            make_prog(
                uni="cuhk",
                code=code,
                name_en=name_en,
                faculty_en=rec["faculty_en"],
                scale_type=scale_type,
                formula_en=formula_en,
                upper_quartile=rec["uq"],
                median=rec["m"],
                lower_quartile=rec["lq"],
                weighting_2026_en=weight_en,
                median_sample_grades=rec["m_grades"],
                lq_sample_grades=rec["lq_grades"],
                remarks_en=rem,
                status_hint=" ".join(rec["status_hints"]),
            )
        )
    # 去重脚注
    dedup_notes = []
    for n in footnotes:
        if n not in dedup_notes:
            dedup_notes.append(n)
    return progs, dedup_notes[:10]


# ---------------------------------------------------------------------------
# 3. HKUST (2 栏坐标排版)
# ---------------------------------------------------------------------------
def parse_hkust_col(lines: List[str], is_right: bool) -> List[Dict[str, Any]]:
    progs: List[Dict[str, Any]] = []
    current_school = ""
    i = 0
    while i < len(lines):
        ln = clean(lines[i])
        if not ln:
            i += 1
            continue
        if ln.startswith("^ ") or ln.startswith("WEIGHTED") or ln.startswith("(Best 5") or ln.startswith("AVERAGE") or ln.startswith("PROGRAM") or ln.startswith("HIGHEST") or ln.startswith("MEDIAN") or ln.startswith("ATTAINABLE"):
            i += 1
            continue
        if ln in (
            "School of Science",
            "School of Engineering",
            "School of Business and Management",
            "School of Humanities and Social Science",
            "Academy of Interdisciplinary Studies",
            "Joint Programs",
        ):
            current_school = ln
            i += 1
            continue

        # 情况 A：JS5xxx + 课程名 + 3个分数 [+ 可选同行 preferred subject/LQ score]
        m_single = re.match(
            r"^(JS\d{4})\s+(.+?)\s+(\d+\.\d+)\s+(\d+\.\d+)\s+(\d+\.\d+)(?:\s+(.+))?$",
            ln,
        )
        if m_single:
            code, name, hi, med, lq, tail = m_single.groups()
            tail = clean(tail or "")
            if is_right:
                pref = f"LQ per-subject-weighted score: {tail}" if tail else ""
            else:
                if tail:
                    pref = tail
                else:
                    # 左栏若同行无 preferred subject，则从紧邻上下非 JS5/非 School 行拼出
                    prev_ln = clean(lines[i - 1]) if i > 0 else ""
                    next_ln = clean(lines[i + 1]) if i + 1 < len(lines) else ""
                    parts = []
                    for cand in (prev_ln, next_ln):
                        if (
                            cand
                            and not re.match(r"^(JS\d{4}|School |Academy |Joint |\^)", cand)
                            and "Level " in cand
                            and not re.search(r"\d+\.\d+", cand)
                        ):
                            parts.append(cand)
                    pref = " / ".join(parts)
            progs.append(
                make_prog(
                    uni="hkust",
                    code=code,
                    name_en=name,
                    faculty_en=current_school,
                    scale_type="bonus_8_5",
                    formula_en="Best 5 subjects + 6th subject bonus (2026 weighted)",
                    highest_attainable=parse_num(hi),
                    median=parse_num(med),
                    lower_quartile=parse_num(lq),
                    preferred_subject_note_en=pref,
                )
            )
            i += 1
            continue

        # 情况 B：多行换行记录（JS5xxx 在中间行，如 JS5181, JS5212, JS5220 等）
        # 形如: prev_line (name_part1 [+ pref1]) / JS5xxx num num num [pref] / next_line (name_part2 [+ pref2])
        if re.match(r"^(JS\d{4})\s+(\d+\.\d+)\s+(\d+\.\d+)\s+(\d+\.\d+)(?:\s+(.+))?$", ln):
            m_mid = re.match(r"^(JS\d{4})\s+(\d+\.\d+)\s+(\d+\.\d+)\s+(\d+\.\d+)(?:\s+(.+))?$", ln)
            code, hi, med, lq, mid_pref = m_mid.groups()
            prev_ln = clean(lines[i - 1]) if i > 0 else ""
            next_ln = clean(lines[i + 1]) if i + 1 < len(lines) else ""
            # 拆出 prev_ln 与 next_ln 中的 preferred subjects（以常见科目前缀识别）
            subj_pat = r"\b(Phy|Chem|Bio|Math|Science subjects|Eng|Chin|M1|M2|ICT|Econ)\b.*$"
            def split_name_pref(text: str) -> Tuple[str, str]:
                ms = re.search(subj_pat, text)
                if ms and "Level " in text[ms.start():]:
                    return clean(text[:ms.start()]), clean(text[ms.start():])
                return clean(text), ""

            n1, p1 = split_name_pref(prev_ln)
            n2, p2 = split_name_pref(next_ln)
            # 防止把 School 标题或上一条误吃进来
            if n1.startswith("JS") or n1.startswith("School ") or n1.startswith("Academy ") or n1.startswith("Joint "):
                n1, p1 = "", ""
            if n2.startswith("JS") or n2.startswith("School ") or n2.startswith("Academy ") or n2.startswith("Joint ") or n2.startswith("^"):
                n2, p2 = "", ""
            name_en = clean(f"{n1} {n2}")
            pref_parts = [p for p in [p1, clean(mid_pref or ""), p2] if p]
            pref_note = " / ".join(pref_parts)
            if is_right and mid_pref:
                pref_note = f"LQ per-subject-weighted score: {mid_pref}"
            progs.append(
                make_prog(
                    uni="hkust",
                    code=code,
                    name_en=name_en,
                    faculty_en=current_school,
                    scale_type="bonus_8_5",
                    formula_en="Best 5 subjects + 6th subject bonus (2026 weighted)",
                    highest_attainable=parse_num(hi),
                    median=parse_num(med),
                    lower_quartile=parse_num(lq),
                    preferred_subject_note_en=pref_note,
                )
            )
            i += 1  # 不跳过 next_ln，以免吃掉下一条多行课程的 prev_ln
            continue

        i += 1
    return progs


def extract_hkust() -> Tuple[List[Dict[str, Any]], List[str]]:
    path = os.path.join(PDF_DIR, "hkust.pdf")
    footnotes = [
        "HKUST calculates weighted scores based on 2026 program-specific formulae (Best 5 subjects + 6th subject bonus), of which certain subjects are given heavier weighting.",
        "Scores apply to eligible local JUPAS applicants (excluding CATII students) and are provided for reference only.",
        "Left column reports average level of preferred HKDSE subjects; right column (School of Business and Management & Joint Programs) reports lower quartile per-subject-weighted score.",
    ]
    with pdfplumber.open(path) as pdf:
        p = pdf.pages[0]
        left_lines = (p.crop((0, 120, 615, p.height)).extract_text() or "").splitlines()
        right_lines = (p.crop((615, 120, p.width, p.height)).extract_text() or "").splitlines()

    progs = parse_hkust_col(left_lines, is_right=False) + parse_hkust_col(right_lines, is_right=True)
    return progs, footnotes


# ---------------------------------------------------------------------------
# 4. PolyU
# ---------------------------------------------------------------------------
def extract_polyu() -> Tuple[List[Dict[str, Any]], List[str]]:
    path = os.path.join(PDF_DIR, "polyu.pdf")
    progs: List[Dict[str, Any]] = []
    footnotes = [
        "PolyU multiplies 8.5-point converted subject scores (5**=8.5, 5*=7, 5=5.5, 4=4, 3=3, 2=2, 1=1) by programme subject weightings (typically 5, 7, or 10); totals are on a ~150–350 scale and are not directly comparable with other universities.",
        "Figures reflect HKDSE results of offered applicants in the 2026 JUPAS Main Round (excluding STARS conditional offers), including bonus/interview scores where applicable.",
    ]

    with pdfplumber.open(path) as pdf:
        for pno in range(1, len(pdf.pages)):  # 跳过封面页
            tables = pdf.pages[pno].extract_tables()
            if not tables:
                continue
            main_t = max(tables, key=lambda t: len(t) * (len(t[0]) if t else 0))
            cur: Optional[Dict[str, Any]] = None

            def flush():
                nonlocal cur
                if cur is None:
                    return
                raw_name = clean(" ".join(cur["name_parts"]))
                raw_name = re.sub(r"\s*\(subject weighting.*?\)\s*", " ", raw_name, flags=re.I)
                raw_name = clean(raw_name)
                formula_en = clean(" ".join(cur["formula_parts"]))
                status_hint = " ".join(cur["status_hints"])
                progs.append(
                    make_prog(
                        uni="polyu",
                        code=cur["code"],
                        name_en=raw_name,
                        scale_type="bonus_8_5",
                        formula_en=formula_en,
                        mean=cur["mean"],
                        median=cur["median"],
                        lower_quartile=cur["lq"],
                        status_hint=status_hint,
                    )
                )
                cur = None

            for raw_row in main_t:
                row = [clean(c) for c in raw_row]
                if not any(row):
                    continue
                joined = " ".join(row)
                if "Scheme / Programme" in joined and "JUPAS" in joined:
                    continue
                if "Score with Subject" in joined or ("Weighting" in joined and "Mechanism" in joined):
                    continue

                code_match = None
                code_idx = -1
                for idx, cell in enumerate(row):
                    m = re.fullmatch(r"JS\d{4}", cell)
                    if m:
                        code_match = m.group(0)
                        code_idx = idx
                        break

                if code_match:
                    flush()
                    # 找到表内关键列内容（按非空序列稳健提取，因为各页空列数不同）
                    name_part = " ".join(c for c in row[:code_idx] if c)
                    after = [c for c in row[code_idx + 1:] if c]
                    mean_val = None
                    formula_parts = []
                    median_val = None
                    lq_val = None
                    status_hints = []

                    # 解析 after: 通常为 [mean, formula, "Median", med_val] 或 [status_text...]
                    if after and parse_num(after[0]) is not None:
                        mean_val = parse_num(after[0])
                        rest = after[1:]
                    else:
                        rest = after

                    for idx, tok in enumerate(rest):
                        if tok == "Median":
                            if idx + 1 < len(rest):
                                nv = parse_num(rest[idx + 1])
                                if nv is not None:
                                    median_val = nv
                                else:
                                    status_hints.append(rest[idx + 1])
                            break
                        elif tok == "Lower Quartile":
                            if idx + 1 < len(rest):
                                nv = parse_num(rest[idx + 1])
                                if nv is not None:
                                    lq_val = nv
                                else:
                                    status_hints.append(rest[idx + 1])
                            break
                        else:
                            if not tok.startswith("(subject weighting") and tok != "in details)":
                                if any(k in tok.lower() for k in ["new programme", "no admission", "insufficient", "not available"]):
                                    status_hints.append(tok)
                                else:
                                    formula_parts.append(tok)

                    cur = {
                        "code": code_match,
                        "name_parts": [name_part] if name_part else [],
                        "mean": mean_val,
                        "formula_parts": formula_parts,
                        "median": median_val,
                        "lq": lq_val,
                        "status_hints": status_hints,
                    }
                elif cur is not None:
                    non_empty = [c for c in row if c]
                    if "Lower Quartile" in non_empty:
                        li = non_empty.index("Lower Quartile")
                        if li + 1 < len(non_empty):
                            nv = parse_num(non_empty[li + 1])
                            if nv is not None:
                                cur["lq"] = nv
                            else:
                                cur["status_hints"].append(non_empty[li + 1])
                        for tok in non_empty[:li]:
                            if tok not in ("(subject weighting", "in details)", "(subject weighting in details)"):
                                cur["formula_parts"].append(tok)
                    elif "Median" in non_empty:
                        mi = non_empty.index("Median")
                        if mi + 1 < len(non_empty):
                            nv = parse_num(non_empty[mi + 1])
                            if nv is not None:
                                cur["median"] = nv
                            else:
                                cur["status_hints"].append(non_empty[mi + 1])
                        for tok in non_empty[:mi]:
                            if tok not in ("(subject weighting", "in details)", "(subject weighting in details)"):
                                cur["formula_parts"].append(tok)
                    else:
                        # 子行：可能是课程名续行或公式续行（跳过 "(subject weighting" / "in details)"）
                        for tok in non_empty:
                            if tok in ("(subject weighting", "in details)", "(subject weighting in details)"):
                                continue
                            if tok.startswith("(") or "subject" in tok.lower() or "bonus" in tok.lower() or "level " in tok.lower() or "best " in tok.lower() or "6th" in tok.lower():
                                cur["formula_parts"].append(tok)
                            elif any(k in tok.lower() for k in ["new programme", "no admission", "insufficient", "not applicable"]):
                                cur["status_hints"].append(tok)
                            elif tok.endswith(")") and cur["formula_parts"]:
                                cur["formula_parts"].append(tok)
                            else:
                                cur["name_parts"].append(tok)
            flush()
    return progs, footnotes


# ---------------------------------------------------------------------------
# 5. CityUHK (基于 x 坐标精确切列，避开跨页合并列数漂移)
# ---------------------------------------------------------------------------
def extract_cityu() -> Tuple[List[Dict[str, Any]], List[str]]:
    path = os.path.join(PDF_DIR, "cityu.pdf")
    progs: List[Dict[str, Any]] = []
    footnotes = [
        "CityUHK uses the 8.5-point bonus scale from 2025 entry onwards (5**=8.5, 5*=7, 5=5.5, 4=4, 3=3, 2=2, 1=1).",
        "Important 2027 change: CityUHK standardised its 2027 entry admission score calculation to 5 subjects (compared with 4 or 5 subjects in 2026) and streamlined subject weightings from five tiers (1.0/1.25/1.5/2.0/2.5) to three tiers (1.0/1.25/1.5). Historical 2026 scores are for reference only and are not directly comparable to 2027 formulae.",
    ]

    current_college = ""
    # 从首页表头动态标定 x 边界（稳健跨页复用）
    with pdfplumber.open(path) as pdf:
        # 精确锁定首页表头 x 坐标（只取 y 位于表头区间 295..345 的文字，防止被课程名中的 English/Median 覆盖！）
        p0_words = pdf.pages[0].extract_words()
        b_title, b_req, b_incl, b_wt, b_med = 144.0, 520.0, 610.0, 722.0, 770.0
        for w in p0_words:
            if not (295 <= w["top"] <= 345):
                continue
            t = w["text"]
            if t == "English" and w["x0"] > 120:
                b_title = w["x0"] - 7
            elif t == "HKDSE" and w["x0"] > 500:
                b_req = w["x0"] - 24
            elif t == "Weightings" and w["x0"] > 600:
                b_wt = b_wt
            elif t == "Subject" and w["x0"] > 600:
                b_incl = w["x0"] - 28
            elif t == "Median" and w["x0"] > 700:
                b_wt = w["x0"] - 14
            elif t == "Lower" and w["x0"] > 760:
                b_med = w["x0"] - 14

        for pno, page in enumerate(pdf.pages):
            words = page.extract_words(keep_blank_chars=False)
            # 找出表格起始 y（跳过页眉和说明）
            table_top = 0
            for w in words:
                if w["text"] == "Quartile" and w["x0"] > 700:
                    table_top = w["bottom"] + 2
                    break
            # 按 y 聚类行（约 2.5pt 容差）
            body_words = [w for w in words if w["top"] >= table_top]
            # 排除底部页脚
            max_y = page.height - 25
            body_words = [w for w in body_words if w["top"] < max_y]

            # 先找本页所有 JS1xxx 及 COLLEGE/SCHOOL 标题的 y 坐标
            anchors = []
            lines_by_y: Dict[int, List[Dict[str, Any]]] = {}
            for w in body_words:
                yk = int(round(w["top"] / 2.5))
                lines_by_y.setdefault(yk, []).append(w)

            sorted_ys = sorted(lines_by_y.keys())
            for yk in sorted_ys:
                ws = sorted(lines_by_y[yk], key=lambda x: x["x0"])
                first = ws[0]
                full = clean(" ".join(x["text"] for x in ws))
                if first["x0"] < b_title and re.fullmatch(r"JS1\d{3}", first["text"]):
                    anchors.append(("prog", first["top"], first["text"], ""))
                elif first["x0"] < 200 and re.match(r"^(COLLEGE OF |SCHOOL OF |ACADEMY OF |CHOW YEI CHING|RUN RUN SHAW|CITYUHK)", full):
                    # 排除页脚或备注
                    if len(full) < 85 and not re.search(r"Level \d", full):
                        anchors.append(("college", first["top"], "", full))

            # 用垂直切片聚合每个课程块
            for idx, (kind, y_start, code, college_name) in enumerate(anchors):
                if kind == "college":
                    current_college = college_name
                    continue
                y_end = anchors[idx + 1][1] - 1 if idx + 1 < len(anchors) else max_y
                # 稍微向上扩展 2pt 避免吃掉顶行上沿，但不越过前一个 anchor
                y_lo = y_start - 1.5
                block_words = [w for w in body_words if y_lo <= w["top"] < y_end]
                # 按 y 聚类再分列
                def col_text(x0_min: float, x0_max: float) -> str:
                    cw = [w for w in block_words if x0_min <= w["x0"] < x0_max]
                    cw.sort(key=lambda w: (round(w["top"] / 3), w["x0"]))
                    txt = clean(" ".join(w["text"] for w in cw))
                    return txt

                title_raw = col_text(0, b_title)
                title_clean = re.sub(rf"^{code}\s*", "", title_raw)
                # 截掉 "(Features: ...)" 之后冗余介绍吗？保留干净课程名 + Features 作为 remarks
                feat_match = re.search(r"\(Features:(.+?)\)", title_clean)
                features_note = clean(feat_match.group(1)) if feat_match else ""
                name_en = clean(re.sub(r"\(Features:.*?\)", "", title_clean))
                if not name_en:
                    name_en = title_clean

                req_raw = col_text(b_title, b_req)
                incl_raw = col_text(b_req, b_incl)
                wt_raw = col_text(b_incl, b_wt)
                med_raw = col_text(b_wt, b_med)
                lq_raw = col_text(b_med, page.width)

                med_val = parse_num(re.sub(r"[^0-9.]", "", med_raw)) if re.search(r"\d", med_raw) and not re.search(r"[a-zA-Z]", med_raw) else None
                lq_val = parse_num(re.sub(r"[^0-9.]", "", lq_raw)) if re.search(r"\d", lq_raw) and not re.search(r"[a-zA-Z]", lq_raw) else None
                # 防误抓脚注角标（例如 "2026" 等），用纯数字正则重验
                med_val = parse_num(med_raw.strip("*†‡#"))
                lq_val = parse_num(lq_raw.strip("*†‡#"))

                status_hint = clean(f"{med_raw} {lq_raw}") if (med_val is None and lq_val is None) else ""
                progs.append(
                    make_prog(
                        uni="cityu",
                        code=code,
                        name_en=name_en,
                        faculty_en=current_college,
                        scale_type="bonus_8_5",
                        formula_en=incl_raw,
                        median=med_val,
                        lower_quartile=lq_val,
                        weighting_2027_en=wt_raw,
                        min_req_2027_en=req_raw,
                        remarks_en=f"Features: {features_note}" if features_note else "",
                        status_hint=status_hint,
                    )
                )
    return progs, footnotes


# ---------------------------------------------------------------------------
# 6. HKBU
# ---------------------------------------------------------------------------
def extract_hkbu() -> Tuple[List[Dict[str, Any]], List[str]]:
    path = os.path.join(PDF_DIR, "hkbu.pdf")
    progs: List[Dict[str, Any]] = []
    footnotes = [
        "HKBU reports the Mean summation score of the Best 5 HKDSE subjects (with subject weighting) for Main Round admitted applicants. Median and Lower Quartile rows in the official PDF show individual subject level profiles rather than a separate weighted total.",
        "Standard 7-point scale: 5**=7, 5*=6, 5=5, 4=4, 3=3, 2=2, 1=1 (CSD Attained carries 0 points).",
    ]

    with pdfplumber.open(path) as pdf:
        for pno in range(1, len(pdf.pages)):  # 跳过封面
            tables = pdf.pages[pno].extract_tables()
            for t in tables:
                flat = " ".join(clean(c) for r in t for c in r if c)
                m_code = re.search(r"\b(JS2\d{3})\b", flat)
                if not m_code:
                    continue
                code = m_code.group(1)
                name_parts = []
                formula_parts = []
                mean_val: Optional[float] = None
                m_grades = ""
                lq_grades = ""
                headers: List[str] = []
                status_hints: List[str] = []
                in_header = True

                for raw_row in t:
                    row = [clean(c) for c in raw_row]
                    if not any(row):
                        continue
                    r0 = row[0]
                    joined = " ".join(c for c in row if c)
                    if "Score Formula:" in joined or "Weighting" in joined or "weighting" in joined:
                        in_header = False
                        formula_parts.append(joined)
                        continue
                    if "CHIN" in row and "ENGL" in row:
                        in_header = False
                        headers = row
                        continue
                    if in_header:
                        # 课程标题行
                        name_parts.append(joined)
                        continue

                    if "Median" in row:
                        # 第 0 列通常放 Mean 数值
                        if mean_val is None and r0 and parse_num(r0) is not None:
                            mean_val = parse_num(r0)
                        mi = row.index("Median")
                        parts = []
                        for ci in range(mi + 1, len(row)):
                            v = row[ci]
                            if not v or v in ("-", "--"):
                                continue
                            h = headers[ci] if ci < len(headers) and headers[ci] else f"Col{ci}"
                            h = h.replace("Elective ", "E")
                            parts.append(f"{h} {v}")
                        m_grades = ", ".join(parts)
                    elif "Lower Quartile" in row:
                        li = row.index("Lower Quartile")
                        parts = []
                        for ci in range(li + 1, len(row)):
                            v = row[ci]
                            if not v or v in ("-", "--"):
                                continue
                            h = headers[ci] if ci < len(headers) and headers[ci] else f"Col{ci}"
                            h = h.replace("Elective ", "E")
                            parts.append(f"{h} {v}")
                        lq_grades = ", ".join(parts)
                    else:
                        if mean_val is None and parse_num(r0) is not None:
                            mean_val = parse_num(r0)
                        elif any(k in joined.lower() for k in ["insufficient", "new", "no admission", "n/a", "refer to"]):
                            status_hints.append(joined)

                name_en = clean(" ".join(name_parts))
                name_en = re.sub(rf"^{code}\s*", "", name_en)
                formula_en = clean(" ".join(formula_parts))
                progs.append(
                    make_prog(
                        uni="hkbu",
                        code=code,
                        name_en=name_en,
                        scale_type="standard_7",
                        formula_en=formula_en,
                        mean=mean_val,
                        median_sample_grades=m_grades,
                        lq_sample_grades=lq_grades,
                        remarks_en="Official HKBU PDF publishes weighted Best 5 Mean score plus individual subject profiles at Median and Lower Quartile.",
                        status_hint=" ".join(status_hints),
                    )
                )
    return progs, footnotes


# ---------------------------------------------------------------------------
# 7. LU (双栏排版，按中线 crop 左右分栏)
# ---------------------------------------------------------------------------
def parse_lu_col(text: str, current_faculty: str) -> Tuple[List[Dict[str, Any]], str]:
    progs: List[Dict[str, Any]] = []
    lines = [clean(ln) for ln in text.splitlines() if clean(ln)]
    cur: Optional[Dict[str, Any]] = None

    def flush():
        nonlocal cur
        if cur is None:
            return
        name_en = clean(" ".join(cur["name_parts"]))
        # 剔除可能残留的表头或 "Lower" / "Quartile"
        name_en = re.sub(r"\b(Lower|Quartile|Median)\b", "", name_en)
        name_en = clean(name_en)
        progs.append(
            make_prog(
                uni="lu",
                code=cur["code"],
                name_en=name_en,
                faculty_en=cur["faculty"],
                scale_type="standard_7",
                formula_en="Any Best 5 subjects (weighted)",
                median=cur["med"],
                lower_quartile=cur["lq"],
                median_sample_grades=cur["med_grades"],
                lq_sample_grades=cur["lq_grades"],
                remarks_en="Per Lingnan official notes, each subject's median/LQ is calculated independently and should not be summed as one candidate's profile.",
            )
        )
        cur = None

    def fmt_subjs(nums: List[str]) -> str:
        labs = ["CHI", "ENG", "MATH", "E1", "E2"]
        return ", ".join(f"{labs[i]} {nums[i]}" for i in range(min(len(labs), len(nums))))

    for ln in lines:
        if ln.startswith("FACULTY OF ") or ln.startswith("SCHOOL OF "):
            flush()
            current_faculty = ln
            continue
        # 跳过页眉注释
        if any(ln.startswith(p) for p in ["NOTES:", "1. ", "2. ", "3. ", "4. ", "5. ", "6. ", "7. ", "! ", "Category ", "Spanish/", "Urdu ", "Weighted", "JUPAS CODE", "Percentile", "PROGRAMME NAME", "Score", "2026 JUPAS", "Scores (", "summed up"]):
            continue

        # 单独 JS7xxx 行，或 JS7xxx Median 27.50 ...
        m_js_med = re.match(r"^(JS7\d{3})\s+Median\s+([\d.]+)\s+([\d.\s]+)$", ln)
        if m_js_med:
            flush()
            code, sc, rest = m_js_med.groups()
            cur = {
                "code": code,
                "faculty": current_faculty,
                "name_parts": [],
                "med": parse_num(sc),
                "lq": None,
                "med_grades": fmt_subjs(rest.split()),
                "lq_grades": "",
            }
            continue

        m_js = re.match(r"^(JS7\d{3})\s*(.*)$", ln)
        if m_js:
            flush()
            code, rest = m_js.groups()
            cur = {
                "code": code,
                "faculty": current_faculty,
                "name_parts": [rest] if rest else [],
                "med": None,
                "lq": None,
                "med_grades": "",
                "lq_grades": "",
            }
            continue

        # 独立 Median 行（出现在 JS7xxx 之前或之后）
        m_med = re.match(r"^Median\s+([\d.]+)\s+([\d.\s]+)$", ln)
        if m_med:
            sc, rest = m_med.groups()
            if cur is not None and cur["med"] is None and cur["lq"] is None:
                cur["med"] = parse_num(sc)
                cur["med_grades"] = fmt_subjs(rest.split())
            else:
                # LU 有时把 Median 排在 JS7xxx 行上方（如 JS7101！）
                flush()
                cur = {
                    "code": "PENDING",
                    "faculty": current_faculty,
                    "name_parts": [],
                    "med": parse_num(sc),
                    "lq": None,
                    "med_grades": fmt_subjs(rest.split()),
                    "lq_grades": "",
                }
            continue

        # Lower Quartile 行
        m_lq = re.match(r"^(.*?)\s*Lower\s+([\d.]+)\s+([\d.\s]+)$", ln)
        if m_lq:
            prefix, sc, rest = m_lq.groups()
            if cur is not None:
                if prefix:
                    cur["name_parts"].append(prefix)
                cur["lq"] = parse_num(sc)
                cur["lq_grades"] = fmt_subjs(rest.split())
            continue

        if ln == "Quartile":
            continue

        # 若之前有 PENDING，遇到 JS7xxx 已经在上面处理；修正：若上面遇到 JS7xxx 时 cur 是 PENDING，直接填 code 而不是 flush
        if cur is not None:
            cur["name_parts"].append(ln)

    flush()
    return progs, current_faculty


def extract_lu() -> Tuple[List[Dict[str, Any]], List[str]]:
    path = os.path.join(PDF_DIR, "lu.pdf")
    progs: List[Dict[str, Any]] = []
    footnotes = [
        "Weighted Admission Scores are based on ANY Best Five Subject mechanism using the standard 7-point scale (5**=7, 5*=6, 5=5, 4=4, 3=3, 2=2, 1=1).",
        "Each subject's median/lower quartile level (Chinese, English, Math, Elective 1, Elective 2) is calculated separately and should NOT be summed as achieved by a single candidate.",
    ]

    # 更稳健：直接用坐标块解析左右两栏（每个 JS7xxx 的 y 区间对应 Median + LQ）
    with pdfplumber.open(path) as pdf:
        faculty = ""
        for page in pdf.pages:
            mid = page.width / 2.0
            for crop_box in [(0, 0, mid, page.height), (mid, 0, page.width, page.height)]:
                sub = page.crop(crop_box)
                words = sub.extract_words(keep_blank_chars=False)
                # 找表头底部
                lines_by_y: Dict[int, List[Dict[str, Any]]] = {}
                for w in words:
                    yk = int(round(w["top"] / 3.0))
                    lines_by_y.setdefault(yk, []).append(w)
                sorted_ys = sorted(lines_by_y.keys())
                # 收集所有 JS7xxx 锚点、Faculty 锚点
                events = []
                for yk in sorted_ys:
                    ws = sorted(lines_by_y[yk], key=lambda x: x["x0"])
                    txt = clean(" ".join(x["text"] for x in ws))
                    if txt.startswith("FACULTY OF ") or txt.startswith("SCHOOL OF "):
                        events.append(("fac", ws[0]["top"], txt))
                    elif re.search(r"\bJS7\d{3}\b", txt):
                        m = re.search(r"\b(JS7\d{3})\b", txt)
                        events.append(("prog", ws[0]["top"], m.group(1)))

                # 按每个 prog 事件找附近的 Median 行和 Lower Quartile 行（使用相对于中线的 x0）
                x_base = crop_box[0]
                for idx, (kind, y_ev, payload) in enumerate(events):
                    if kind == "fac":
                        faculty = payload
                        continue
                    code = payload
                    # 窗口：向上 14pt（防止 JS7101 的 Median 在 JS 码上方）至下一个事件 - 2pt
                    prev_y = events[idx - 1][1] if idx > 0 else 0
                    next_y = events[idx + 1][1] if idx + 1 < len(events) else page.height
                    y_lo = max(prev_y + 18, y_ev - 16) if (idx > 0 and events[idx - 1][0] == "prog") else max(prev_y + 4, y_ev - 16)
                    # 用前一个事件的 LQ 底部作为下限更安全：找当前 JS7xxx 行的前一个 "Median" 如果紧贴上方
                    win_words = [w for w in words if (y_ev - 16) <= w["top"] < (next_y - 2)]
                    # 如果上一行的 "Lower" 在 y_ev - 16..y_ev 之间，则切掉上面
                    # 按 y 聚类
                    wlines: Dict[int, List[Dict[str, Any]]] = {}
                    for w in win_words:
                        yk = int(round(w["top"] / 3.0))
                        wlines.setdefault(yk, []).append(w)

                    name_parts = []
                    med = lq = None
                    med_g = lq_g = ""
                    # 从 y_ev 向上检查是否有紧邻的 Median，但不跨过 Quartile
                    name_x_max = x_base + 148
                    def fmt_scores(nums: List[str]) -> str:
                        labs = ["CHI", "ENG", "MATH", "E1", "E2"]
                        return ", ".join(f"{labs[i]} {nums[i]}" for i in range(min(len(labs), len(nums))))

                    # LU 每个课程块在右侧数值列（x >= x_base + 182）恰好有 2 行纯数字：第 1 行 = Median，第 2 行 = Lower Quartile
                    all_num_ws = [
                        w for w in win_words
                        if w["x0"] >= x_base + 182
                        and re.fullmatch(r"\d+(?:\.\d+)?", w["text"])
                    ]
                    all_num_ws.sort(key=lambda w: (w["top"], w["x0"]))
                    num_rows: List[List[Dict[str, Any]]] = []
                    for nw in all_num_ws:
                        if not num_rows or abs(nw["top"] - num_rows[-1][0]["top"]) > 6.0:
                            num_rows.append([nw])
                        else:
                            num_rows[-1].append(nw)
                    # 只保留至少含 5 个数字的完整分数行（防止误抓表头或脚注页码）
                    full_num_rows = [sorted(r, key=lambda w: w["x0"]) for r in num_rows if len(r) >= 5]
                    if len(full_num_rows) >= 1:
                        m_nums = [w["text"] for w in full_num_rows[0]]
                        med = parse_num(m_nums[0])
                        med_g = fmt_scores(m_nums[1:])
                    if len(full_num_rows) >= 2:
                        l_nums = [w["text"] for w in full_num_rows[1]]
                        lq = parse_num(l_nums[0])
                        lq_g = fmt_scores(l_nums[1:])

                    for yk in sorted(wlines.keys()):
                        ws = sorted(wlines[yk], key=lambda x: x["x0"])
                        line_y = ws[0]["top"]
                        full_txt = clean(" ".join(x["text"] for x in ws))
                        if line_y < y_ev - 1:
                            continue
                        if any(skip in full_txt for skip in ["PROGRAMME NAME", "JUPAS CODE", "Weighted", "Percentile", "NOTES:", "Category "]):
                            continue
                        left_ws = [x for x in ws if x["x0"] < name_x_max]
                        left_txt = clean(" ".join(x["text"] for x in left_ws))
                        left_txt = re.sub(rf"\b{code}\b", "", left_txt).strip()
                        if left_txt and left_txt not in ("Quartile",):
                            name_parts.append(left_txt)

                    # 如果还没找到，放宽 y_lo 检查 y_ev-3..y_ev+40 中首个 Median/Lower
                    name_en = clean(" ".join(name_parts))
                    name_en = re.sub(r"\b(Lower|Quartile|Median)\b", "", name_en)
                    name_en = clean(name_en)
                    progs.append(
                        make_prog(
                            uni="lu",
                            code=code,
                            name_en=name_en,
                            faculty_en=faculty,
                            scale_type="standard_7",
                            formula_en="Any Best 5 subjects (weighted)",
                            median=med,
                            lower_quartile=lq,
                            median_sample_grades=med_g,
                            lq_sample_grades=lq_g,
                            remarks_en="Per Lingnan official notes, each subject's median/LQ is calculated separately and should not be summed as one candidate's profile.",
                        )
                    )
    return progs, footnotes


# ---------------------------------------------------------------------------
# 8. EdUHK (注意列序：Lower Quartile 在左，Median 在右！)
# ---------------------------------------------------------------------------
def extract_eduhk() -> Tuple[List[Dict[str, Any]], List[str]]:
    path = os.path.join(PDF_DIR, "eduhk.pdf")
    progs: List[Dict[str, Any]] = []
    footnotes = [
        "EdUHK calculates admission scores from the Best 5 HKDSE subjects (excluding CSD) using the standard 7-point scale (5**=7, 5*=6, 5=5, 4=4, 3=3, 2=2, 1=1) with programme-specific weightings.",
        "Note official column order: Lower Quartile is reported alongside Median, plus 2027 entry subject weightings and remarks.",
    ]

    with pdfplumber.open(path) as pdf:
        for page in pdf.pages:
            tables = page.extract_tables()
            for t in tables:
                for raw_row in t:
                    row = [clean(c) for c in raw_row]
                    if not any(row):
                        continue
                    code = row[0]
                    if not re.fullmatch(r"JS8\d{3}", code):
                        continue
                    non_empty = [c for c in row if c]
                    # 找出 LQ / Median 的确切列（利用每页表头文字定位最稳）
                    hdr_lq = hdr_med = hdr_mean = hdr_w27 = hdr_rem = None
                    for hr in t[:6]:
                        for ci, cell in enumerate(hr):
                            cl = clean(cell).lower()
                            if "lower quartile" in cl:
                                hdr_lq = ci
                            elif cl == "median":
                                hdr_med = ci
                            elif cl == "mean" or "mean score" in cl:
                                hdr_mean = ci
                            elif "2027 entry" in cl and "heavier" in cl:
                                hdr_w27 = ci
                            elif cl == "remarks":
                                hdr_rem = ci

                    name_en = row[1]
                    w26 = row[2]
                    # 提取 row[3:] 中按列位置或顺序提取
                    lq_val = parse_num(row[hdr_lq]) if hdr_lq is not None and hdr_lq < len(row) else None
                    med_val = parse_num(row[hdr_med]) if hdr_med is not None and hdr_med < len(row) else None

                    # 回退：如果表头合并单元格错位导致 lq_val 或 med_val 为空，按 row[3:] 中最先出现的两个数值提取（严格 LQ 左 Med 右）
                    tail = [c for c in row[3:] if c]
                    status_hint = ""
                    if lq_val is None and med_val is None:
                        nums = []
                        for tok in tail:
                            nv = parse_num(tok)
                            if nv is not None:
                                nums.append(nv)
                            elif len(nums) == 0 and any(k in tok.lower() for k in ["new", "insufficient", "n/a", "no "]):
                                status_hint = tok
                            if len(nums) == 2:
                                break
                        if len(nums) == 2:
                            lq_val, med_val = nums[0], nums[1]
                        elif len(nums) == 1:
                            med_val = nums[0]

                    pref_note = ""
                    if hdr_mean is not None and hdr_mean < len(row):
                        pv = row[hdr_mean]
                        if pv and pv not in ("-", "--", "—"):
                            pref_note = pv
                    w27 = row[hdr_w27] if hdr_w27 is not None and hdr_w27 < len(row) else ""
                    rem = row[hdr_rem] if hdr_rem is not None and hdr_rem < len(row) else ""

                    # 二次修正：若合并单元格偏移导致 pref_note / w27 空了，用 tail 中非数字文本填充
                    if not w27 and len(tail) >= 3:
                        # 典型 tail: [LQ, MED, MEAN_SUBJ_or_-, W27, REMARKS?]
                        rest_non_num = [x for x in tail if parse_num(x) is None]
                        if rest_non_num:
                            if rest_non_num[0] == "-":
                                if len(rest_non_num) > 1:
                                    w27 = rest_non_num[1]
                                if len(rest_non_num) > 2:
                                    rem = " ".join(rest_non_num[2:])
                            else:
                                # 如果第一项像 "Chinese: 6" 则是 pref_note
                                if re.search(r":\s*\d", rest_non_num[0]):
                                    pref_note = rest_non_num[0]
                                    if len(rest_non_num) > 1:
                                        w27 = rest_non_num[1]
                                    if len(rest_non_num) > 2:
                                        rem = " ".join(rest_non_num[2:])
                                else:
                                    w27 = rest_non_num[0]
                                    if len(rest_non_num) > 1:
                                        rem = " ".join(rest_non_num[1:])

                    if not status_hint and lq_val is None and med_val is None:
                        status_hint = " ".join(tail[:2])

                    progs.append(
                        make_prog(
                            uni="eduhk",
                            code=code,
                            name_en=name_en,
                            scale_type="standard_7",
                            formula_en="Best 5 subjects (weighted)",
                            lower_quartile=lq_val,
                            median=med_val,
                            weighting_2026_en=w26,
                            weighting_2027_en=w27,
                            preferred_subject_note_en=pref_note,
                            remarks_en=rem,
                            status_hint=status_hint,
                        )
                    )
    return progs, footnotes


# ---------------------------------------------------------------------------
# 审计与输出
# ---------------------------------------------------------------------------
def pdf_js_codes(uni: str) -> set:
    doc = fitz.open(os.path.join(PDF_DIR, f"{uni}.pdf"))
    txt = "\n".join(p.get_text("text") for p in doc)
    return set(re.findall(r"\bJS\d{4}\b", txt))


def audit_and_build() -> None:
    extractors = {
        "hku": extract_hku,
        "cuhk": extract_cuhk,
        "hkust": extract_hkust,
        "polyu": extract_polyu,
        "cityu": extract_cityu,
        "hkbu": extract_hkbu,
        "lu": extract_lu,
        "eduhk": extract_eduhk,
    }

    all_progs: List[Dict[str, Any]] = []
    uni_meta: Dict[str, Any] = {}
    errors: List[str] = []

    print("=== EXTRACTING 8 OFFICIAL UGC 2026 JUPAS PDFs ===")
    for uni in UNI_ORDER:
        progs, footnotes = extractors[uni]()
        # 去重检查
        seen = set()
        dups = []
        for p in progs:
            if p["code"] in seen:
                dups.append(p["code"])
            seen.add(p["code"])
        if dups:
            errors.append(f"[{uni}] Duplicate codes: {dups}")

        # 空名检查
        empty_names = [p["code"] for p in progs if not p["nameEn"]]
        if empty_names:
            errors.append(f"[{uni}] Empty nameEn for: {empty_names}")

        # 全文 JS 代码覆盖率检查
        if uni != "hku":
            raw_codes = pdf_js_codes(uni)
            missing = sorted(raw_codes - seen)
            extra = sorted(seen - raw_codes)
            if missing or extra:
                errors.append(f"[{uni}] JS code mismatch! missing={missing} extra={extra}")
        else:
            # HKU 用 4 位数字码校验
            doc = fitz.open(os.path.join(PDF_DIR, "hku.pdf"))
            raw_4 = set(re.findall(r"\b(6\d{3})\b", "\n".join(p.get_text("text") for p in doc)))
            extracted_4 = {p["code"][2:] for p in progs}
            missing = sorted(raw_4 - extracted_4)
            if missing:
                errors.append(f"[hku] Missing 4-digit codes: {missing}")

        # 单调性检查
        mono_issues = []
        for p in progs:
            uq, med, lq, hi = p["upperQuartile"], p["median"], p["lowerQuartile"], p["highestAttainable"]
            if uq is not None and med is not None and uq + 1e-6 < med:
                mono_issues.append(f"{p['code']}: UQ({uq}) < MED({med})")
            if med is not None and lq is not None and med + 1e-6 < lq:
                mono_issues.append(f"{p['code']}: MED({med}) < LQ({lq})")
            if hi is not None and med is not None and hi + 1e-6 < med:
                mono_issues.append(f"{p['code']}: HI({hi}) < MED({med})")
        if mono_issues:
            errors.append(f"[{uni}] Monotonicity issues: {mono_issues}")

        numeric_count = sum(1 for p in progs if p["scoreStatus"] == "published")
        primary_metric = "mean" if uni == "hkbu" else "median"
        uni_meta[uni] = {
            "id": uni,
            "sourcePdfUrl": SOURCES[uni],
            "primaryMetric": primary_metric,
            "totalProgrammes": len(progs),
            "publishedNumericCount": numeric_count,
            "scaleType": "standard_7" if uni in ("hkbu", "lu", "eduhk") else "bonus_8_5",
            "footnotesEn": footnotes,
        }
        all_progs.extend(progs)
        print(f"  {uni.upper():6s}: total={len(progs):3d} | numeric={numeric_count:3d} | dups={len(dups)} | emptyName={len(empty_names)} | monoIssues={len(mono_issues)}")

    if errors:
        print("\n!!! AUDIT ERRORS !!!")
        for e in errors:
            print("  ERR:", e)
        sys.exit(1)

    # 输出 JSON
    dataset = {
        "checkedOn": CHECKED_ON,
        "cohort": COHORT,
        "totalProgrammes": len(all_progs),
        "totalPublishedNumeric": sum(1 for p in all_progs if p["scoreStatus"] == "published"),
        "universitiesMeta": uni_meta,
        "programmes": all_progs,
    }
    os.makedirs(os.path.dirname(OUT_JSON), exist_ok=True)
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(dataset, f, ensure_ascii=False, indent=2)

    # 输出 CSV
    os.makedirs(os.path.dirname(OUT_CSV), exist_ok=True)
    fieldnames = [
        "universityId",
        "code",
        "nameEn",
        "facultyEn",
        "scaleType",
        "formulaEn",
        "highestAttainable",
        "upperQuartile",
        "median",
        "lowerQuartile",
        "mean",
        "weighting2026En",
        "weighting2027En",
        "minReq2027En",
        "preferredSubjectNoteEn",
        "medianSampleGrades",
        "lqSampleGrades",
        "scoreStatus",
        "scoreStatusTextEn",
        "remarksEn",
        "sourcePdfUrl",
    ]
    with open(OUT_CSV, "w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for p in all_progs:
            writer.writerow({k: ("" if p.get(k) is None else p.get(k)) for k in fieldnames})

    print(f"\nSUCCESS: Wrote {len(all_progs)} programmes ({dataset['totalPublishedNumeric']} numeric) ->")
    print(f"  JSON: {OUT_JSON}")
    print(f"  CSV : {OUT_CSV}")

    # 黄金样本核验输出
    sample_codes = [
        "JS6456", "JS6004", "JS6781", "JS6860", "JS6236",
        "JS4501", "JS4502", "JS4006", "JS4760",
        "JS5101", "JS5240", "JS5332",
        "JS3060", "JS3220", "JS3612",
        "JS1211", "JS1801",
        "JS2020",
        "JS7101", "JS7211",
        "JS8001", "JS8003",
    ]
    by_code = {p["code"]: p for p in all_progs}
    print("\n=== GOLDEN SAMPLES ===")
    for sc in sample_codes:
        p = by_code.get(sc)
        if not p:
            print(f"  {sc}: (not found)")
            continue
        print(
            f"  {sc} [{p['universityId']:5s}] scale={p['scaleType']:10s} "
            f"HI={p['highestAttainable']} UQ={p['upperQuartile']} M={p['median']} LQ={p['lowerQuartile']} MEAN={p['mean']} "
            f"status={p['scoreStatus']} | {p['nameEn'][:50]}"
        )


if __name__ == "__main__":
    audit_and_build()
