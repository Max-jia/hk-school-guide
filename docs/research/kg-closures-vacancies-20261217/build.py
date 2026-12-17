#!/usr/bin/env python3
"""
Download, verify, and compile official EDB & LegCo kindergarten closure,
enrolment, accommodation, and K1-K3 vacancy data into:
  - src/content/kg-closures-vacancies.json
  - docs/research/kg-closures-vacancies-20261217/README.md
"""
from __future__ import annotations

import csv
import hashlib
import io
import json
import os
import re
import subprocess
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
OUT_DIR = Path(__file__).resolve().parent
SRC_CACHE = Path("/tmp/kg_closures_vacancies_sources")
SRC_CACHE.mkdir(parents=True, exist_ok=True)

SOURCES = {
    "enrol_2025": {
        "title": "教育局《2025/26 學年學生人數統計（幼稚園、小學及中學）》",
        "url": "https://www.edb.gov.hk/attachment/en/about-edb/publications-stat/figures/Enrol_2025.pdf",
        "filename": "Enrol_2025.pdf",
    },
    "lcq20_annex1": {
        "title": "2024年12月11日立法會二十題（空置幼稚園校舍的規劃）書面答覆附件一",
        "url": "https://gia.info.gov.hk/general/202412/11/P2024121100184_480516_1_1733898039242.pdf",
        "pageUrl": "https://www.info.gov.hk/gia/general/202412/11/P2024121100184.htm",
        "filename": "lcq20_20241211_annex1.pdf",
    },
    "edb089_fc_2026": {
        "title": "立法會財務委員會審核2026-27年度開支預算管制人員答覆（EDB089，第310–311頁）",
        "url": "https://www.legco.gov.hk/yr2026/chinese/fc/fc/w_q/edb-c.pdf",
        "filename": "legco_2026_27_fc_edb.pdf",
    },
    "vacancy_2024_25": {
        "title": "教育局 2024/25 學年幼稚園幼兒班至高班（K1-K3）學位空缺資料（截至2024年11月5日）",
        "url": "https://www.edb.gov.hk/attachment/tc/edu-system/preprimary-kindergarten/kindergarten-k1-admission-arrangements/K1-K3_vacancy_information_tc_202425.csv",
        "filename": "K1-K3_vacancy_202425_tc.csv",
    },
    "vacancy_2025_26": {
        "title": "教育局 2025/26 學年幼稚園幼兒班至高班（K1-K3）學位空缺資料（截至2025年11月4日）",
        "url": "https://www.edb.gov.hk/attachment/tc/edu-system/preprimary-kindergarten/kindergarten-k1-admission-arrangements/K1-K3_vacancy_information_tc_202526.csv",
        "filename": "K1-K3_vacancy_202526_tc.csv",
    },
    "vacancy_2026_27": {
        "title": "教育局 2026/27 學年幼稚園幼兒班至高班（K1-K3）學位空缺資料（截至2026年11月3日）",
        "url": "https://www.edb.gov.hk/attachment/tc/edu-system/preprimary-kindergarten/kindergarten-k1-admission-arrangements/K1-K3_vacancy_information_tc_202627.csv",
        "filename": "K1-K3_vacancy_202627_tc.csv",
    },
    "kgp_2026_press": {
        "title": "2026/27學年幼稚園及幼稚園暨幼兒中心概覽網上版新聞公報（2026年10月15日）",
        "url": "https://www.info.gov.hk/gia/general/202610/15/P2026101500254p.htm",
        "filename": "kgp_2026_press.htm",
    },
}


def download_all() -> dict[str, dict]:
    hashes = {}
    for key, meta in SOURCES.items():
        dest = SRC_CACHE / meta["filename"]
        if not dest.exists() or dest.stat().st_size == 0:
            req = urllib.request.Request(meta["url"], headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=60) as resp:
                data = resp.read()
            dest.write_bytes(data)
        raw = dest.read_bytes()
        hashes[key] = {
            "path": dest,
            "sha256": hashlib.sha256(raw).hexdigest(),
            "bytes": len(raw),
        }
    return hashes


