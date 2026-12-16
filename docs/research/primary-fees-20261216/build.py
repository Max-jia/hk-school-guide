"""Run at repo root with the directory of archived public documents as argv[1].
Inputs and SHA-256 are recorded in audit.json. pdftotext -layout for certificates.
Regenerate downloads separately with node scripts/render-primary-fee-changes.mjs.
"""

import csv, hashlib, json, re, sys, unicodedata
from pathlib import Path
from statistics import median
from collections import Counter

root = Path(sys.argv[1])
out = Path(__file__).parent


def read(p):
    return (root / p).read_text(encoding="utf-8-sig")


def norm(s):
    return re.sub(
        r"\W", "", unicodedata.normalize("NFKC", s).replace("啓", "啟")
    ).upper()


def save(p, data):
    Path(p).write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")


def detail(i):
    return "https://www.chsc.hk/psp2026/sch_detail.php?lang_id=2&sch_id=" + i


years = range(2022, 2027)
gov = "https://www.edb.gov.hk/attachment/"
urls = {
    "roster.csv": gov
    + "en/student-parents/sch-info/sch-search/sch-location-info/SCH_LOC_EDB.csv",
    "dss.pdf": gov
    + "tc/edu-system/primary-secondary/applicable-to-primary-secondary/direct-subsidy-scheme/schlist%28fees%29_e_c.pdf",
}
ps = {}
for y in years:
    urls[f"{y}.csv"] = f"https://www.chsc.hk/datagovhk/psp_{y}_tc.csv"
    for x in csv.DictReader(read(f"{y}.csv").splitlines(keepends=True)):
        if x["學校類別1"] in ["直資", "私立"]:
            ps[norm(x["學校名稱"]), y] = [
                x[k] for k in ["學校名稱", "學校地址", "學費", "本學年小一班數"]
            ]
details = {}
for cat in ["DSS", "Private"]:
    for i, n in re.findall(
        "sch_id=(\\d+)&return_page=[^>]+>[^<]*<br>([^<]+)", read("2026" + cat)
    ):
        assert norm(n) in norm(
            re.search("<title>(.+?)</title>", read("profile" + i))[1]
        )
        details[norm(n)] = i
        urls["profile" + i] = detail(i)
assert len(details) == 54
schools = {}
for row in csv.reader(read("roster.csv").splitlines()):
    if row[2] in ["私立小學", "直接資助計劃小學"]:
        schools[row[0][:6]] = row
