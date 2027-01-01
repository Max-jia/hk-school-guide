import ParentFaq, { type ParentQuestion } from "@/components/ParentFaq";
import { L, localeHref, type Locale } from "@/lib/i18n";
import {
  historySource,
  listBySlug,
  listPath,
  math,
  divided,
  outcome,
  type Group,
  type PS,
} from "@/lib/school-lists";
import type { Estate } from "@/lib/estate-school-nets";

function time(s: PS) {
  const [h, m] = s.start.split(":").map(Number);
  return h * 60 + m;
}
function examples(ps: PS[]) {
  const ordered = [...ps].sort((a, b) => time(a) - time(b));
  return [ordered[0], ordered[ordered.length - 1]];
}
export function EstateEvidence({ estate, locale }: { estate: Estate; locale: Locale }) {
  const net = estate.nets[0],
    g = listBySlug.get("primary-net-" + net);
  if (!g?.ps?.length || estate.nets.length !== 1) return null;
  const { total, top, late, pct } = outcome(net);
  const { name } = estate;
  const rows = g.ps;
  const [a, b] = examples(rows);
  const n = rows.filter((s) => s.sex === "男女").length;
  const opposite = rows.filter((s) => s.sex === "女").length;
  const items = [
    {
      question: `住${name}，能把${net}網所有學校都填進乙部嗎？`,
      answer: `2027年度自行分配名冊列${rows.length}所官津小學，當中有${n}所男女校、${opposite}所女校和${rows.length - n - opposite}所男校。先核對收生性別，再等當屆統一派位名冊確認學校及編號。名冊有多少所，跟有多少所適合孩子是兩回事。`,
    },
    {
      question: `住得近${a.name}，能用區內首三比例估算機會嗎？`,
      answer: `2025年，${net}網在乙部獲派的${total}名兒童中，${top}人獲首三志願（${pct}%），另有${late}人獲第十一或以後志願。數字包括區內不同首選的家庭，沒有單列${name}或${a.name}。若只接受這所學校，應另查自行收生和候補安排。`,
    },
    {
      question: "已經讀小學，搬進屋苑後怎樣申請插班？",
      answer: `先問擬轉入的年級和學期是否有空缺。致電時說明目前就讀年級、預計遷入${name}的日期及最快能到校評估的時間。校網名冊和乙部統計均沒有列出插班名額。`,
    },
  ];
  return (
    <>
      <section className="mt-8">
        <h2 className="text-xl font-bold">{L("租樓前先試哪兩條上學路線", locale)}</h2>
        <p className="mt-2 leading-relaxed">
          {L(
            a === b
              ? `本網名冊只列${a.name}，一般上學時間為上午${a.start}。從${name}出發時，請另預留由樓座到上車點的時間。`
              : `以${net}網概覽所列的一般上學時間為例，${a.name}上午${a.start}上學，${b.name}上午${b.start}上學，相差${time(b) - time(a)}分鐘。從${name}出發，兩條路線分開試走。這是校網內的時間例子，沒有按距離或錄取機會排序。`,
            locale,
          )}
        </p>
        <div className="mt-3 flex flex-wrap gap-4 text-sm underline">
          <a href={localeHref(listPath(g.slug), locale)}>{L("逐校看接送及課節", locale)}</a>
          <a href={historySource}>{L("教育局2025派位數據", locale)}</a>
        </div>
      </section>
      <ParentFaq locale={locale} path={"/estates/" + estate.slug} items={items} />
    </>
  );
}

