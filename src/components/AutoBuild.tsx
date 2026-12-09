import { useMemo, type ReactNode } from "react";
import { CH } from "@/data/characters";
import { TEAMS } from "@/data/allTeams";
import { POTS } from "@/data/potentials";
import { bestBuild, cardText, cardsFor, DPS_DEF, fullBuild, teamDps, type Advice, type BestResult } from "@/lib/dps";
import { CHM, isSingle, tierRank } from "@/lib/core";
import { st, update, useStore } from "@/lib/store";
import { Avatar, Rule } from "./common";
import { CardImg } from "./CardImg";

const GROUPS: [Advice, string, string][] = [
  ["core", "การ์ดแกน · เลือกใบนี้", "แกน"],
  ["6", "อัปถึง Lv 6 · ดาเมจหายเกิน 5% ถ้าไม่เอา", "Lv 6"],
  ["1+", "อัปบ้าง · ระบบตั้งไว้ Lv 3", "Lv 3"],
  ["1", "Lv 1 ก็พอ", "Lv 1"],
];
const KIND = ["", "แกน", "หายาก", "ทั่วไป"];

const useBest = (m: string[] | null, single: boolean) =>
  useMemo(() => (m && m.every((n) => POTS[n]) ? bestBuild(m, single, DPS_DEF) : null), [m?.join(), single]);