def pdftotext(pdf_path: Path, page_from: int | None = None, page_to: int | None = None) -> str:
    cmd = ["pdftotext", "-layout"]
    if page_from is not None:
        cmd += ["-f", str(page_from), "-l", str(page_to or page_from)]
    cmd += [str(pdf_path), "-"]
    return subprocess.check_output(cmd, text=True, stderr=subprocess.DEVNULL)


def parse_spaced_ints(text: str) -> list[int]:
    # Split by 2+ spaces first if single spaces are used for thousands, or match 3-digit groups
    # Wait: in Table 2.1(A) "214 348 215 483", numbers are separated by a single space too!
    # Every 6-digit number is XXX XXX, 5-digit is XX XXX, 4-digit is X XXX, 1-3 digit is XXX.
    # Let's parse by splitting on whitespace when we know how many columns, or match tokens of 2+ spaces first.
    # Actually: in Table 2.1(A) all values are >= 10,000 (except 0 or small), wait: in Table 2.6 values can be 4-5 digits separated by 2+ spaces, EXCEPT line 11 where 6-digit numbers have 1 space between them!
    parts = re.split(r"\s{2,}", text.strip())
    out = []
    for p in parts:
        p = p.strip()
        if not p:
            continue
        if p == "-":
            out.append(0)
        elif re.fullmatch(r"\d{1,3}(?: \d{3})?", p):
            out.append(int(p.replace(" ", "")))
        else:
            for m in re.findall(r"\d{1,3} \d{3}|\d+", p):
                out.append(int(m.replace(" ", "")))
    return out


def parse_enrol_2025(pdf_path: Path) -> tuple[list[dict], dict[str, dict]]:
    years = list(range(2015, 2026))
    # Table 1.1 on PDF page 23
    t11 = pdftotext(pdf_path, 23, 23)
    def row_nums(txt: str, anchor: str) -> list[int]:
        for line in txt.splitlines():
            if anchor in line:
                idx = line.index(anchor) + len(anchor)
                nums = parse_spaced_ints(line[idx:])
                if len(nums) == len(years):
                    return nums
        raise RuntimeError(f"Could not find 11-year row for {anchor}")

    # Restrict search to Kindergarten section before Primary
    kg_block = t11.split("小學")[0]
    kg_local = row_nums(kg_block, "Local")
    kg_nonlocal = row_nums(kg_block, "Non-local")
    kg_all = row_nums(kg_block, "All")
    assert [a + b for a, b in zip(kg_local, kg_nonlocal)] == kg_all
    assert kg_all[0] == 1000 and kg_all[4] == 1049 and kg_all[9] == 980 and kg_all[10] == 958

    # Table 2.1(A) on PDF page 33
    t21 = pdftotext(pdf_path, 33, 33)
    all_sec = t21.split("所有級別")[1].split("幼兒班")[0]
    k1_sec = t21.split("幼兒班")[1].split("低班")[0]
    k2_sec = t21.split("低班")[1].split("高班")[0]
    k3_sec = t21.split("高班")[1]

    all_acc = row_nums(all_sec, "Accommodation")
    all_enr = row_nums(all_sec, "Enrolment")
    k1_acc = row_nums(k1_sec, "Accommodation")
    k1_enr = row_nums(k1_sec, "Enrolment")
    k2_acc = row_nums(k2_sec, "Accommodation")
    k2_enr = row_nums(k2_sec, "Enrolment")
    k3_acc = row_nums(k3_sec, "Accommodation")
    k3_enr = row_nums(k3_sec, "Enrolment")

    assert [a + b + c for a, b, c in zip(k1_acc, k2_acc, k3_acc)] == all_acc
    assert [a + b + c for a, b, c in zip(k1_enr, k2_enr, k3_enr)] == all_enr
    assert all_acc[0] == 214348 and all_enr[0] == 185398
    assert all_acc[-1] == 152934 and all_enr[-1] == 113204
    assert k1_enr[0] == 65323 and k1_enr[-1] == 34454

    yearly = []
    for i, y in enumerate(years):
        unused = all_acc[i] - all_enr[i]
        yearly.append({
            "year": y,
            "schoolsTotal": kg_all[i],
            "schoolsLocal": kg_local[i],
            "schoolsNonLocal": kg_nonlocal[i],
            "accommodation": all_acc[i],
            "enrolment": all_enr[i],
            "unused": unused,
            "unusedPct": round(100 * unused / all_acc[i], 1),
            "k1Accommodation": k1_acc[i],
            "k1Enrolment": k1_enr[i],
            "k2Enrolment": k2_enr[i],
            "k3Enrolment": k3_enr[i],
        })

    # Table 2.6 on PDF page 42
    t26 = pdftotext(pdf_path, 42, 42)
    dist_en_map = {
        "Central & Western": "中西區",
        "Wan Chai": "灣仔區",
        "Eastern": "東區",
        "Southern": "南區",
        "Sham Shui Po": "深水埗區",
        "Yau Tsim Mong": "油尖旺區",
        "Kowloon City": "九龍城區",
        "Wong Tai Sin": "黃大仙區",
        "Kwun Tong": "觀塘區",
        "Tsuen Wan": "荃灣區",
        "Tuen Mun": "屯門區",
        "Yuen Long": "元朗區",
        "North": "北區",
        "Tai Po": "大埔區",
        "Sha Tin": "沙田區",
        "Sai Kung": "西貢區",
        "Islands": "離島區",
        "Kwai Tsing": "葵青區",
    }
    by_district = {}
    for line in t26.splitlines():
        for en_name, zh_name in dist_en_map.items():
            if en_name in line:
                idx = line.index(en_name) + len(en_name)
                nums = parse_spaced_ints(line[idx:])
                assert len(nums) == 6, f"Unexpected cols for {en_name}: {nums}"
                tot_acc, tot_enr, loc_acc, loc_enr, nl_acc, nl_enr = nums
                assert loc_acc + nl_acc == tot_acc
                assert loc_enr + nl_enr == tot_enr
                by_district[zh_name] = {
                    "accommodation": tot_acc,
                    "enrolment": tot_enr,
                    "unused": tot_acc - tot_enr,
                    "unusedPct": round(100 * (tot_acc - tot_enr) / tot_acc, 1),
                    "localAccommodation": loc_acc,
                    "localEnrolment": loc_enr,
                    "nonLocalAccommodation": nl_acc,
                    "nonLocalEnrolment": nl_enr,
                }
    assert len(by_district) == 18
    assert sum(v["accommodation"] for v in by_district.values()) == 152934
    assert sum(v["enrolment"] for v in by_district.values()) == 113204
    assert sum(v["localAccommodation"] for v in by_district.values()) == 136762
    assert sum(v["localEnrolment"] for v in by_district.values()) == 102668
    assert sum(v["nonLocalAccommodation"] for v in by_district.values()) == 16172
    assert sum(v["nonLocalEnrolment"] for v in by_district.values()) == 10536
    return yearly, by_district


