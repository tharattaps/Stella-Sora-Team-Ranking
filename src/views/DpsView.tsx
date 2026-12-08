import { useMemo } from "react";
import { Sparkles } from "lucide-react";
import { CH } from "@/data/characters";
import { POTS } from "@/data/potentials";
import { bestBuild, cardText, cardsFor, CATS, CAT_LABEL, DPS_DEF, teamDps, type Advice, type Cat, type MemberBuild, type Role } from "@/lib/dps";
import { isSingle } from "@/lib/core";
import { st, update, useStore } from "@/lib/store";
import { Avatar, Rule } from "@/components/common";
import { CardImg } from "@/components/CardImg";

const NAMES = CH.map((c) => c.n).filter((n) => POTS[n]);
const DEF_TEAM = ["Fuyuka", "Snowish Laru", "Flora"];
const SLOT = ["ตัวหลัก (Main)", "ซัพ 1 (Support)", "ซัพ 2 (Support)"];
const CAT_VAR: Record<Cat, string> = { auto: "var(--teal)", skill: "var(--vio)", ult: "var(--pink)", mark: "var(--gold)" };
const ADV: Record<Advice, string> = { core: "แกน", "6": "อัป 6", "1+": "1+", "1": "1 พอ", none: "ไม่มีผลในระบบ" };
const KIND = ["", "แกน (Core)", "หายาก", "ทั่วไป"];

const fmt = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 0 });

function team(): string[] {
  const m = st.dps?.m;
  if (m?.length === 3 && m.every((n) => POTS[n])) return m;
  const tb = st.tb.filter((n) => POTS[n]);
  return tb.length === 3 ? tb : DEF_TEAM;
}