/** One member's column: build branch, then cards grouped by how far to raise them */
function Member({ best, j, sub }: { best: BestResult; j: number; sub: ReactNode }) {
  const b = best.builds[j];
  const br = POTS[b.n][b.role][b.b];
  const refs = cardsFor(b.n, b.role, b.b);
  const skip = refs.filter((r) => best.advice[j][r.key] === "none");
  return (
    <div className="ab-m">
      <div className="hd">
        <Avatar n={b.n} s={36} />
        <span>
          <b>{b.n}</b>
          <small>{sub}</small>
        </span>
      </div>
      <div className="ab-br">
        <b>{br.t.replace(/^.*?:\s*/, "")}</b>
        {br.d && <span>{br.d}</span>}
      </div>
      {GROUPS.map(([a, label, badge]) => {
        const list = refs.filter((r) => best.advice[j][r.key] === a).sort((x, y) => (best.loss[j][y.key] || 0) - (best.loss[j][x.key] || 0));
        if (!list.length) return null;
        return (
          <div key={a} className={"ab-g g" + a.replace("+", "p")}>
            <div className="gh">
              {label} <span>{`${list.length} ใบ`}</span>
            </div>
            <ul>
              {list.map((r) => {
                const lv = b.lv[r.key] || 1;
                const l = best.loss[j][r.key];
                return (
                  <li key={r.key} title={r.c.n + " (Lv " + lv + ")\n\n" + cardText(r.c, lv)}>
                    <CardImg c={r.c} />
                    <span className="nm">
                      {r.c.n}
                      <small>
                        {[r.c.k > 1 && KIND[r.c.k], r.key.startsWith("2:") && "ใช้ได้ทุกบิลด์", l != null && l > 0.01 && `ไม่เอาแล้วดาเมจหาย ${l.toFixed(1)}%`].filter(Boolean).map((x) => (
                          <span key={x as string}>{x}</span>
                        ))}
                      </small>
                    </span>
                    <span className="lvb">{badge}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
      {skip.length > 0 && (
        <details className="ab-skip">
          <summary>{`ไม่ต้องเลือก ${skip.length} ใบ (ไม่เพิ่มดาเมจในระบบ)`}</summary>
          <ul>
            {skip.map((r) => (
              <li key={r.key} title={r.c.n + "\n\n" + cardText(r.c, 1)}>
                <CardImg c={r.c} />
                <span className="nm">{r.c.n}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

/** How close the picked levels get to the same build with every card at Lv 6, 0–100 */
function estScore(best: BestResult, single: boolean) {
  const full = teamDps(best.builds.map((b) => fullBuild(b.n, b.role, b.b, b.ult)), single).total;
  return full > 0 ? Math.min(100, (best.res.total / full) * 100) : 0;
}

function RecInput({ k, f, label, max }: { k: string; f: "s" | "l"; label: string; max: number }) {
  const v = st.rec?.[k]?.[f];
  return (
    <label>
      {label}
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={max}
        value={v ?? ""}
        placeholder="-"
        onChange={(e) =>
          update((s) => {
            const n = e.target.value === "" ? undefined : Math.max(0, Math.min(max, Math.round(+e.target.value)));
            s.rec = { ...(s.rec || {}), [k]: { ...(s.rec?.[k] || {}), [f]: n } };
          })
        }
      />
    </label>
  );
}

/** Estimated build score next to the player's own Ascension record score and level */
function ScoreBox({ best, single, k }: { best: BestResult; single: boolean; k: string }) {
  const sc = estScore(best, single);
  return (
    <div className="ab-sc">
      <div className="est" title="ดาเมจของบิลด์ที่ระบบจัด เทียบกับบิลด์เดียวกันที่อัปการ์ดทุกใบถึง Lv 6 (= 100)">
        <span>คะแนนบิลด์ (ระบบประเมิน)</span>
        <b>{sc.toFixed(0)}</b>
        <small>/ 100</small>
      </div>
      <div className="rec">
        <RecInput k={k} f="s" label="คะแนนเรคคอร์ดจาก Ascension" max={9999999} />
        <RecInput k={k} f="l" label="เลเวลเรคคอร์ด" max={99} />
      </div>
    </div>
  );
}

const Missing = ({ m }: { m: string[] }) => <p className="tnote">ยังไม่มีข้อมูลการ์ดของ {m.filter((n) => !POTS[n]).join(", ")} ระบบจึงจัดบิลด์ให้ไม่ได้</p>;

const Head = () => (
  <h3 className="sub">
    บิลด์ที่ระบบจัดให้ <Rule>ระบบคิดเอง</Rule>
  </h3>
);

/** System build for a team (1–3 members, first = Main): branch per member, which potential cards to take and to what level, with card art */
export default function AutoBuild({ m }: { m: string[] }) {
  useStore();
  const single = isSingle();
  const best = useBest(m, single);
  if (!best) return <Missing m={m} />;
  return (
    <section className="ab">
      <Head />
      <p className="tnote">
        ระบบลองทุกบิลด์ของทุกตัวในทีม เลือกชุดที่ดาเมจทีมสูงสุด ({single ? "บอสตัวเดียว" : "ศัตรูหลายตัว"}) แล้วลองเอาการ์ดออกทีละใบเพื่อดูว่าดาเมจหายเท่าไหร่ ตัวเลขเป็นค่าประมาณ ยังไม่ได้ทดสอบในเกม เอาเมาส์ชี้การ์ดเพื่อดูคำอธิบาย
      </p>
      <ScoreBox best={best} single={single} k={"t:" + m.join("/")} />
      <div className="ab-cols">
        {best.builds.map((b, j) => (
          <Member key={b.n} best={best} j={j} sub={<>{j ? "ซัพ" : "ตัวหลัก"} · {CHM[b.n]?.e}</>} />
        ))}
      </div>
      {m.length === 3 && (
        <button
          className="chip"
          onClick={() =>
            update((s) => {
              s.dps = { m: [...m] };
              s.view = "dps";
            })
          }
        >
          ปรับเลเวลเองและดูดาเมจในแท็บเครื่องคิดบิลด์ DPS
        </button>
      )}
    </section>
  );
}

const usable = (m: string[]) => m.every((x) => POTS[x]);

/** Teams the system uses to judge one Trekker: a source team where it is the main (else alone), and one where it is a support (else under the top main of its element) */
function charTeams(n: string): { main: string[]; sup: string[] | null } {
  const main = TEAMS.find((t) => t.m[0] === n && usable(t.m))?.m ?? [n];
  let sup = TEAMS.find((t) => t.m.indexOf(n) > 0 && usable(t.m))?.m ?? null;
  if (!sup) {
    const top = CH.filter((c) => c.e === CHM[n].e && c.n !== n && POTS[c.n]).sort((a, b) => tierRank(a) - tierRank(b))[0];
    sup = top ? [top.n, n] : null;
  }
  return { main: [...main], sup: sup && [...sup] };
}

/** System build for one Trekker, as main and as support, with card art */
export function CharAuto({ n }: { n: string }) {
  useStore();
  const single = isSingle();
  const T = useMemo(() => (POTS[n] ? charTeams(n) : null), [n]);
  const bm = useBest(T?.main ?? null, single);
  const bs = useBest(T?.sup ?? null, single);
  if (!T || !bm) return <Missing m={[n]} />;
  const js = T.sup ? T.sup.indexOf(n) : -1;
  return (
    <section className="ab">
      <Head />
      <p className="tnote">
        ระบบลองทุกบิลด์ เลือกชุดที่ดาเมจทีมสูงสุด ({single ? "บอสตัวเดียว" : "ศัตรูหลายตัว"}) แล้วลองเอาการ์ดออกทีละใบ ตัวเลขเป็นค่าประมาณ ยังไม่ได้ทดสอบในเกม
      </p>
      <div className="ab-cols">
        <div className="ab-col">
          <ScoreBox best={bm} single={single} k={"c:Main:" + n} />
          <Member best={bm} j={0} sub={T.main.length > 1 ? <>ถ้าใช้เป็นตัวหลัก · ทีม {T.main.join(" / ")}</> : "ถ้าใช้เป็นตัวหลัก · คิดดาเมจตัวเดียว"} />
        </div>
        {bs && T.sup && (
          <div className="ab-col">
            <ScoreBox best={bs} single={single} k={"c:Support:" + n} />
            <Member best={bs} j={js} sub={<>ถ้าใช้เป็นซัพ · ทีม {T.sup.join(" / ")}</>} />
          </div>
        )}
      </div>
    </section>
  );
}