LCQ_DIST_MAP = {
    "中西區": "中西區",
    "灣仔": "灣仔區",
    "東區": "東區",
    "南區": "南區",
    "深水埗": "深水埗區",
    "油尖旺": "油尖旺區",
    "九龍城": "九龍城區",
    "黃大仙": "黃大仙區",
    "觀塘": "觀塘區",
    "荃灣": "荃灣區",
    "屯門": "屯門區",
    "元朗": "元朗區",
    "北區": "北區",
    "大埔": "大埔區",
    "沙田": "沙田區",
    "西貢": "西貢區",
    "離島": "離島區",
    "葵青": "葵青區",
}


def parse_lcq20_closures(pdf_path: Path) -> dict[str, list[int]]:
    txt = pdftotext(pdf_path)
    out = {}
    for line in txt.splitlines():
        s = line.strip()
        for short_zh, full_zh in LCQ_DIST_MAP.items():
            if s.startswith(short_zh):
                nums = [int(x) for x in re.findall(r"\d+", s[len(short_zh):])]
                assert len(nums) == 5, f"LCQ20 row err {s}: {nums}"
                # Keep 2020/21..2023/24 (first 4 complete years; 5th col was partial Oct 2024)
                out[full_zh] = nums[:4]
                break
    assert len(out) == 18
    totals = [sum(out[d][i] for d in out) for i in range(4)]
    assert totals == [15, 21, 24, 21], f"Unexpected LCQ20 totals: {totals}"
    return out