fees = list(
    csv.reader(
        open(
            "public/school-fees-data/hong-kong-primary-school-fees-2026-27-tc.csv",
            encoding="utf-8-sig",
        )
    )
)[1:]
assert len(fees) == 95 and len(schools) == 93 and set(schools) == {x[0] for x in fees}
dssids = "540234 512079 514187 170070 510777 571504 579319 567337 543292 543314 115207 569895 542105 550477 529796 567353 560553 569909 567000 579530 539961".split()
dss = [
    int(a + b)
    for a, b in re.findall(r"P1-P[2356]\s+(\d+) (\d{3})", read("dss.pdf.txt"))
]
assert len(dss) == 21
assert dict(zip(dssids, dss)) == {r[0]: int(r[5]) for r in fees if r[3] == "直資"}
extra = json.loads(read("extra.json"))
isf = {
    "2022": "https://academy.isf.edu.hk/wp-content/uploads/Admissions-Booklet_2023-24_C.pdf#page=10",
    "2023": "https://academy.isf.edu.hk/wp-content/uploads/ISF_Admissions_2024-25_eng.pdf#page=10",
    "2024": "https://academy.isf.edu.hk/wp-content/uploads/2025-26-Chi-Admissions-Brochure.pdf#page=11",
    "2025": "https://academy.isf.edu.hk/wp-content/uploads/Admissions-Information-2026-27_CHI.pdf#page=11",
}
# Use the prior-year column of fee proposals, not the proposed amounts.
confirmed = {
    "510777": {
        2022: (46210, extra["db24_0.html"]),
        2024: (55000, "https://www.dbspd.edu.hk/index.php/node/402"),
        2025: (58190, "https://www.dbspd.edu.hk/node/416"),
    },
    "540234": {2024: (35830, extra["hkuga_1.pdf"]), 2025: (37870, detail("51"))},
    "571504": {2025: (15450, detail("116"))},
    "543560": {2025: (99825, "https://www.cky.edu.hk/en/site/view?name=School+Fees")},
    "115207": {2025: (13700, extra["luk_0.pdf"])},
    "567337": {2025: (25000, extra["ev_1.html"])},
    "579319": {2025: (44000, extra["f_0.pdf"])},
    "579009": {
        2024: (97060, extra["579009_1.pdf"]),
        2025: (97060, extra["579009_0.pdf"]),
    },
    "567485": {
        2024: (141300, extra["esf1_0.html"]),
        2025: (148100, extra["esf1_1.html"]),
    },
    "569747": {
        2024: (153100, extra["esf2_1.html"]),
        2025: (162100, extra["esf2_2.html"]),
    },
    "553190": {
        y: (a, isf[str(y)])
        for y, a in enumerate([211610, 221130, 231080, 240320], 2022)
    },
    "619957": {2025: (352800, "https://www.apschoolhk.edu.hk/tuition-fee")},
}
notes = {
    "510777": "2025/26《概覽》列55,000元，校方翌年通告列上年收費58,190元。2023/24只作《概覽》參考，當年通告標明待批。",
    "540234": "2025年《概覽》列37,880元。教育局2025/26直資表及校方翌年註明的上年批核學費均為37,870元，按此計算。",
    "571504": "《概覽》列16,100元並註明待批。上年批核15,450元，本年證書及直資表均列16,080元。",
    "543560": "教育局證書在2026年3月生效。校方分學年列明一年級至五年級2025/26每期9,075元、2026/27每期9,891元，均分11期。",
    "115207": "2026年《概覽》仍列13,700元。直資表與證書均列14,260元。",
    "560553": "2026年《概覽》仍列30,000元，證書列每期3,126元，共10期。上年僅按《概覽》作參考。",
    "514187": "2023/24取小一70,700元。2026/27小一至三85,700元，小四82,200元，小五至六77,300元。",
    "517100": "校方簡章第1頁列2025/26全年72,520元，分11期，另列的雜費不計。本年證書列首期6,808元，另10期各6,825元，合共75,058元。",
    "591904": "2024年9月生效的舊證列全年52,000元。2026/27招生簡章的「學費」一欄寫的是2025/26全年55,000元，分10期。今年按新證書每期5,700元計。",
    "575399": "校方英文簡介列明2025/26小一至小六每月6,300元，分10期。今年每期6,420元，多付120元，全年多1,200元。",
    "528617": "校方2025年10月存檔列明2025/26小一至六每期4,600元，2026/27每期4,830元。兩年都分10期，全年多付2,300元。",
    "594792": "上屆公開招生頁列面試結果，未列全年收費。",
    "517372": "2025年《概覽》列92,500元，校方小一簡章把這個金額列在2024/25。2025/26的94,350元見於小二至六插班欄，未能確認小一是否同價，故不計升幅。宿費另計。",
    "112720": "校方入學須知提及試讀收費，未列2025/26小一全年學費。不能把2024/25的70,000元當作上年收費。",
    "608327": "小一68,750元的證書於2024年9月生效。未能分別核實2025/26及2026/27收費。",
    "216232": "小學舊證於2024年9月生效，全年104,500元。2026年2月的校方收費頁仍標示2024/25，只列查詢方式。幼稚園收費不適用。",
    "606812": "校方2025/26列低小每月15,500元。今年證書列每期15,750元，按月多250元（1.61%）。上年校方提及學年長11個月，未寫收費期數，故不計全年升幅。",
    "581259": "今年小一證書列145,000元。未找到2025/26同級收費證明書或正式收費表。",
    "571130": "證書於2019年3月生效，未能確認兩個學年的小一實際收費。",
    "588130": "首兩年只列範圍。本年小一至三56,500元，57,500元是小四至六的學費。",
    "325279": "首兩年未分年級。《概覽》本年小一至三仍列145,970元，證書列151,580元。",
    "131350": "本年《概覽》列60,000元，證書列61,640元。未能另核上年最終金額。",
    "512273": "2022/23至2024/25原表註明待定，未採用。",
    "324434": "2024至2026年《概覽》均列小一零班。本年46,000元是小六收費，沒有小一可比。",
    "289515": "2021年9月生效的證書只列小學課程每期2,250元、11期共24,750元。未分年級，兩學年小一收費均待核。",
    "543292": "本年一、二年級35,310元，三、四年級37,510元，五、六年級39,600元。2023年《概覽》列35,288元，按教育局2023/24直資表列35,310元。",
    "534285": "每年分11期。2023年《概覽》低於前一年，未找到當年最終通告，不能據此認定減費。",
    "579009": "校方通告曾按加6%試算，最終小學收費100,940元。學前班另計。",
    "553190": "招生冊內列的是上一學年的實收學費。取一年級，不計建校費。",
    "569747": "採用一年級學費，不計建校費。往年取次年通告中的原收費。",
    "567485": "採用一年級學費，不計建校費。往年取次年通告中的原收費。",
    "620548": "校網列每期13,000元、11期，未見學年。證書自2026年8月列155,100元，繳費前宜向校方確認。",
    "619957": "2025/26校方列每月29,400元，證書列12期。未核實新學年。",
    "605638": "往年招生資料中的預計學費不作已批金額。",
    "132047": "首兩年按同址的香港真光中學（小學部）查核。",
    "598062": "首兩年按同址的英藝小學暨幼稚園查核。",
    "617393": "2022/23用小一至五收費。中間年份缺資料，不跨年計升幅。",
    "607290": "2025年8月生效的證書列125,000元。校網同額，未註明新學年。",
    "542105": "只取本地生小一收費。非本地生另有費率。",
}
more = {
    "512516": "https://www.ktsps.edu.hk/1/02_7.html",
    "620548": "https://www.gardenhouse.edu.hk/tuitions",
    "514187": extra["sp2_0.html"],
    "579009": extra["579009_2.html"],
    "534285": extra["giga_0.html"],
}
aliases = {
    "510777": "男拔 DBS DBSPD",
    "210706": "女拔 DGJS",
    "514187": "聖保羅男女附小 SPCCPS",
    "540234": "港同 HKUGA",
    "567353": "王錦輝 WKF",
    "543560": "CKY",
    "553190": "ISF",
    "567485": "RCHK",
    "569747": "DC",
    "560553": "PKC",
    "543292": "GT",
    "560138": "VSA",
    "571504": "林文燦 LMC",
}
oldnames = {"132047": "香港真光中學小學部", "598062": "英藝小學暨幼稚園"}
supp = json.loads((out / "supplement.json").read_text())