function Donut({ v }: { v: Record<Cat, number> }) {
  const sum = CATS.reduce((a, c) => a + v[c], 0) || 1;
  let acc = 0;
  const R = 15.915;
  return (
    <figure className="donut">
      <svg viewBox="0 0 42 42" role="img" aria-label="สัดส่วนดาเมจตามประเภท">
        <circle cx="21" cy="21" r={R} fill="none" stroke="var(--line)" strokeWidth="6" />
        {CATS.map((c) => {
          const p = (v[c] / sum) * 100;
          const el = p > 0 && <circle key={c} cx="21" cy="21" r={R} fill="none" stroke={CAT_VAR[c]} strokeWidth="6" strokeDasharray={`${p} ${100 - p}`} strokeDashoffset={25 - acc} />;
          acc += p;
          return el;
        })}
      </svg>
      <figcaption>
        {CATS.filter((c) => v[c] > 0).map((c) => (
          <span key={c}>
            <i style={{ background: CAT_VAR[c] }} />
            {CAT_LABEL[c]} {((v[c] / sum) * 100).toFixed(1)}%
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

function setBuilds(fn: (b: MemberBuild[]) => void, cur: MemberBuild[]) {
  update((s) => {
    const b = structuredClone(cur);
    fn(b);
    s.dps = { ...(s.dps || { m: team() }), b };
  });
}

/** DPS build calculator: picks branch, cores and card levels for a team, with damage by member and type. A system estimate. */
export default function DpsView() {
  useStore();
  const single = isSingle();
  const m = team();
  const ult = st.dps?.ult ?? [true, true, true];
  const best = useMemo(() => bestBuild(m, single, DPS_DEF, ult), [m.join(), single, ult.join()]);
  const saved = st.dps?.b;
  const builds = saved && saved.length === 3 && saved.every((b, j) => b.n === m[j]) ? saved : best.builds;
  const res = teamDps(builds, single);
  const edited = builds !== best.builds;
  const top = Math.max(...res.M.map((x) => x.total), 1);
  const teamCat = CATS.reduce((o, c) => ({ ...o, [c]: res.M.reduce((a, x) => a + x.byCat[c], 0) }), {} as Record<Cat, number>);
  // how much each member's potentials add to the whole team (supports mostly buff the main)
  const gain = builds.map((_, j) => {
    const off = builds.map((x, k) => (k === j ? { ...x, lv: {} } : x));
    return res.total ? ((res.total - teamDps(off, single).total) / res.total) * 100 : 0;
  });
  const nPot = builds.reduce((a, b) => a + Object.values(b.lv).filter((v) => v > 0).length, 0);
  const nLv = builds.reduce((a, b) => a + Object.values(b.lv).reduce((x, v) => x + v, 0), 0);

  const pick = (j: number, n: string) =>
    update((s) => {
      const t = [...m];
      t[j] = n;
      s.dps = { m: t, ult: s.dps?.ult };
    });

  return (
    <section className="dps">
      <p className="note2">
        <b>เครื่องคิดบิลด์นี้ระบบคิดเอง</b> อ่านค่าการ์ด Potential ทุกใบจาก gachawiki (Lv1–6) กับตัวคูณสกิลในวิกิ แล้วลองทุกแบบเพื่อหาบิลด์ที่ดาเมจรวมของทีมสูงสุด ตัวเลขเป็นเท่าของ ATK ใน 60 วินาที ไม่ได้คิด Disc, Harmony, Emblem และค่าสเตตัสจริง จำนวนครั้งที่ใช้ท่ากับเวลาบัฟทำงานเป็นค่าสมมติ ยังไม่ได้ทดสอบในเกม
      </p>

      <div className="sel">
        {m.map((n, j) => (
          <label key={j}>
            {SLOT[j]}
            <select value={n} onChange={(e) => pick(j, e.target.value)}>
              {NAMES.map((x) => (
                <option key={x} value={x} disabled={m.includes(x) && x !== n}>
                  {x} ({POTS[x].e})
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="mtabs" role="group" aria-label="โหมด">
        <button className="chip" aria-pressed={single} onClick={() => update((s) => void (s.gm = "boss"))}>บอสตัวเดียว</button>
        <button className="chip" aria-pressed={!single} onClick={() => update((s) => void (s.gm = "multi"))}>ศัตรูหลายตัว</button>
        <button className="chip go" disabled={!edited} onClick={() => update((s) => void (s.dps = { m, ult }))}>
          <Sparkles size={16} strokeWidth={1.75} />
          จัดบิลด์ที่ดีที่สุด
        </button>
      </div>

      <div className="dps-sum">
        <div className="stat">
          <span>ดาเมจรวมของทีม (× ATK / 60 วิ)</span>
          <b>{fmt(res.total)}</b>
          <small>{edited ? `${((res.total / best.res.total) * 100).toFixed(1)}% ของบิลด์ที่ระบบจัด (${fmt(best.res.total)})` : "บิลด์ที่ระบบจัดให้ ดาเมจสูงสุดในโมเดล"}</small>
        </div>
        <div className="stat">
          <span>Potential ที่เลือก</span>
          <b>{nPot} ใบ</b>
          <small>{`รวม ${nLv} เลเวล`}</small>
        </div>
        <div className="bars">
          {res.M.map((x) => (
            <div key={x.n} className="dbar">
              <span className="nm" title={`การ์ดของตัวนี้เพิ่มดาเมจทั้งทีม ${gain[res.M.indexOf(x)].toFixed(1)}%`}>{x.n}</span>
              <span className="stack" style={{ width: `${(x.total / top) * 100}%` }}>
                {CATS.map((c) => (x.byCat[c] > 0 ? <i key={c} style={{ flex: x.byCat[c], background: CAT_VAR[c] }} /> : null))}
              </span>
              <span className="v">
                {fmt(x.total)} <small>({((x.total / (res.total || 1)) * 100).toFixed(0)}%)</small>
              </span>
            </div>
          ))}
        </div>
        <Donut v={teamCat} />
      </div>

      <div className="dps-cols">
        {builds.map((b, j) => {
          const R = res.M[j];
          const role: Role = b.role;
          const br = POTS[b.n][role];
          const adv = best.builds[j].b === b.b ? best.advice[j] : {};
          const loss = best.builds[j].b === b.b ? best.loss[j] : {};
          const cards = cardsFor(b.n, role, b.b);
          return (
            <article key={b.n} className="dps-m">
              <header>
                <Avatar n={b.n} s={56} />
                <div>
                  <h3>{b.n}</h3>
                  <small>
                    {SLOT[j]} · {POTS[b.n].e}
                  </small>
                  <b>{fmt(R.total)}</b>
                  <small>{`การ์ดของตัวนี้เพิ่มดาเมจทั้งทีม ${gain[j].toFixed(1)}%`}</small>
                </div>
              </header>
              <div className="brs" role="group" aria-label="เลือกบิลด์">
                {([0, 1] as const).map((k) => (
                  <button
                    key={k}
                    className="mini"
                    aria-pressed={b.b === k}
                    title={br[k].d}
                    onClick={() =>
                      setBuilds((B) => {
                        const lv: Record<string, number> = {};
                        cardsFor(b.n, role, k).forEach((r) => (lv[r.key] = r.c.k === 1 ? 1 : (B[j].lv[r.key] ?? 6)));
                        B[j] = { ...B[j], b: k, lv };
                      }, builds)
                    }
                  >
                    {br[k].t.replace(/^.*?: /, "")}
                    {best.builds[j].b === k && <small className="rec">ระบบเลือก</small>}
                  </button>
                ))}
              </div>
              <label className="ult">
                <input
                  type="checkbox"
                  checked={b.ult}
                  onChange={(e) =>
                    update((s) => {
                      const u = [...ult];
                      u[j] = e.target.checked;
                      s.dps = { m, ult: u };
                    })
                  }
                />
                ใช้อัลติ (Use Ulti)
              </label>
              <ul className="pots">
                {cards.map((r, i) => {
                  const lv = b.lv[r.key] ?? 0;
                  const e = R.eff[r.key];
                  const a = adv[r.key];
                  const head = i === 0 || cards[i - 1].g !== r.g;
                  return (
                    <li key={r.key} className={"k" + r.c.k + (lv ? "" : " off")} title={cardText(r.c, lv || 6) + (e?.notes.length ? "\n\nระบบนับ: " + e.notes.join(" · ") : "")}>
                      {head && <span className="gh">{r.g === 2 ? "การ์ดทั่วไป (Generic)" : br[r.g].t}</span>}
                      <CardImg c={r.c} />
                      <span className="nm">
                        {r.c.n}
                        <small>
                          {KIND[r.c.k]}
                          {loss[r.key] != null && loss[r.key] > 0.01 && ` · ไม่เอาแล้วดาเมจหาย ${loss[r.key].toFixed(1)}%`}
                        </small>
                      </span>
                      {a && <span className={"adv a" + a.replace("+", "p")}>{ADV[a]}</span>}
                      {r.c.k === 1 ? (
                        <input
                          type="checkbox"
                          aria-label={r.c.n}
                          checked={lv > 0}
                          onChange={(ev) => setBuilds((B) => void (B[j].lv[r.key] = ev.target.checked ? 1 : 0), builds)}
                        />
                      ) : (
                        <select
                          aria-label={r.c.n + " Lv"}
                          value={lv}
                          onChange={(ev) => setBuilds((B) => void (B[j].lv[r.key] = +ev.target.value), builds)}
                        >
                          {[0, 1, 2, 3, 4, 5, 6].map((v) => (
                            <option key={v} value={v}>
                              {v ? "Lv" + v : "-"}
                            </option>
                          ))}
                        </select>
                      )}
                    </li>
                  );
                })}
              </ul>
              {R.none.length > 0 && (
                <p className="tnote">ระบบยังอ่านผลของการ์ดเหล่านี้เป็นดาเมจไม่ได้ (เช่น ฮีล โล่ ความเร็ว มินเนียน): {R.none.map((k) => cards.find((r) => r.key === k)?.c.n).join(", ")}</p>
              )}
            </article>
          );
        })}
      </div>

      <p className="tnote">
        <Rule /> แถบดาเมจนับเฉพาะดาเมจที่ตัวนั้นตีเอง บัฟที่ซัพให้ตัวหลัก (ATK, คริ, ศัตรูรับดาเมจเพิ่ม) ไปอยู่ในดาเมจของตัวหลัก ดูผลของซัพได้จาก "เพิ่มดาเมจทั้งทีม" · ระบบลองบิลด์ 1 กับบิลด์ 2 ของทั้ง 3 ตัว (8 แบบ) โดยใส่การ์ดแกนของบิลด์นั้นครบ การ์ดอื่น Lv6 แล้วเลือกแบบที่ดาเมจรวมสูงสุด จากนั้นลองเอาการ์ดออกทีละใบ ถ้าดาเมจทีมหาย 5% ขึ้นไป = อัป 6 · 1.5–5% = 1+ (ระบบใส่ Lv3) · ต่ำกว่า 1.5% = 1 พอ · ชี้ที่การ์ดเพื่อดูคำอธิบายตามเลเวลและสิ่งที่ระบบนับ · ค่าสมมติ: ตัวหลักคอมโบตีปกติ {DPS_DEF.am} ครั้ง สกิลหลัก {DPS_DEF.mm} ครั้ง ซัพใช้สกิล {DPS_DEF.ss} ครั้ง อัลติ 1 ครั้งต่อ 60 วิ บัฟที่มีเงื่อนไขทำงาน {DPS_DEF.up * 100}% ของเวลา คริเรท {DPS_DEF.cr}% คริดาเมจ {DPS_DEF.cd}% ศัตรู {DPS_DEF.n} ตัวในโหมดหลายตัว
      </p>
      <p className="tnote">
        ข้อมูลการ์ด:{" "}
        <a href="https://gachawiki.info/guides/stella-sora/all-potentials/" target="_blank" rel="noreferrer">
          gachawiki All Potentials Database
        </a>{" "}
        (อ่านเมื่อ 8 ธ.ค. 2026) · หน้าตาอิงจาก Stella Sora DPS Calculator ของ Maygi
      </p>
    </section>
  );
}