def parse_edb089_closures(pdf_path: Path) -> dict[str, int]:
    # Locate the page containing "2024/25學 年 按 區 議 會 分 區 劃 分 停 辦 的 幼 稚 園 數 目"
    full_txt = subprocess.check_output(["pdftotext", str(pdf_path), "-"], text=True, stderr=subprocess.DEVNULL)
    marker = "2024/25學 年 按 區 議 會 分 區 劃 分 停 辦 的 幼 稚 園 數 目"
    pos = full_txt.find(marker)
    assert pos != -1, "EDB089 table not found"
    snip = full_txt[pos:pos + 1200]
    # In non-layout pdftotext, labels appear in order followed by 19 numbers (18 districts + total)
    lines = [l.strip() for l in snip.splitlines() if l.strip()]
    dist_order = []
    nums = []
    for l in lines:
        if l in LCQ_DIST_MAP:
            dist_order.append(LCQ_DIST_MAP[l])
        elif l == "所有分區":
            dist_order.append("TOTAL")
        elif re.fullmatch(r"\d+", l) and len(dist_order) >= 19 and len(nums) < 19:
            nums.append(int(l))
    assert len(dist_order) == 19 and len(nums) == 19, f"EDB089 parse err: {dist_order}, {nums}"
    assert dist_order[-1] == "TOTAL" and nums[-1] == 29
    out = dict(zip(dist_order[:18], nums[:18]))
    assert sum(out.values()) == 29
    return out


CSV_DIST_MAP = {
    "CENTRAL AND WESTERN": "中西區",
    "WAN CHAI": "灣仔區",
    "EASTERN": "東區",
    "SOUTHERN": "南區",
    "SHAM SHUI PO": "深水埗區",
    "YAU TSIM AND MONG KOK": "油尖旺區",
    "YAU TSIM MONG": "油尖旺區",
    "KOWLOON CITY": "九龍城區",
    "WONG TAI SIN": "黃大仙區",
    "KWUN TONG": "觀塘區",
    "TSUEN WAN": "荃灣區",
    "TUEN MUN": "屯門區",
    "YUEN LONG": "元朗區",
    "NORTH": "北區",
    "TAI PO": "大埔區",
    "SHA TIN": "沙田區",
    "SAI KUNG": "西貢區",
    "ISLANDS": "離島區",
    "KWAI CHUNG AND TSING YI": "葵青區",
    "KWAI TSING": "葵青區",
}


def parse_vacancy_csv(csv_path: Path) -> tuple[list[dict], dict]:
    raw = csv_path.read_text(encoding="utf-8-sig")
    rows = list(csv.DictReader(io.StringIO(raw)))
    parsed = []
    for r in rows:
        dist_en = r["District"].strip()
        assert dist_en in CSV_DIST_MAP, f"Unknown district: {dist_en}"
        k1 = r["K1 Vacancy Status"].strip()
        k2 = r["K2 Vacancy Status"].strip()
        k3 = r["K3 Vacancy Status"].strip()
        assert all(v in ("Y", "N", "P", "NA") for v in (k1, k2, k3)), f"Bad status: {r}"
        parsed.append({
            "districtZh": CSV_DIST_MAP[dist_en],
            "scrn": r["SCRN"].strip(),
            "nameEn": re.sub(r"\s+", " ", r["School English Name"].strip()),
            "nameTc": r["School Chinese Name"].strip(),
            "k1": k1,
            "k2": k2,
            "k3": k3,
            "asAt": r["As At Date"].strip(),
        })
    dates = sorted({x["asAt"] for x in parsed})
    assert len(dates) == 1
    summary = {
        "totalSchools": len(parsed),
        "asAt": dates[0],
        "k1Y": sum(1 for x in parsed if x["k1"] == "Y"),
        "k1P": sum(1 for x in parsed if x["k1"] == "P"),
        "k1N": sum(1 for x in parsed if x["k1"] == "N"),
        "k2Y": sum(1 for x in parsed if x["k2"] == "Y"),
        "k3Y": sum(1 for x in parsed if x["k3"] == "Y"),
        "anyY": sum(1 for x in parsed if "Y" in (x["k1"], x["k2"], x["k3"])),
    }
    summary["k1YPct"] = round(100 * summary["k1Y"] / summary["totalSchools"], 1)
    summary["anyYPct"] = round(100 * summary["anyY"] / summary["totalSchools"], 1)
    return parsed, summary


