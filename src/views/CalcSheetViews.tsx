import { useState } from "react";
import { ArrowDown, ArrowUp, Copy } from "lucide-react";
import { CH } from "@/data/characters";
import { WIKI } from "@/data/wiki";
import { CP, CPG } from "@/data/calcParams";
import type { BuildRole } from "@/data/types";
import { CCH, SHEETS, cState, fmt, own, runCalc, sheetData, sysGuide, type Cell, type SheetKey } from "@/lib/core";
import { st, update } from "@/lib/store";
import { cn } from "@/lib/utils";
import { EditBar, OwnBar, Rule, ThumbIf } from "@/components/common";
import { AdvisorView } from "./AdvisorView";

const CAT: Record<string, string> = { auto: "Auto Attack", skill: "Skill", ult: "Ultimate" };

export function CalcView() {
  const { P, L, k, cc, cr, single } = cState();
  const g = sysGuide(cc, cr, P, single);
  const r = runCalc(cc, cr, L, P, single);
  const W = WIKI[cc][cr];
  const tb = Math.max(g.t1, g.t2);
  const max = r.rows.reduce((a, x) => Math.max(a, x.val), 0);
  const apply = () =>
    update((s) => {
      const L2: Record<string, number> = {};
      g.cards.forEach((c) => (L2[c.n] = c.lvl));
      s.cL![k] = L2;
    });
  return (
    <>
      <AdvisorView />
      <h2 className="elh" id="calc" style={{ ["--el" as string]: "var(--teal)", marginTop: 0 }}>เครื่องคิดดาเมจ (Kaede, Leafia, Karin)</h2>
      <EditBar />
      <p className="note2">
        <b>ไกด์นี้ระบบคิดเอง ไม่ได้มาจากไกด์ผู้เล่น</b> ตัวคูณดาเมจมาจากวิกิ ส่วนจำนวนครั้งที่ใช้ท่า เวลาที่บัฟทำงาน และอัตราคริ เป็นค่าสมมติที่แก้ได้ด้านล่าง ถ้าค่าสมมติต่างจากในเกม ผลก็จะต่างไปด้วย ไม่ได้คิดดาเมจ Mark, Disc, Emblem และค่าสเตตัสจริงของตัวละคร
      </p>
      <div className="mtabs" role="group" aria-label="ตัวละคร">
        {CCH.map((c) => (
          <button key={c} className="chip" aria-pressed={cc === c} onClick={() => update((s) => void (s.cc = c))}>
            {c}
          </button>
        ))}
      </div>
      <div className="mtabs">
        {(["Main", "Support"] as BuildRole[]).map((x) => (
          <button key={x} className="chip" aria-pressed={cr === x} onClick={() => update((s) => void (s.cr = x))}>
            {x === "Main" ? "เป็นตัวหลัก (Main)" : "เป็นซัพ (Support)"}
          </button>
        ))}
        <button className="chip" aria-pressed={single} onClick={() => update((s) => void (s.cm = "boss"))}>บอสตัวเดียว (Boss Blitz / Finale)</button>
        <button className="chip" aria-pressed={!single} onClick={() => update((s) => void (s.cm = "multi"))}>ศัตรูหลายตัว (Cataclysm) ×{P.n}</button>
      </div>
      <div className="cg">
        <section className="cbox">
          <h3 className="sub">
            ไกด์ที่ระบบคิด: {cc} {cr === "Main" ? "ตัวหลัก" : "ซัพ"} · {single ? "บอสตัวเดียว" : "ศัตรูหลายตัว"}
          </h3>
          <div className="small">เทียบ 2 บิลด์ (การ์ดแกนครบ การ์ดอื่นในบิลด์และการ์ดทั่วไป Lv6 ทั้งหมด)</div>
          {(
            [
              [W[0].b, g.t1, 1],
              [W[1].b, g.t2, 2],
            ] as const
          ).map(([n, t, i]) => (
            <div key={i} className={cn("d", g.which === i && "top1")}>
              <div className="n">
                {n}
                {g.which === i && <small>ระบบเลือกบิลด์นี้</small>}
              </div>
              <div className="bar">
                <i style={{ scale: `${t / tb} 1` }} />
              </div>
              <div className="v">{fmt(t)}</div>
            </div>
          ))}
          {Math.abs(g.t1 - g.t2) / tb < 0.1 && <p className="warn">2 บิลด์ห่างกันไม่ถึง 10% ซึ่งน้อยกว่าความคลาดเคลื่อนของค่าสมมติ ควรลองทั้งสองแบบในเกม</p>}
          <p className="tnote" lang="en">{g.bdesc}</p>
          <table className="ct">
            <thead>
              <tr>
                <th>การ์ด</th>
                <th>ดาเมจหายไปถ้าไม่เอา</th>
                <th>เลเวลที่ระบบแนะนำ</th>
              </tr>
            </thead>
            <tbody>
              {g.cards.map((c) => (
                <tr key={c.n}>
                  <td>
                    <span className={"wc t" + c.t}>
                      <ThumbIf k={"p:" + c.n} label={c.n} />
                      {c.n}
                    </span>
                  </td>
                  <td className="num">{c.g > 0 ? "+" + c.g.toFixed(1) + "%" : "0%"}</td>
                  <td>{c.rec}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="tnote">
            <Rule /> ถ้าเอาการ์ดใบนั้นออกแล้วดาเมจหายไป 5% ขึ้นไป = อัปเต็ม 6 · 1.5–5% = 1+ · ต่ำกว่า 1.5% = 1 · การ์ดอัปได้สูงสุด Lv.6
          </p>
          <button className="mini" onClick={apply}>ใส่เลเวลตามไกด์นี้ลงเครื่องคิด</button>
        </section>
        <section className="cbox">
          <h3 className="sub">เครื่องคิดดาเมจ</h3>
          <div className="big">
            {fmt(r.total)} <small>เท่าของ ATK ใน 60 วิ</small>
          </div>
          <div className="small" style={{ marginBottom: 8 }}>{single ? "เป้าเดียว" : `รวมศัตรู ${P.n} ตัว (ท่าวงกว้างคูณตามจำนวนเป้า)`}</div>
          {[...r.rows]
            .sort((a, b) => b.val - a.val)
            .map((x) => (
              <div className="d" key={x.n}>
                <div className="n">
                  {x.n}
                  <small>{CAT[x.cat]}</small>
                </div>
                <div className="bar">
                  <i style={{ scale: `${x.val / max} 1` }} />
                </div>
                <div className="v">{((x.val / r.total) * 100).toFixed(1)}%</div>
              </div>
            ))}
          {r.team.length > 0 && (
            <>
              <div className="small" style={{ marginTop: 12 }}>บัฟให้ทีม (ไม่ได้รวมในดาเมจข้างบน)</div>
              <ul className="cl">{r.team.map((t) => <li key={t}>{t}</li>)}</ul>
            </>
          )}
          {r.skip.length > 0 && (
            <>
              <div className="small" style={{ marginTop: 8 }}>สิ่งที่ไม่ได้คิด หรือคิดแบบสมมติ</div>
              <ul className="cl">{r.skip.map((t) => <li key={t}>{t}</li>)}</ul>
            </>
          )}
        </section>
      </div>
      <div className="cg">
        <section className="cbox">
          <h3 className="sub">เลเวลการ์ด (0 = ไม่เอา)</h3>
          {W.map((b) => (
            <div key={b.b}>
              <div className="wph">{b.b}</div>
              <div className="lvg">
                {b.p.map(([n, t]) => (
                  <label className="lvr" key={n}>
                    <span className={"wc t" + t}>{n}</span>
                    <select value={L[n] || 0} onChange={(e) => update((s) => void (s.cL![k][n] = +e.target.value))}>
                      {(t === 1 ? [0, 1] : [0, 1, 2, 3, 4, 5, 6]).map((x) => (
                        <option key={x} value={x}>
                          {x === 0 ? "ไม่เอา" : t === 1 ? "เอา" : "Lv." + x}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            </div>
          ))}
          <button className="mini" style={{ marginTop: 12 }} onClick={() => update((s) => void (s.cL![k] = {}))}>ล้างการ์ดทั้งหมด</button>
        </section>
        <section className="cbox">
          <h3 className="sub">ค่าสมมติ (แก้ได้)</h3>
          <div className="pgrid">
            {CP[cc][cr].concat(CPG).map(([pk, l]) => (
              <label key={pk}>
                {l}
                <input
                  type="number"
                  min={0}
                  step="any"
                  defaultValue={P[pk]}
                  key={k + pk + (st.cP?.[k]?.[pk] === undefined ? ":d" : ":c")}
                  onChange={(e) => {
                    const x = parseFloat(e.target.value);
                    if (isFinite(x) && x >= 0)
                      update((s) => {
                        s.cP![k] = s.cP![k] || {};
                        s.cP![k][pk] = x;
                      });
                  }}
                />
              </label>
            ))}
          </div>
          <button className="mini" onClick={() => update((s) => void delete s.cP![k])}>คืนค่าสมมติเริ่มต้น</button>
        </section>
      </div>
    </>
  );
}

export function SheetView() {
  const [msg, setMsg] = useState("");
  const D = sheetData();
  const sh: SheetKey = st.sh && st.sh in SHEETS ? st.sh : "sum";
  const f = st.shc || "ทุกตัว";
  let rows = D[sh].filter((r) => f === "ทุกตัว" || r[0] === f || r[0] === "ทุกตัว");
  const sq = st.sq && st.sq.k === sh ? st.sq : null;
  if (sq)
    rows = [...rows].sort(
      (a, b) => (typeof a[sq.i] === "number" && typeof b[sq.i] === "number" ? (a[sq.i] as number) - (b[sq.i] as number) : String(a[sq.i]).localeCompare(String(b[sq.i]))) * sq.d,
    );
  const head = SHEETS[sh].h;
  const copy = () => {
    const all: Cell[][] = [[...head], ...rows];
    const csv = all.map((r) => r.map((c) => (/[",\n]/.test(String(c)) ? '"' + String(c).replace(/"/g, '""') + '"' : String(c))).join(",")).join("\n");
    try {
      navigator.clipboard.writeText(csv).then(
        () => setMsg("คัดลอกแล้ว " + rows.length + " แถว"),
        () => setMsg("คัดลอกไม่สำเร็จ"),
      );
    } catch {
      setMsg("คัดลอกไม่สำเร็จ");
    }
  };
  const names = ["ทุกตัว", ...CH.map((c) => c.n).sort((a, b) => (own(b) ? 1 : 0) - (own(a) ? 1 : 0) || a.localeCompare(b))];
  return (
    <>
      <OwnBar />
      <p className="note2">
        <b>ไกด์นี้ระบบคิดเอง ยังไม่ได้ทดสอบในเกม</b> ตัวที่ "คำนวณดาเมจ": ค่าความถี่เป็นค่าสมมติ (ดูแผ่น "ค่าสมมติ") กฎเลเวล ดาเมจหายไป 5% ขึ้นไป = 6, 1.5–5% = 1+, ต่ำกว่านั้น = 1 · ตัวที่ "อ่านคำอธิบาย": การ์ดแกน = เอา, ม่วงที่เพิ่มดาเมจหรือบัฟทีม = 6, ส้ม = 1+, ไม่เพิ่มดาเมจ = 1 · การ์ดอัปได้สูงสุด Lv.6 · ตัวที่คุณมีอยู่บนสุด
      </p>
      <div className="mtabs" role="group" aria-label="แผ่นงาน">
        {(Object.keys(SHEETS) as SheetKey[]).map((key) => (
          <button key={key} className="chip" aria-pressed={sh === key} onClick={() => update((s) => void (s.sh = key))}>
            {SHEETS[key].t}
          </button>
        ))}
      </div>
      <div className="mtabs">
        <label className="small">
          ตัวละคร
          <select className="select" value={f} onChange={(e) => update((s) => void (s.shc = e.target.value))}>
            {names.map((c) => (
              <option key={c} value={c}>
                {c}
                {own(c) ? " ✓" : ""}
              </option>
            ))}
          </select>
        </label>
        <button className="mini" onClick={copy}>
          <Copy size={16} strokeWidth={1.75} />
          คัดลอกเป็น CSV
        </button>
        <span className="small" role="status">{msg}</span>
      </div>
      <div className="xls">
        <table>
          <thead>
            <tr>
              <th className="rn" />
              {head.map((x, i) => (
                <th key={x} aria-sort={sq && sq.i === i ? (sq.d > 0 ? "ascending" : "descending") : undefined}>
                  <button
                    onClick={() =>
                      update((s) => {
                        s.sq = s.sq && s.sq.k === sh && s.sq.i === i ? { k: sh, i, d: -s.sq.d } : { k: sh, i, d: 1 };
                      })
                    }
                  >
                    {x}
                    {sq && sq.i === i && (sq.d > 0 ? <ArrowUp size={14} /> : <ArrowDown size={14} />)}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, j) => (
              <tr key={j}>
                <td className="rn">{j + 1}</td>
                {r.map((c, ci) => (
                  <td key={ci} className={typeof c === "number" ? "num" : undefined}>
                    {typeof c === "number" ? c.toLocaleString("en-US") : c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="tnote">{rows.length} แถว · กดหัวคอลัมน์เพื่อเรียง · ปุ่ม "คัดลอกเป็น CSV" คัดลอกตารางที่แสดงอยู่ไปวางใน Excel หรือ Google Sheets ได้</p>
    </>
  );
}
