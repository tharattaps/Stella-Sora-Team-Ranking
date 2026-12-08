import { ArrowDown, ArrowUp } from "lucide-react";
import { CH } from "@/data/characters";
import { SHEETS, own, sheetData, type SheetKey } from "@/lib/core";
import { st, update } from "@/lib/store";
import { OwnBar } from "@/components/common";
import { AdvisorView } from "./AdvisorView";
import { DamageRank } from "./DamageRank";

/** The advisor now holds the damage calculator (Kaede, Leafia, Karin) per team member */
export function CalcView() {
  return <AdvisorView />;
}

export function SheetView() {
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
  const names = ["ทุกตัว", ...CH.map((c) => c.n).sort((a, b) => (own(b) ? 1 : 0) - (own(a) ? 1 : 0) || a.localeCompare(b))];
  return (
    <>
      <OwnBar />
      <DamageRank />
      <h2 className="elh">ตารางข้อมูล</h2>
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
          Trekker
          <select className="select" value={f} onChange={(e) => update((s) => void (s.shc = e.target.value))}>
            {names.map((c) => (
              <option key={c} value={c}>
                {c}
                {own(c) ? " ✓" : ""}
              </option>
            ))}
          </select>
        </label>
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
      <p className="tnote">{rows.length} แถว · กดหัวคอลัมน์เพื่อเรียง</p>
    </>
  );
}
