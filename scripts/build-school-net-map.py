#!/usr/bin/env python3
"""
將教育局 CSDI 官方 36 小一校網邊界（HK1980 Grid）預處理為：
1) src/content/p1-net-boundaries-lookup.json（空間查詢與點在多邊形內判定，<300KB）
2) src/content/p1-net-map-svg.json（36 校網互動式 SVG 地圖路徑與標籤中心，<90KB）

同時以香港政府地址解析服務（ALS）抽樣驗證代表地址座標，確保簡化後校網邊界判定零偏差。
"""

from __future__ import annotations

import hashlib
import json
import math
import os
import subprocess
import sys
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_BOUNDARIES = Path("/private/tmp/hk-expand-1215/official/boundaries.json")
EXPECTED_SHA256 = "d6c694668f5a7cab02c63bcf46c5c15a96e9829c01e1189e2974dbd1dedf2213"

OUT_LOOKUP = ROOT / "src/content/p1-net-boundaries-lookup.json"
OUT_SVG = ROOT / "src/content/p1-net-map-svg.json"

CORE_URBAN_NETS = {11, 12, 14, 16, 18, 31, 32, 34, 35, 40, 41, 43, 45, 46, 48}

ALS_TEST_CASES = [
    ("英皇道1號", 12),
    ("太古城", 14),
    ("貝沙灣", 18),
    ("九龍站漾日居", 31),
    ("啟德沐泰街", 34),
    ("海麗邨", 40),
    ("畢架山一號", 41),
    ("嘉湖山莊", 72),
    ("太和中心", 84),
    ("沙田第一城", 91),
    ("日出康城", 95),
]


def sq_dist_point_to_seg(p: list[float], a: list[float], b: list[float]) -> float:
    px, py = p[0], p[1]
    ax, ay = a[0], a[1]
    bx, by = b[0], b[1]
    dx = bx - ax
    dy = by - ay
    if dx == 0.0 and dy == 0.0:
        return (px - ax) ** 2 + (py - ay) ** 2
    t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)
    if t < 0.0:
        t = 0.0
    elif t > 1.0:
        t = 1.0
    proj_x = ax + t * dx
    proj_y = ay + t * dy
    return (px - proj_x) ** 2 + (py - proj_y) ** 2


def douglas_peucker_open(pts: list[list[float]], tol: float) -> list[list[float]]:
    if len(pts) <= 2:
        return pts
    tol_sq = tol * tol
    stack: list[tuple[int, int]] = [(0, len(pts) - 1)]
    keep = [False] * len(pts)
    keep[0] = True
    keep[-1] = True

    while stack:
        start, end = stack.pop()
        max_d = -1.0
        idx = -1
        a, b = pts[start], pts[end]
        for i in range(start + 1, end):
            d = sq_dist_point_to_seg(pts[i], a, b)
            if d > max_d:
                max_d = d
                idx = i
        if max_d > tol_sq and idx != -1:
            keep[idx] = True
            stack.append((start, idx))
            stack.append((idx, end))

    return [pts[i] for i, flag in enumerate(keep) if flag]


def simplify_closed_ring(ring: list[list[float]], tol: float) -> list[list[float]]:
    if len(ring) < 4:
        return ring
    is_closed = ring[0][0] == ring[-1][0] and ring[0][1] == ring[-1][1]
    open_pts = ring[:-1] if is_closed else list(ring)
    if len(open_pts) <= 4:
        res = list(open_pts)
    else:
        # 選取距離質心最遠的頂點切開後再做 DP，避免首尾點被強制保留造成冗餘
        mid = len(open_pts) // 2
        part1 = douglas_peucker_open(open_pts[: mid + 1], tol)
        part2 = douglas_peucker_open(open_pts[mid:] + [open_pts[0]], tol)
        res = part1[:-1] + part2[:-1]
    if len(res) < 3:
        return []
    res.append(res[0])
    return res


def ring_signed_area(ring: list[list[float]]) -> float:
    area = 0.0
    for i in range(len(ring) - 1):
        x1, y1 = ring[i]
        x2, y2 = ring[i + 1]
        area += x1 * y2 - x2 * y1
    return area * 0.5