def norm_name(s: str) -> str:
    s = re.sub(r"[（()）\s\-·．.．\'’\"“”&＆,，]", "", s).upper()
    s = s.replace("KINDERGARTEN", "KG").replace("NURSERYSCHOOL", "NS").replace("CHILDCARECENTRE", "CCC")
    return s


def match_profile_slug(rows_2627: list[dict], districts_meta: list[dict]) -> tuple[list[dict], int]:
    directory = json.loads((ROOT / "src/content/all-registered-school-directory.json").read_text())
    kg_dir = [x for x in directory if x.get("stage") == "kindergarten"]
    by_num: dict[str, list[dict]] = {}
    for item in kg_dir:
        num = str(item.get("schoolNumber", "")).strip()
        if num:
            by_num.setdefault(num, []).append(item)

    dist_slug_by_zh = {d["zh"]: d["slug"] for d in districts_meta}
    matched = 0
    out_schools = []
    for r in rows_2627:
        base_num = r["scrn"].split("-")[0]
        cands = by_num.get(base_num, [])
        slug = None
        if len(cands) == 1:
            slug = cands[0]["slug"]
        elif len(cands) > 1:
            tc_target = norm_name(r["nameTc"])
            en_target = norm_name(r["nameEn"])
            exact = [
                c for c in cands
                if norm_name(c.get("name", "")) == tc_target
                or norm_name(c.get("nameEn", "")) == en_target
            ]
            if len(exact) == 1:
                slug = exact[0]["slug"]
            else:
                same_dist = [c for c in cands if c.get("district") == r["districtZh"]]
                if len(same_dist) == 1:
                    slug = same_dist[0]["slug"]
        if slug:
            matched += 1
        # Normalize date DD/MM/YYYY -> YYYY-MM-DD
        d_parts = r["asAt"].split("/")
        as_at_iso = f"{d_parts[2]}-{int(d_parts[1]):02d}-{int(d_parts[0]):02d}"
        out_schools.append({
            "scrn": r["scrn"],
            "districtSlug": dist_slug_by_zh[r["districtZh"]],
            "districtZh": r["districtZh"],
            "nameTc": r["nameTc"],
            "nameEn": r["nameEn"],
            "k1": r["k1"],
            "k2": r["k2"],
            "k3": r["k3"],
            "asAt": as_at_iso,
            "profileSlug": slug,
        })
    return out_schools, matched