def origin(file):
    return supp["files"][file]["url"]


annual = {}
for year, edition in supp["official"].items():
    annual[year] = origin(edition["file"])
    assert len(edition["fees"]) == len(dssids)
    for id, entry in zip(dssids, edition["fees"]):
        school = next(r[1] for r in fees if r[0] == id)
        assert norm(school).startswith(norm(entry[0])) and entry[1] == "小學"
        assert entry[2].startswith("P1") and entry[4] == entry[5]
        if int(year) in confirmed.get(id, {}):
            assert confirmed[id][int(year)][0] == int(entry[4])
for key, item in supp["files"].items():
    archived = root / "more" / key
    if archived.exists():
        assert hashlib.sha256(archived.read_bytes()).hexdigest() == item["sha256"]
reference = {"概覽", "存檔參考"}
notes.update(
    {
        "510777": "2025年《概覽》列55,000元，教育局年度表及校方通告均列58,190元。2023/24已按教育局年表核實。",
        "560553": "教育局年表列2023/24為26,900元，2024/25為28,400元，並非兩年均為31,000元。2025/26加至30,000元，本年每期3,126元，共10期。",
        "579319": "2024/25直資年表列42,000元，《概覽》列38,800元。2025/26校方文件及直資表均列44,000元。",
        "567353": "2023/24直資年表列42,430元，2024/25及2025/26均為44,800元。本年46,600元。",
        "131350": "2025年《概覽》列55,000元。校方中英文收費頁均列2025/26全年60,000元，分10期繳交。本年按證書61,640元計。",
        "325279": "2022/23只列範圍。2023/24已查到小一證書。校方2025/26列一至三年級每期13,270元，共11期。本年按證書151,580元計。",
        "588130": "2022/23只列範圍。2023/24舊證列小一至三43,400元。本年小一至三56,500元，57,500元是小四至六的收費。",
        "512273": "2022/23原表待定。2023/24及2024/25分別以舊證64,000元及67,200元取代待定金額。校方小一須知未列上年收費，70,600元按《概覽》列作參考。",
        "132047": "首兩年按同址香港真光中學（小學部）查核。2024/25小學部證書列61,800元，2025/26為63,650元，同證幼稚園收費另列。",
        "151262": "2023/24學費按舊證改為69,000元，《概覽》當時列64,000元。",
        "133442": "2026年1月校網列每月6,235元，9月至6月共10個月，與2025年《概覽》一致。網頁未另列學年。",
        "513350": "2025年12月校網列全年66,400元，與2025年《概覽》一致。該頁未另列學年。",
        "534285": "校方2025/26列每期11,000元，全年11期。2023年《概覽》金額較低，未找到該年最終通告。",
        "587567": "大圍校舍2025年12月及2026年5月的收費頁均列165,000元，未標明學年且註明須經教育局批核。未用作比較。",
        "212466": "舊證第2頁列2023/24小一73,000元、2024/25小一76,000元。2025/26校網列小一每月7,800元，共10個月，與《概覽》一致。該頁同時提及須經批核，暫作參考。",
        "620785": "2026年2月和6月校網均列304,500元。未標明適用學年且列明須經批核，不作上年基數。",
        "130060": "2025年12月旺角校舍網頁列每期9,119元，共11期。該頁未註明學年，暫作參考，沒有借用另外兩校的證書。",
        "615285": "2025/26校方學費表列小學10期，每期11,810元，不採用幼稚園或中學收費。",
        "553867": "2025/26插班文件的全年學費表列明小一至三63,000元，分10期。小四至六另計。",
        "589055": "2025年10月校方列144,470元，當時仍待批。翌年6月校方確認調整收費結構已獲批，但未重列2025/26最終金額，未用作比較。",
        "596140": "校方2025/26列一至六年級154,300元。2026/27教育局證書金額相同。",
        "560138": "校方2025/26的Year 1學費181,200元。2026年6月存檔的證書載有9月才生效的新價，不用作上年基數。",
        "605638": "2025年8月14日生效的舊證列學前至二年級217,100元。已核對一年級，沒有採用招生冊預算。",
        "600814": "只比較全日制一至三年級課程，兩年分別為每期14,680元及15,080元，均分11期。",
        "216224": "舊證第4頁列小一每期9,119元，共11期。不計同一證書的其他課程。",
        "603600": "大埔校2025年9月生效的舊證列小一至六每期9,119元，共11期。",
        "617334": "校方2025/26及2026/27收費頁均列小學每期14,112元，共10期。年級較高的中學收費另計。",
        "617393": "2025年5月存檔的證書列明新費用於同年8月生效。一年級191,510元，小六另計。",
        "607290": "2024/25已找到當年證書，列119,100元。2025年8月起125,000元。校網同額，未標明新學年。",
        "609498": "2026年4月舊證及本年更新的證書均列一至四年級115,000元。2026年9月新增的收費適用於中學，校網小學收費仍相同。",
        "611751": "2025年5月及本年證書均列188,000元，2026年4月校網也列此金額，惟校網沒有標明學年。未確認兩年各自收費。",
        "607819": "2025年5月的舊證、同年10月和2026年6月的校網均列小學全年198,000元。校方未標明學年，不能據此判斷兩年都收相同學費。",
        "607371": "只比較國際課程一年級。2024/25本地課程的78,000元不適用。2025/26校方列每期18,680元，共11期，並註明調費須經教育局批准。上年全年205,480元及按年差額僅供參考，不含建校費。",
        "608319": "校方2025/26每期14,600元標明仍待教育局批准，未用作計算。",
        "620548": "校網列每期13,000元、11期，未見學年，與舊證金額不符。本年採用2026年8月生效的證書。",
        "626902": "2026年4月存檔的證書列小一至二102,300元。未找到2026/27另行確認的文件。",
        "609781": "校方2025/26收費表只列中學。舊證小一至二收費2018年生效，未按此推算新學年。",
        "592188": "現行證書中2025年9月生效的128,400元只適用於四年級。未找到同年一年級原件。",
        "216208": "2023/24以舊證小一36,000元取代《概覽》35,500元。同一證書的幼稚園收費另列。",
        "590371": "兩年均取證書所列小一至六非本地課程收費。每期由11,860元增至12,450元，兩年均收11期。",
        "211303": "校方上學年學校簡介提到學費減免，未列小一實收金額。",
        "210706": "校方2025年7月存檔仍列2024/25的79,000元，不能用於2025/26。上年86,000元來自《概覽》。",
    }
)
rows = []
audit = []
for r in fees:
    id, name, unit, kind, scope = r[:5]
    cert = int(r[5]) if r[5] else None
    date = r[12]
    urls[id + ".pdf"] = r[14]
    txt = read(id + ".pdf.txt").replace(",", "")
    assert not cert or (str(cert) + ".00" in txt and date in txt)
    assert (kind == "直資") == (schools[id][2] == "直接資助計劃小學")
    intl = unit.startswith("國際")
    profile = "" if intl else details.get(norm(name), "")
    note = notes.get(id, "")
    if intl:
        note = "《概覽》所列學費屬另一校部，未套用。"
    key = id + ("I" if intl else "")
    additions = supp["private"].get(key, {})
    if id == "132730" and not intl:
        note = "2024/25舊證列本地部54,000元，國際部98,500元。上年本地部申請表的100元是報名費，學費只查到《概覽》數字。"
    raw = []
    cells = []
    for y in years:
        info = (
            None
            if intl
            else ps.get((norm(oldnames.get(id, name) if y < 2024 else name), y))
        )
        raw.append(info)
        amount = None
        if (
            info
            and info[3] != "0"
            and "待定" not in info[2]
            and not (id in ["325279", "588130"] and y < 2024)
        ):
            amount = int(re.search(r"\d{4,6}", info[2].replace(",", ""))[0])
            if id == "514187" and y == 2023:
                amount = 70700
            if id == "588130" and y == 2026:
                amount = 56500
        source = "概覽"
        url = urls[f"{y}.csv"]
        if y in confirmed.get(id, {}):
            amount, url = confirmed[id][y]
            source = "批核備註" if url.startswith("https://www.chsc") else "校方"
        elif y == 2026:
            amount = None if "舊證" in scope else cert
            url = r[14]
            source = "證書"
            if amount and date[-4:] != "2026" and not info and id != "617334":
                source = "現行價"
        elif (
            cert
            and date[-4:] == str(y)
            and date[3:5] in ["08", "09"]
            and id != "543560"
        ):
            amount, url, source = cert, r[14], "證書"
        elif amount and amount == cert and int(date[-4:]) < y:
            url, source = r[14], "概覽及證書"
        if kind == "直資" and y < 2026:
            entry = supp["official"][str(y)]["fees"][dssids.index(id)]
            amount, source, url = int(entry[4]), "直資表", annual[str(y)]
        elif str(y) in additions:
            value, source, file = additions[str(y)]
            if source == "校網及概覽":
                assert amount == value
            amount, url = value, origin(file)
        elif y == 2026 and id == "609498":
            source = "證書"
        # The profile matches the previous year. The transfer notice only covers P2–6.
        if id == "517372" and y == 2025:
            amount = None
        cells.append([amount, source, url] if amount else [None, "", ""])
    for school_year, (price, original) in supp.get("crosscheck", {}).get(key, {}).items():
        assert cells[years.index(int(school_year))][0] == price and origin(original)
    if not cells[-1][0] and cert and not note:
        note = "只查到舊證，未核實2026/27收費。"
    changes = []
    for a, b in zip(cells, cells[1:]):
        if not a[0] or not b[0] or b[1] == "現行價":
            changes.append(None)
        else:
            delta = b[0] - a[0]
            changes.append(
                dict(
                    delta=delta,
                    pct=round(delta * 100 / a[0], 2),
                    reference=bool(reference.intersection([a[1], b[1]])),
                )
            )
    if intl:
        note = "上年《概覽》屬另一校部。未查到國際部2025/26最終學費，未計算升跌。"
    if key == "132730I":
        note = "2026年5月國際部網站列小一至六全年101,500元，未寫適用學年，只作參考。本地部另計。"
    if key == "514659":
        note = "上年《概覽》列英文小學部66,000元，國際小學部另計。未找到上年最終收費表。"
    if key == "130060":
        note = "旺角校舍2025年9月、12月及2026年6月的收費頁均列每期9,119元，共11期。三次存檔都未註明學年，暫作參考。"
    if id in {"210021", "210315", "212326", "512516", "598062", "622079"}:
        # An unchanged certificate alone does not establish an unchanged annual charge.
        for edition in raw[3:]:
            assert edition and str(cert) in edition[2].replace(",", "")
        assert cells[3][0] == cells[4][0] == cert
        for cell in cells[3:]:
            cell[1] = "概覽及證書"
        note += (
            f"教育局證書自{date[-4:]}年生效。2025及2026年《概覽》均列小一全年{cert:,}元，"
            "與證書相符，兩屆收費持平。"
        )
    if changes[-1] is None and not note:
        note = "未找到2025/26同校部小一最終收費，未計算升跌。"
    if (
        changes[-1]
        and changes[-1]["reference"]
        and cells[-2][1] == "概覽"
        and id not in ["210706", "132730", "512273", "514659"]
    ):
        note += "2025/26按《概覽》列作參考，未能核實最終收費。"
    span = None
    if all(changes):
        delta = cells[4][0] - cells[0][0]
        span = dict(
            delta=delta,
            pct=round(100 * delta / cells[0][0], 2),
            reference=bool(reference.intersection([cells[4][1], cells[0][1]])),
        )
    extra_link = origin(supp["links"][key]) if key in supp["links"] else ""
    if kind == "直資" and 2025 in confirmed.get(id, {}):
        extra_link = confirmed[id][2025][1]
    note = (
        note.replace("校網", "校方網站")
        .replace("大圍校方網站", "大圍校舍網站")
        .replace("旺角校方網站", "旺角校舍網站")
    )
    if id == "606812":
        more[id] = "https://aiprimary.hk/admissions/school-fees/"
    if id == "589055":
        more[id] = supp["later"]
    if key in supp.get("additional", {}):
        more[id] = origin(supp["additional"][key])
    rows.append(
        dict(
            extra=extra_link,
            span=span,
            changes=changes,
            id=id,
            name=name,
            unit=unit,
            kind=kind,
            search=schools[id][3] + " " + aliases.get(id, ""),
            date=date,
            cert=cert,
            profile=detail(profile) if profile else "",
            more=more.get(id, r[15] if id != "588130" else ""),
            note=note,
            cells=cells,
        )
    )
    audit.append(
        dict(
            id=id,
            name=name,
            unit=unit,
            raw=raw,
            scope=scope,
            certificate=r[14],
            adopted=cells,
        )
    )