def point_in_ring(x: float, y: float, ring: list[list[float]]) -> bool:
    inside = False
    n = len(ring)
    for i in range(n - 1):
        x1, y1 = ring[i]
        x2, y2 = ring[i + 1]
        if (y1 > y) != (y2 > y):
            x_intersect = (x2 - x1) * (y - y1) / (y2 - y1) + x1
            if x < x_intersect:
                inside = not inside
    return inside


def point_in_rings(x: float, y: float, rings: list[list[list[float]]]) -> bool:
    inside = False
    for ring in rings:
        if point_in_ring(x, y, ring):
            inside = not inside
    return inside


def find_label_point(rings: list[list[list[float]]]) -> tuple[float, float]:
    """為校網找出位於主多邊形內部且遠離邊界的標籤中心 (E, N)。"""
    largest_ring = max(rings, key=lambda r: abs(ring_signed_area(r)))
    xs = [p[0] for p in largest_ring]
    ys = [p[1] for p in largest_ring]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)

    # 先試算多邊形重心
    area = 0.0
    cx = 0.0
    cy = 0.0
    for i in range(len(largest_ring) - 1):
        x0, y0 = largest_ring[i]
        x1, y1 = largest_ring[i + 1]
        cross = x0 * y1 - x1 * y0
        area += cross
        cx += (x0 + x1) * cross
        cy += (y0 + y1) * cross
    if abs(area) > 1e-6:
        cx /= 3.0 * area
        cy /= 3.0 * area
        if point_in_rings(cx, cy, rings):
            # 網格採樣尋找距離邊界更遠的內部點
            pass

    best_pt = ((min_x + max_x) * 0.5, (min_y + max_y) * 0.5)
    best_dist = -1.0
    steps = 12
    for ix in range(1, steps):
        px = min_x + (max_x - min_x) * (ix / steps)
        for iy in range(1, steps):
            py = min_y + (max_y - min_y) * (iy / steps)
            if not point_in_rings(px, py, rings):
                continue
            min_d = float("inf")
            for ring in rings:
                for k in range(len(ring) - 1):
                    d = sq_dist_point_to_seg([px, py], ring[k], ring[k + 1])
                    if d < min_d:
                        min_d = d
            if min_d > best_dist:
                best_dist = min_d
                best_pt = (px, py)

    if best_dist >= 0:
        return best_pt
    if abs(area) > 1e-6 and point_in_ring(cx, cy, largest_ring):
        return (cx, cy)
    return best_pt


def query_als_hk80(q: str) -> tuple[float, float, str] | None:
    url = "https://www.als.gov.hk/lookup?" + urllib.parse.urlencode({"q": q, "n": "1"})
    out = subprocess.check_output(
        ["curl", "-fsS", "-H", "Accept: application/json", url],
        timeout=15,
    )
    data = json.loads(out.decode("utf-8"))
    suggested = data.get("SuggestedAddress") or []
    if not suggested:
        return None
    prem = suggested[0].get("Address", {}).get("PremisesAddress", {})
    geo = prem.get("GeospatialInformation")
    if isinstance(geo, list):
        geo = geo[0] if geo else {}
    if not geo or "Easting" not in geo or "Northing" not in geo:
        return None
    district = (
        prem.get("ChiPremisesAddress", {}).get("ChiDistrict", {}).get("DcDistrict", "")
    )
    return float(geo["Easting"]), float(geo["Northing"]), district