def main() -> None:
    hashes = download_all()

    # Check kgp_2026_press mentions ~930
    press_html = hashes["kgp_2026_press"]["path"].read_text(encoding="utf-8", errors="replace")
    assert "930" in press_html, "Expected ~930 count in Oct 2026 KGP press release"

    yearly, dist_enrol_2025 = parse_enrol_2025(hashes["enrol_2025"]["path"])
    lcq20 = parse_lcq20_closures(hashes["lcq20_annex1"]["path"])
    edb089 = parse_edb089_closures(hashes["edb089_fc_2026"]["path"])

    vac_2425, sum_2425 = parse_vacancy_csv(hashes["vacancy_2024_25"]["path"])
    vac_2526, sum_2526 = parse_vacancy_csv(hashes["vacancy_2025_26"]["path"])
    vac_2627, sum_2627 = parse_vacancy_csv(hashes["vacancy_2026_27"]["path"])

    assert sum_2425["totalSchools"] == 736 and sum_2425["k1Y"] == 548
    assert sum_2526["totalSchools"] == 725 and sum_2526["k1Y"] == 567
    assert sum_2627["totalSchools"] == 708 and sum_2627["k1Y"] == 550
    assert sum_2627["k1P"] == 76 and sum_2627["k1N"] == 82
    assert sum_2627["k2Y"] == 543 and sum_2627["k3Y"] == 548 and sum_2627["anyY"] == 580

    districts_meta = json.loads((ROOT / "src/content/districts.json").read_text())

    def dist_vac_stats(rows: list[dict], zh: str) -> dict:
        sub = [x for x in rows if x["districtZh"] == zh]
        tot = len(sub)
        k1y = sum(1 for x in sub if x["k1"] == "Y")
        k1p = sum(1 for x in sub if x["k1"] == "P")
        k1n = sum(1 for x in sub if x["k1"] == "N")
        k2y = sum(1 for x in sub if x["k2"] == "Y")
        k3y = sum(1 for x in sub if x["k3"] == "Y")
        any_y = sum(1 for x in sub if "Y" in (x["k1"], x["k2"], x["k3"]))
        return {
            "total": tot,
            "k1Y": k1y,
            "k1P": k1p,
            "k1N": k1n,
            "k1YPct": round(100 * k1y / tot, 1),
            "k2Y": k2y,
            "k3Y": k3y,
            "anyY": any_y,
            "anyYPct": round(100 * any_y / tot, 1),
        }

    districts_out = []
    for d in districts_meta:
        zh = d["zh"]
        c_4 = lcq20[zh]
        c_2425 = edb089[zh]
        c_5yr = sum(c_4) + c_2425
        enrol = dist_enrol_2025[zh]
        v24 = dist_vac_stats(vac_2425, zh)
        v25 = dist_vac_stats(vac_2526, zh)
        v26 = dist_vac_stats(vac_2627, zh)
        districts_out.append({
            "slug": d["slug"],
            "zh": zh,
            "en": d["en"],
            "closures": {
                "2020_21": c_4[0],
                "2021_22": c_4[1],
                "2022_23": c_4[2],
                "2023_24": c_4[3],
                "2024_25": c_2425,
                "fiveYearTotal": c_5yr,
            },
            "enrolment2025": enrol,
            "vacancy2024_25": v24,
            "vacancy2025_26": v25,
            "vacancy2026_27": v26,
        })

    assert sum(d["closures"]["fiveYearTotal"] for d in districts_out) == 15 + 21 + 24 + 21 + 29 == 110

    schools_out, matched_slugs = match_profile_slug(vac_2627, districts_meta)

    payload = {
        "meta": {
            "checkedOn": "2026-12-17",
            "sources": {
                k: {
                    "title": SOURCES[k]["title"],
                    "url": SOURCES[k]["url"],
                    **({"pageUrl": SOURCES[k]["pageUrl"]} if "pageUrl" in SOURCES[k] else {}),
                    "sha256": hashes[k]["sha256"],
                    "bytes": hashes[k]["bytes"],
                }
                for k in SOURCES
            },
            "notes": [
                "2015年至2025年日校數目、核准學額及學生人數取自教育局《2025/26 學年學生人數統計》（每年9月中，2020年為10月中）。學額數字不涵蓋空置課室及空置的幼兒中心部分。",
                "2020/21至2023/24學年停辦幼稚園數目取自2024年12月11日立法會二十題書面答覆附件一（包括合併後停辦）；2024/25學年（反映2025年12月情況，包括搬遷而停辦，同年度另有7所新註冊）取自立法會財務委員會審核2026-27年度開支預算EDB089答覆。兩份文件時間點及合併/搬遷附註略有不同，表內分列並附五學年合計110所。",
                "2024/25至2026/27學年逐校K1-K3空缺資料僅涵蓋參加當屆「幼稚園幼兒班（K1）收生安排」並透過教育局公布空缺的非牟利幼稚園，不代表全港所有幼稚園。2026/27年度名單共708所，反映2026年11月3日情況。",
            ],
        },
        "yearly": yearly,
        "vacancySnapshots": {
            "2024_25": sum_2425,
            "2025_26": sum_2526,
            "2026_27": sum_2627,
        },
        "districts": districts_out,
        "schools": schools_out,
    }

    out_json = ROOT / "src/content/kg-closures-vacancies.json"
    out_json.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Write research README
    top_closure = sorted(districts_out, key=lambda x: (-x["closures"]["fiveYearTotal"], x["zh"]))
    top_vac = sorted(districts_out, key=lambda x: (-x["vacancy2026_27"]["k1YPct"], x["zh"]))
    readme_lines = [
        "# 香港幼稚園停辦與 18 區學位空缺研究記錄",
        "",
        "2026 年 12 月 17 日下載並逐表復算香港教育局及立法會官方原件，香港時間。以下記錄本機資料核對結果。",
        "",
        "## 官方原件與指紋",
        "",
    ]
    for k, meta in payload["meta"]["sources"].items():
        readme_lines.append(f"- **{meta['title']}**：[{meta['url']}]({meta['url']}) · SHA256 `{meta['sha256']}`（{meta['bytes']:,} bytes）")
    readme_lines += [
        "",
        "## 全港核心復算結果",
        "",
        "- **幼稚園日校數目（表 1.1）**：2015 年 1,000 所（本地 872、非本地 128）→ 2019 年峰值 1,049 所（本地 894、非本地 155）→ 2024 年 980 所（850 + 130）→ 2025 年 958 所（831 + 127），2019 至 2025 年淨減 **91 所**（-8.7%）。另 2026 年 10 月 15 日政府新聞公報指 2026/27 學年網上《幼稚園概覽》涵蓋約 930 所幼稚園（與每年 9 月中《學生人數統計》屬不同發布口徑）。",
        "- **核准學額與在讀人數（表 2.1(A)）**：2015 年學額 214,348 個、在讀 185,398 人（未用 28,950 個，13.5%）→ 2025 年學額 152,934 個、在讀 113,204 人（未用 **39,730 個，26.0%**）。註：原表註明學額數字不涵蓋空置課室及空置的幼兒中心部分。K1 在讀人數由 2015 年 65,323 人降至 2025 年 34,454 人。",
        "- **五學年停辦分佈（LCQ20 附件一 + EDB089）**：2020/21 年 15 所、2021/22 年 21 所、2022/23 年 24 所、2023/24 年 21 所（以上四學年取自 LCQ20 附件一，含合併後停辦）、2024/25 年 29 所（取自 EDB089，反映 2025 年 12 月情況，含搬遷而停辦；同年度另有 7 所新註冊，淨減 22 所）。五學年合計 **110 所**。",
        f"- **K1–K3 公布空缺（三屆 11 月初 CSV）**：2024/25（截至 2024-11-05）736 所中 K1 有空缺 {sum_2425['k1Y']} 所（{sum_2425['k1YPct']}%）；2025/26（截至 2025-11-04）725 所中 K1 有空缺 {sum_2526['k1Y']} 所（{sum_2526['k1YPct']}%）；2026/27（截至 2026-11-03）708 所中 K1 有空缺 **{sum_2627['k1Y']} 所（{sum_2627['k1YPct']}%）**、正處理候補 {sum_2627['k1P']} 所、額滿 {sum_2627['k1N']} 所，至少一個年級（K1–K3）有空缺 {sum_2627['anyY']} 所（{sum_2627['anyYPct']}%）。",
        f"- **站內學校名錄匹配**：708 所中有 **{matched_slugs} 所**精確匹配至站內 `/schools/kindergarten/<slug>` 檔案。",
        "",
        "## 18 區對照（按 2026/27 K1 空缺比例高至低）",
        "",
        "| 地區 | 5年停辦 | 2025學額 | 2025人數 | 學額未用率 | 2026/27公布校 | K1有空缺 | K1空缺比例 |",
        "|---|---:|---:|---:|---:|---:|---:|---:|",
    ]
    for d in top_vac:
        v = d["vacancy2026_27"]
        e = d["enrolment2025"]
        readme_lines.append(
            f"| {d['zh']} | {d['closures']['fiveYearTotal']} | {e['accommodation']:,} | {e['enrolment']:,} | {e['unusedPct']}% | {v['total']} | {v['k1Y']} | {v['k1YPct']}% |"
        )
    readme_lines += [
        "",
        f"停辦最多首三區：{top_closure[0]['zh']}（{top_closure[0]['closures']['fiveYearTotal']} 所）、{top_closure[1]['zh']}（{top_closure[1]['closures']['fiveYearTotal']} 所）、{top_closure[2]['zh']}（{top_closure[2]['closures']['fiveYearTotal']} 所）。",
        "",
    ]
    (OUT_DIR / "README.md").write_text("\n".join(readme_lines), encoding="utf-8")

    print(f"OK! Wrote {out_json} and {OUT_DIR / 'README.md'}")
    print(f"Matched profile slugs: {matched_slugs} / {len(schools_out)}")
    print("2026/27 summary:", sum_2627)


if __name__ == "__main__":
    main()
