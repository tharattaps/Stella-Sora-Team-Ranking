import { WIKI } from "@/data/wiki";
import { CP, CPG } from "@/data/calcParams";
import type { BuildRole } from "@/data/types";
import { calcState, fmt, runCalc, sysGuide } from "@/lib/core";
import { EST, estP, teamDamage, type MemberDmg } from "@/lib/teamDamage";
import { st, update } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Details, OpenHint, Rule, ThumbIf } from "@/components/common";
import { SLOTS } from "@/components/team";

const CAT: Record<string, string> = { auto: "Auto Attack", main: "Main Skill", support: "Support Skill", skill: "Skill", ult: "Ultimate" };

/** Full damage model for Kaede, Leafia, Karin: build comparison, card levels and assumptions. Same logic as the original calculator. */
function CalcMember({ ch, role, single }: { ch: string; role: BuildRole; single: boolean }) {
  const { P, L, k } = calcState(ch, role, single);
  const g = sysGuide(ch, role, P, single);
  const r = runCalc(ch, role, L, P, single);
  const W = WIKI[ch][role];
  const tb = Math.max(g.t1, g.t2);
  const apply = () =>
    update((s) => {
      const L2: Record<string, number> = {};
      g.cards.forEach((c) => (L2[c.n] = c.lvl));
      s.cL![k] = L2;
    });
  return (
    <>
      <p className="note2">
        <b>ไกด์นี้ระบบคิดเอง ไม่ได้มาจากไกด์ผู้เล่น</b> ตัวคูณดาเมจมาจากวิกิ ส่วนจำนวนครั้งที่ใช้ท่า เวลาที่บัฟทำงาน และอัตราคริ เป็นค่าสมมติที่แก้ได้ด้านล่าง ถ้าค่าสมมติต่างจากในเกม ผลก็จะต่างไปด้วย ไม่ได้คิดดาเมจ Mark, Disc, Emblem และค่าสเตตัสจริงของ Trekker
      </p>
      <div className="cg">
        <section className="cbox">
          <h3 className="sub">เทียบ 2 บิลด์ของ {ch} ({role === "Main" ? "ตัวหลัก" : "ซัพ"})</h3>
          <div className="small">การ์ดแกนครบ การ์ดอื่นในบิลด์และการ์ดทั่วไป Lv6 ทั้งหมด</div>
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
          <button className="mini" onClick={apply}>ใส่เลเวลตามไกด์นี้</button>
          {r.team.length > 0 && (
            <>
              <div className="small" style={{ marginTop: 12 }}>บัฟให้ทีม (ไม่ได้รวมในดาเมจ)</div>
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
          <button className="mini" style={{ margin: "12px 0" }} onClick={() => update((s) => void (s.cL![k] = {}))}>ล้างการ์ดทั้งหมด</button>
          <h3 className="sub">ค่าสมมติ (แก้ได้)</h3>
          <div className="pgrid">
            {CP[ch][role].concat(CPG).map(([pk, l]) => (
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

function Rows({ d }: { d: MemberDmg }) {
  const max = d.rows.reduce((a, x) => Math.max(a, x.val), 0);
  return (
    <>
      {[...d.rows]
        .sort((a, b) => b.val - a.val)
        .map((x) => (
          <div className="d" key={x.n + x.t}>
            <div className="n">
              {x.n}
              <small>
                {CAT[x.t]}
                {x.note && " · " + x.note}
              </small>
            </div>
            <div className="bar">
              <i style={{ scale: `${max ? x.val / max : 0} 1` }} />
            </div>
            <div className="v">{fmt(x.val)}</div>
          </div>
        ))}
      {d.miss.length > 0 && <p className="warn">ไม่พบตัวคูณดาเมจในข้อความสกิล {d.miss.join(", ")} (ไม่ได้นับ)</p>}
    </>
  );
}

function EstParams() {
  const P = estP();
  return (
    <div className="pgrid">
      {EST.map(([pk, l]) => (
        <label key={pk}>
          {l}
          <input
            type="number"
            min={0}
            step="any"
            defaultValue={P[pk]}
            key={pk + (st.ef?.[pk] === undefined ? ":d" : ":c")}
            onChange={(e) => {
              const x = parseFloat(e.target.value);
              if (isFinite(x) && x >= 0)
                update((s) => {
                  s.ef = s.ef || {};
                  s.ef[pk] = x;
                });
            }}
          />
        </label>
      ))}
    </div>
  );
}

/** Damage of the arranged team, with the recommended order for comparison */
export function TeamDamage({ m, alt, single }: { m: string[]; alt?: string[]; single: boolean }) {
  const T = teamDamage(m, single);
  const A = alt ? teamDamage(alt, single) : null;
  const max = T.M.reduce((a, x) => Math.max(a, x.total), 0);
  const hasEst = T.M.some((x) => x.how === "est");
  return (
    <div className="dmg">
      <div className="advhead">
        <div>
          <div className="big">
            {fmt(T.total)} <small>เท่าของ ATK ใน 60 วิ</small>
          </div>
          <div className="small">{single ? "เป้าเดียว" : `ศัตรูหลายตัว (ท่า AoE คูณตามจำนวนเป้า)`}</div>
        </div>
        {A && (
          <div className="small">
            ลำดับที่ระบบแนะนำ ({alt![0]} เป็นตัวหลัก): <b>{fmt(A.total)}</b>{" "}
            <span className={A.total >= T.total ? "gain" : "neg"}>
              {A.total >= T.total ? "+" : ""}
              {(((A.total - T.total) / (T.total || 1)) * 100).toFixed(0)}%
            </span>
          </div>
        )}
      </div>
      {T.M.map((d, j) => (
        <div className={cn("d", j === 0 && "top1")} key={d.n}>
          <div className="n">
            {d.n}
            <small>
              {SLOTS[j]} · {d.how === "calc" ? "คำนวณเต็ม (การ์ดตามไกด์)" : "ประมาณจากตัวคูณสกิล"}
            </small>
          </div>
          <div className="bar">
            <i style={{ scale: `${max ? d.total / max : 0} 1` }} />
          </div>
          <div className="v">{fmt(d.total)}</div>
        </div>
      ))}
      <p className="tnote">
        <Rule>ระบบคิด</Rule> {hasEst && "ตัวที่ \"ประมาณ\" = ตัวคูณสกิลในวิกิ × จำนวนครั้งที่สมมติไว้ ยังไม่รวมการ์ด บัฟ Mark และคริ จึงต่ำกว่าตัวที่คำนวณเต็ม เทียบกันข้ามวิธีไม่ได้ตรง ๆ · "}
        บัฟที่ให้เพื่อนร่วมทีมยังไม่ได้รวมในดาเมจ · ตัวเลขนี้ใช้เทียบการจัดทีม ไม่ใช่ดาเมจจริงในเกม
      </p>
      {T.M.map((d, j) => (
        <Details
          key={d.n + j}
          id={"dmg-" + d.n}
          className="dd"
          summary={
            <>
              <b>{d.n}</b> <span className="small">{d.how === "calc" ? "ปรับการ์ดและค่าสมมติ" : "ดูท่าที่นับ"}</span> <OpenHint label="เปิด" />
            </>
          }
        >
          <Rows d={d} />
          {d.how === "calc" && <CalcMember ch={d.n} role={j ? "Support" : "Main"} single={single} />}
        </Details>
      ))}
      {hasEst && (
        <Details id="dmg-est" className="dd" summary={<><b>ค่าสมมติของการประมาณ</b> <OpenHint label="แก้" /></>}>
          <EstParams />
          <button className="mini" onClick={() => update((s) => void delete s.ef)}>คืนค่าสมมติเริ่มต้น</button>
        </Details>
      )}
    </div>
  );
}