assert sum(bool(x["profile"]) for x in rows) == 54
assert "37,870" in read("profile51") and "15,450" in read("profile116")
save(
    out / "audit.json",
    dict(
        excluded_sources=[extra[k] for k in ["607290_0.pdf", "611751_0.pdf"]],
        files={
            k: [v, hashlib.sha256((root / k).read_bytes()).hexdigest()]
            for k, v in urls.items()
        },
        schools=audit,
    ),
)
save(
    "src/content/primary-fee-history.json",
    dict(
        rows=rows,
        annual=annual,
        roster=urls["roster.csv"],
        dss=urls["dss.pdf"],
        profiles=[urls[f"{y}.csv"] for y in years],
    ),
)
for kind in ("直資", "私立"):
    group = [r for r in rows if r["kind"] == kind]
    for mode in ["核", "參", "缺"]:
        pairs = [
            (a[0], b[0])
            for r in group
            for a, b in [r["cells"][-2:]]
            if mode
            == (
                "缺"
                if not a[0] or not b[0] or b[1] == "現行價"
                else "參" if a[1] in reference else "核"
            )
        ]
        print(
            kind,
            mode,
            len(pairs),
            sum(b > a for a, b in pairs if a and b),
            (
                median(100 * (b - a) / a for a, b in pairs)
                if pairs and mode != "缺"
                else "-"
            ),
        )
