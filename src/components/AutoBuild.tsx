import { useMemo, useState } from "react";
import { POTS, POT_IMG, type PotCard } from "@/data/potentials";
import { bestBuild, cardText, cardsFor, DPS_DEF, type Advice } from "@/lib/dps";
import { CHM, isSingle } from "@/lib/core";
import { update, useStore } from "@/lib/store";
import { Avatar, Rule } from "./common";

const GROUPS: [Advice, string, string][] = [
  ["core", "การ์ดแกน · เลือกใบนี้", "แกน"],
  ["6", "อัปถึง Lv 6 · ดาเมจหายเกิน 5% ถ้าไม่เอา", "Lv 6"],
  ["1+", "อัปบ้าง · ระบบตั้งไว้ Lv 3", "Lv 3"],
  ["1", "Lv 1 ก็พอ", "Lv 1"],
];
const KIND = ["", "แกน", "หายาก", "ทั่วไป"];

function CardImg({ c }: { c: PotCard }) {
  const [bad, setBad] = useState(false);
  return (
    <span className={"pc-img k" + c.k} aria-hidden="true">
      {!bad && <img alt="" src={POT_IMG + c.i + ".webp"} width={64} height={64} loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} />}
    </span>
  );
}

/** System build for a hand-picked trio: branch per member, then which potential cards to take and to what level, with card art */
export default function AutoBuild({ m }: { m: string[] }) {
  useStore();
  const single = isSingle();
  const ok = m.every((n) => POTS[n]);
  const best = useMemo(() => (ok ? bestBuild(m, single, DPS_DEF) : null), [m.join(), single, ok]);
  if (!best) return <p className="tnote">ยังไม่มีข้อมูลการ์ดของ {m.filter((n) => !POTS[n]).join(", ")} ระบบจึงจัดบิลด์ให้ไม่ได้</p>;
  return (
    <section className="ab">
      <h3 className="sub">
        บิลด์ที่ระบบจัดให้ <Rule>ระบบคิดเอง</Rule>
      </h3>
      <p className="tnote">
        ระบบลองทุกบิลด์ของทั้ง 3 ตัว เลือกชุดที่ดาเมจทีมสูงสุด ({single ? "บอสตัวเดียว" : "ศัตรูหลายตัว"}) แล้วลองเอาการ์ดออกทีละใบเพื่อดูว่าดาเมจหายเท่าไหร่ ตัวเลขเป็นค่าประมาณ ยังไม่ได้ทดสอบในเกม เอาเมาส์ชี้การ์ดเพื่อดูคำอธิบาย
      </p>
      <div className="ab-cols">
        {best.builds.map((b, j) => {
          const br = POTS[b.n][b.role][b.b];
          const refs = cardsFor(b.n, b.role, b.b);
          const skip = refs.filter((r) => best.advice[j][r.key] === "none");
          return (
            <div className="ab-m" key={b.n}>
              <div className="hd">
                <Avatar n={b.n} s={36} />
                <span>
                  <b>{b.n}</b>
                  <small>
                    {j ? "ซัพ" : "ตัวหลัก"} · {CHM[b.n]?.e}
                  </small>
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
        })}
      </div>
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
    </section>
  );
}