export function ListEvidence({ group: g, locale }: { group: Group; locale: Locale }) {
  const { ps, ss, kg } = g;
  const items: ParentQuestion[] = [];
  const values: [string, number][] = [];
  const scope = g.net ? g.net + "網" : g.district || "全港";
  if (ps?.length) {
    const [a, b] = examples(ps);
    const both = ps.filter((p) => p.assess[0] === "0" && p.assess[1] === "0");
    const route = ps.filter((p) => p.route);
    values.push(
      ["小一全年全科測考均為零", both.length],
      ["列有校車或保姆車", ps.filter((p) => p.vehicle).length],
      ["列有中學關係", route.length],
    );
    items.push(
      {
        question: "接送時間怎樣比才準？",
        answer:
          a === b
            ? `${a.name}列上午${a.start}上學。先向校方查入校及放學接送安排。若轉乘交通工具，再把兩站之間步行及候車時間加進去。`
            : `表中較早上學的${a.name}列上午${a.start}，${b.name}列上午${b.start}，兩者相差${time(b) - time(a)}分鐘。若打算乘校車，請車隊分別提供早上上車時間及下午落車時間，才知道哪所學校能讓孩子多睡一會。`,
      },
      {
        question: `${scope}這份名單裏，哪一項最容易低估孩子的課業？`,
        answer: `只看小一全科考試，會漏掉測驗和升班後的改變。例如${a.name}小一全年列${a.assess[0]}次全科測驗及${a.assess[1]}次考試，二至六年級為${a.assess[2]}次及${a.assess[3]}次。家長可再索取一星期的家課冊及默書表，連同放學交通時間一起評估。`,
      },
    );
    if (route.length)
      items.push({
        question: "列有中學名稱，可以直接升讀嗎？",
        answer: `例如${route[0].name}在概覽列「${route[0].route}」。先確認屬哪種銜接關係，再問合資格人數、實際申請及入讀人數。若孩子是插班生，也要核對相關條件從哪個年級起計算。`,
      });
    if (a.cert)
      items.push({
        question: "學費按哪個年級計？",
        answer: `${a.name}證明書列${a.cert}。即使同校，高小或不同課程也可能另有費額。插班先核對就讀年級及起繳期數，再計算這學期要付多少。`,
      });
  }
  if (ss?.length) {
    const en = ss.filter(math),
      mix = ss.filter(divided);
    const e = ss.find((s) => s.exam);
    if (g.mathGuide) items.push({
      question: scope + "有多少所中學在2027/28初中英文授課欄列出數學？",
      answer: g.mathGuide.counts + g.mathGuide.example,
    });
    values.push(
      ["英文授課欄列數學", en.length],
      [g.mathGuide ? "只在班組或校本欄列數學" : "按班或校本欄列數學", mix.length - (g.mathGuide?.overlap ?? 0)],
      ["概覽列參加統一派位", ss.filter((s) => s.central === "參加統一派位").length],
    );
    items.push(
      {
        question: `${scope}這份名單可當作全英文班名單嗎？`,
        answer: `要拆開學科和年級看。${en.length ? "例如" + en[0].name + "把數學列在英文授課欄。" : ""}${mix.length ? mix[0].name + "的按班、組別或校本欄也提到數學。" : ""}這兩個欄目可以重疊。請學校以孩子準備入讀的年級說明課本、講解和考卷語言，以及升班後會否重新分組。`,
      },
      {
        question: "想用自行分配報讀，先查哪一欄？",
        answer: `先看「中一入學」。本表有${ss.filter((s) => s.dp === "接受自行分配申請").length}所明列接受自行分配申請。若只列不參加統一派位，請另查校本收生條款和截止日。概覽所列中一班數也不能直接換算成可以申請的學額。`,
      },
    );
    if (e?.exam)
      items.push({
        question: `拿${e.name}作比較，哪個分母要保留？`,
        answer:
          e.exam.results[1] +
          " 若另一校只提供取錄人數，先確認是否把副學位、境外升學及非聯招申請放在一起計算。",
      });
  }
  if (kg?.length) {
    const morning = kg.filter((k) => k.free.includes("上午")),
      afternoon = kg.filter((k) => k.free.includes("下午")),
      day = kg.filter((k) => k.day);
    values.push(
      ["上午K1列免費", morning.length],
      ["下午K1列免費", afternoon.length],
      ["另有全日K1費額", day.length],
    );
    const example = day[0] || kg[0];
    items.push(
      {
        question: "同一幼稚園有多個校舍，怎樣對到報名那一間？",
        answer: `先核對校址。例如${example.name}在本表列出的地址是${example.address}。報名表、取錄通知和收費表三處要一致。同一機構另一個校址的半日班、全日班及膳食安排須另查。`,
      },
      {
        question: `${scope}半日班和全日班怎樣計全年支出？`,
        answer: `${day.length ? example.name + "全日K1列" + example.day + "，屬" + example.basis + "。" : "這份表沒有足夠的全日收費記錄。"}先把全年金額和繳交期數分開，再加午膳、校車和放學照顧。若費額已扣政府資助，請勿把同一項資助再扣一次。記錄沒有列出的班別也不能當作零元。`,
      },
      {
        question: "查到免費班，是否代表現時可以補報？",
        answer: `這份名單有${morning.length}個校址上午K1列免費、${afternoon.length}個下午列免費，兩欄可重疊。致電時請說明孩子出生月份和入學學年，確認當屆開班、是否收表及候補通知方式。`,
      },
    );
  }
  const count = ps?.length ?? ss?.length ?? kg?.length ?? 0;
  return (
    <section className="my-7">
      <table className="w-full text-left text-sm">
        <caption className="mb-2 text-left font-semibold">
          {L(`本表全部${count}${kg ? "個校址" : "所學校"} · 各項可重疊，未套用搜尋條件`, locale)}
        </caption>
        <tbody>
          {values.map(([label, n]) => (
            <tr className="border-b border-stone-300" key={label}>
              <th className="py-2 font-normal" scope="row">
                {L(label, locale)}
              </th>
              <td className="text-right">
                {n} / {count}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ParentFaq locale={locale} path={listPath(g.slug)} items={items} />
    </section>
  );
}