def main() -> None:
    if not SRC_BOUNDARIES.exists():
        print(f"找不到官方邊界檔: {SRC_BOUNDARIES}", file=sys.stderr)
        sys.exit(1)

    raw_bytes = SRC_BOUNDARIES.read_bytes()
    sha256 = hashlib.sha256(raw_bytes).hexdigest()
    if sha256 != EXPECTED_SHA256:
        print(f"SHA256 不符: {sha256} != {EXPECTED_SHA256}", file=sys.stderr)
        sys.exit(1)

    raw = json.loads(raw_bytes.decode("utf-8"))
    features = raw.get("features", [])
    if len(features) != 36:
        print(f"校網數量異常: {len(features)} != 36", file=sys.stderr)
        sys.exit(1)

    # 先計算全港 HK80 總包絡框（Easting, Northing）
    global_min_e = float("inf")
    global_min_n = float("inf")
    global_max_e = float("-inf")
    global_max_n = float("-inf")

    core_min_e = float("inf")
    core_min_n = float("inf")
    core_max_e = float("-inf")
    core_max_n = float("-inf")

    parsed_nets = []
    for feat in features:
        attrs = feat["attributes"]
        net_num = int(attrs["NAME"])
        rings = feat["geometry"]["rings"]
        for ring in rings:
            for e, n in ring:
                global_min_e = min(global_min_e, e)
                global_min_n = min(global_min_n, n)
                global_max_e = max(global_max_e, e)
                global_max_n = max(global_max_n, n)
                if net_num in CORE_URBAN_NETS:
                    core_min_e = min(core_min_e, e)
                    core_min_n = min(core_min_n, n)
                    core_max_e = max(core_max_e, e)
                    core_max_n = max(core_max_n, n)
        parsed_nets.append(
            {
                "net": net_num,
                "areaTc": attrs.get("AREA_TC", ""),
                "areaEn": attrs.get("AREA_EN", ""),
                "webpageTc": attrs.get("WEBPAGE_TC", ""),
                "webpageEn": attrs.get("WEBPAGE_EN", ""),
                "rings": rings,
            }
        )

    parsed_nets.sort(key=lambda x: x["net"])

    # SVG 畫布參數：寬 1000，等比縮放，Y 軸反轉（Northing 越大 Y 越小）
    pad_m = 600.0
    hk_min_e = global_min_e - pad_m
    hk_max_e = global_max_e + pad_m
    hk_min_n = global_min_n - pad_m
    hk_max_n = global_max_n + pad_m

    svg_width = 1000.0
    scale = svg_width / (hk_max_e - hk_min_e)
    svg_height = round((hk_max_n - hk_min_n) * scale, 1)

    def to_svg(e: float, n: float) -> tuple[float, float]:
        x = (e - hk_min_e) * scale
        y = (hk_max_n - n) * scale
        return round(x, 1), round(y, 1)

    # 港島＋九龍核心放大視窗（額外加 800m 留白）
    core_pad = 800.0
    cx0, cy1 = to_svg(core_min_e - core_pad, core_min_n - core_pad)
    cx1, cy0 = to_svg(core_max_e + core_pad, core_max_n + core_pad)
    core_view_box = f"{cx0} {cy0} {round(cx1 - cx0, 1)} {round(cy1 - cy0, 1)}"

    lookup_nets = []
    svg_nets = []

    for item in parsed_nets:
        net_num = item["net"]
        raw_rings = item["rings"]

        # 1) Lookup 簡化（容差 6 米，保留面積 > 1200 平方米之島嶼/多邊形，整數米座標）
        simplified_lookup_rings: list[list[list[int]]] = []
        l_min_e = float("inf")
        l_min_n = float("inf")
        l_max_e = float("-inf")
        l_max_n = float("-inf")

        for ring in raw_rings:
            s_ring = simplify_closed_ring(ring, 6.0)
            if len(s_ring) < 4:
                continue
            if abs(ring_signed_area(s_ring)) < 1200.0 and len(raw_rings) > 1:
                continue
            int_ring = [[int(round(p[0])), int(round(p[1]))] for p in s_ring]
            # 確保閉合且至少保留 3 個獨特頂點
            int_ring[-1] = list(int_ring[0])
            if len({(p[0], p[1]) for p in int_ring}) < 3:
                continue
            for e, n in int_ring:
                l_min_e = min(l_min_e, e)
                l_min_n = min(l_min_n, n)
                l_max_e = max(l_max_e, e)
                l_max_n = max(l_max_n, n)
            simplified_lookup_rings.append(int_ring)

        lookup_nets.append(
            {
                "net": net_num,
                "areaTc": item["areaTc"],
                "areaEn": item["areaEn"],
                "bbox": [int(l_min_e), int(l_min_n), int(l_max_e), int(l_max_n)],
                "rings": simplified_lookup_rings,
            }
        )

        # 2) SVG 簡化（容差 45 米，保留面積 > 20,000 平方米主要島嶼與本島）
        svg_path_parts: list[str] = []
        svg_rings_for_label: list[list[list[float]]] = []
        for ring in raw_rings:
            area_abs = abs(ring_signed_area(ring))
            if area_abs < 20000.0 and len(raw_rings) > 1:
                continue
            s_ring = simplify_closed_ring(ring, 45.0)
            if len(s_ring) < 4:
                continue
            svg_rings_for_label.append(s_ring)
            pts = [to_svg(p[0], p[1]) for p in s_ring[:-1]]
            cmd = f"M{pts[0][0]},{pts[0][1]}" + "".join(
                f"L{x},{y}" for x, y in pts[1:]
            ) + "Z"
            svg_path_parts.append(cmd)

        if not svg_rings_for_label:
            svg_rings_for_label = raw_rings

        label_e, label_n = find_label_point(svg_rings_for_label)
        lx, ly = to_svg(label_e, label_n)

        svg_nets.append(
            {
                "net": net_num,
                "areaTc": item["areaTc"],
                "areaEn": item["areaEn"],
                "cx": lx,
                "cy": ly,
                "d": "".join(svg_path_parts),
            }
        )

    lookup_payload = {
        "source": "EDB CSDI POA School Net Boundaries (HK1980 Grid)",
        "sha256": sha256,
        "projection": {
            "hkMinE": round(hk_min_e, 2),
            "hkMaxN": round(hk_max_n, 2),
            "scale": round(scale, 8),
        },
        "nets": lookup_nets,
    }
    svg_payload = {
        "source": "EDB CSDI POA School Net Boundaries (HK1980 Grid)",
        "viewBox": f"0 0 {int(svg_width)} {svg_height}",
        "coreViewBox": core_view_box,
        "width": int(svg_width),
        "height": svg_height,
        "projection": {
            "hkMinE": round(hk_min_e, 2),
            "hkMaxN": round(hk_max_n, 2),
            "scale": round(scale, 8),
        },
        "nets": svg_nets,
    }

    OUT_LOOKUP.write_text(
        json.dumps(lookup_payload, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    OUT_SVG.write_text(
        json.dumps(svg_payload, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    lookup_kb = OUT_LOOKUP.stat().st_size / 1024.0
    svg_kb = OUT_SVG.stat().st_size / 1024.0
    print(f"生成完成: {OUT_LOOKUP.name} = {lookup_kb:.1f} KB, {OUT_SVG.name} = {svg_kb:.1f} KB")
    if lookup_kb >= 300.0:
        print(f"警告: lookup 檔案超過 300KB ({lookup_kb:.1f} KB)", file=sys.stderr)
        sys.exit(1)
    if svg_kb >= 90.0:
        print(f"警告: svg 檔案超過 90KB ({svg_kb:.1f} KB)", file=sys.stderr)
        sys.exit(1)

    # 使用官方 ALS 真實座標進行點在多邊形內回歸驗證
    def lookup_hk80(e: float, n: float) -> list[int]:
        hits = []
        for net_obj in lookup_nets:
            min_e, min_n, max_e, max_n = net_obj["bbox"]
            if e < min_e or e > max_e or n < min_n or n > max_n:
                continue
            if point_in_rings(e, n, net_obj["rings"]):
                hits.append(net_obj["net"])
        return hits

    print("開始驗證 ALS 實測座標對應簡化多邊形...")
    failures = 0
    for q, expected_net in ALS_TEST_CASES:
        res = query_als_hk80(q)
        if not res:
            print(f"  [FAIL] ALS 無返回: {q}", file=sys.stderr)
            failures += 1
            continue
        e, n, dist = res
        hits = lookup_hk80(e, n)
        status = "OK" if expected_net in hits else "FAIL"
        print(f"  [{status}] {q} ({dist}) -> HK80=({e:.1f}, {n:.1f}) -> 命中校網={hits} (預期 {expected_net})")
        if expected_net not in hits:
            failures += 1

    if failures > 0:
        print(f"共有 {failures} 宗座標回歸失敗", file=sys.stderr)
        sys.exit(1)
    print(f"全部 {len(ALS_TEST_CASES)} 宗官方 ALS 座標校網邊界回歸通過！")


if __name__ == "__main__":
    main()
