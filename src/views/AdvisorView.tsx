import { ArrowRight, Calculator } from "lucide-react";
import { CH } from "@/data/characters";
import { WIKI } from "@/data/wiki";
import type { BuildRole } from "@/data/types";
import { bestOrder, scoreTeam, sourceTeamsFor, swaps, type Swap, type TeamScore } from "@/lib/advisor";
import { CALC, CCH, CHM, bossFit, isSingle, own, sysPick, tierTxt } from "@/lib/core";
import { goChar, st, update } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Rule, Slot } from "@/components/common";
import { SLOTS, TbSelects } from "@/components/team";

const setTeam = (m: string[]) => update((s) => void (s.tb = [...m]));

function ScoreBox({ s, title }: { s: TeamScore; title: string }) {
  return (
    <div className="res">
      <div className="advhead">
        <h3 className="sub" style={{ margin: 0 }}>{title}</h3>
        <span className="score">
          {s.total} <small>คะแนน</small>
        </span>
      </div>
      <div className="line" style={{ marginTop: 8 }}>
        {s.m.map((n, j) => (
          <Slot key={n} n={n} role={SLOTS[j]} miss={st.owned.length > 0 && !own(n)} note={CHM[n].e + " · " + tierTxt(CHM[n])} />
        ))}
      </div>
      <table className="ct">
        <tbody>
          {s.lines.map((l) => (
            <tr key={l.label}>
              <td>{l.label}</td>
              <td className={cn("num", l.pts < 0 && "neg")}>{l.pts > 0 ? "+" + l.pts : l.pts}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SwapRow({ x }: { x: Swap }) {
  return (
    <div className="swap">
      <span>
        เปลี่ยน <b>{x.out}</b> <ArrowRight size={14} strokeWidth={2} aria-label="เป็น" /> <b>{x.in}</b>
        <span className="small"> · {CHM[x.in].e} · {CHM[x.in].role} · Tier {tierTxt(CHM[x.in])}</span>
      </span>
      <span className="gain">+{x.gain}</span>
      <button className="mini" onClick={() => setTeam(x.score.m)}>ใช้ทีมนี้</button>
    </div>
  );
}

/** Fill empty slots with the combination that scores highest (same element as the main, owned only when marked) */
function complete(tb: string[]) {
  const main = tb[0] ? CHM[tb[0]] : CHM[tb.find(Boolean)!];
  const pool = CH.filter((c) => !tb.includes(c.n) && c.e === main.e && (!st.owned.length || own(c.n))).map((c) => c.n);
  const empty = [0, 1, 2].filter((i) => !tb[i]);
  let best: string[] = tb;
  let top = -Infinity;
  const walk = (k: number, m: string[]) => {
    if (k === empty.length) {
      const sc = scoreTeam(m).total;
      if (sc > top) [top, best] = [sc, m];
      return;
    }
    for (const n of pool)
      if (!m.includes(n)) {
        const t = [...m];
        t[empty[k]] = n;
        walk(k + 1, t);
      }
  };
  walk(0, tb);
  return best;
}

function MemberBuilds({ m }: { m: string[] }) {
  const single = isSingle();
  return (
    <div className="mb">
      {m.map((n, j) => {
        const r: BuildRole = j ? "Support" : "Main";
        const p = sysPick(n, r, single);
        const b = WIKI[n][r][p.i];
        return (
          <div className="mbr" key={n}>
            <div className="hd">
              <b>{n}</b>
              <span className="badge">{SLOTS[j]}</span>
              <span className="badge">{b.b}</span>
              <Rule>{p.how === "calc" ? "คำนวณดาเมจ" : "อ่านคำอธิบาย"}</Rule>
            </div>
            <p className="small" style={{ margin: "4px 0 8px" }}>{p.why}</p>
            <div className="bar2" style={{ margin: 0 }}>
              <button className="mini" onClick={() => goChar(n)}>ดูการ์ด Emblem และ Disc</button>
              {CALC[n] && (
                <button
                  className="mini"
                  onClick={() => {
                    update((s) => {
                      s.cc = n;
                      s.cr = r;
                      s.cm = single ? "boss" : "multi";
                    });
                    document.getElementById("calc")?.scrollIntoView({ block: "start" });
                  }}
                >
                  <Calculator size={16} strokeWidth={1.75} />
                  คำนวณดาเมจในตำแหน่งนี้
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AdvisorView() {
  const single = isSingle();
  const tb = st.tb;
  const picked = tb.filter(Boolean);
  const dup = new Set(picked).size < picked.length;

  let body: React.ReactNode = null;
  if (!picked.length) body = <p className="none">เลือกตัวละครอย่างน้อย 1 ตัว ระบบจะเติมช่องที่เหลือและบอกว่าควรจัดยังไง</p>;
  else if (dup) body = <p className="warn">เลือกตัวซ้ำกัน</p>;
  else {
    const filled = picked.length < 3 ? complete(tb) : tb;
    const ready = filled.every(Boolean) && new Set(filled).size === 3;
    if (!ready) body = <p className="none">ตัวที่คุณมีในธาตุนี้ไม่พอเติมให้ครบ 3 ช่อง</p>;
    else {
      const cur = scoreTeam(filled);
      const bo = bestOrder(filled);
      const sw = swaps(bo.m, bo.total);
      const src = sourceTeamsFor(bo.m[0]);
      const bf = bossFit(CHM[bo.m[0]].e);
      body = (
        <>
          {picked.length < 3 && (
            <div className="note2">
              <Rule>ระบบจัด</Rule> เติมช่องว่างด้วย {filled.filter((n) => !tb.includes(n)).join(", ")} (ธาตุเดียวกับตัวหลัก{st.owned.length ? " จากตัวที่คุณมี" : ""} คะแนนสูงสุด){" "}
              <button className="linkbtn" onClick={() => setTeam(filled)}>ใช้ทีมนี้</button>
            </div>
          )}
          <div className="cg" style={{ marginTop: 0 }}>
            <ScoreBox s={cur} title="ทีมที่คุณจัด" />
            {bo.total > cur.total ? (
              <div>
                <ScoreBox s={bo} title="ลำดับที่ระบบแนะนำ" />
                <p className="tnote" style={{ marginTop: -4 }}>
                  ให้ <b>{bo.m[0]}</b> เป็นตัวหลักได้คะแนนมากกว่า {bo.total - cur.total} คะแนน{" "}
                  <button className="mini" onClick={() => setTeam(bo.m)}>สลับตามนี้</button>
                </p>
              </div>
            ) : (
              <div className="res">
                <h3 className="sub" style={{ margin: 0 }}>ลำดับตำแหน่ง</h3>
                <p className="tnote">ลำดับนี้ดีที่สุดแล้วตามกฎของระบบ ไม่ต้องสลับตัวหลัก</p>
              </div>
            )}
          </div>

          <h3 className="sub">ตัวที่เปลี่ยนแล้วทีมดีขึ้น</h3>
          {sw.owned.length ? sw.owned.map((x) => <SwapRow key={x.out + x.in} x={x} />) : <p className="none">{st.owned.length ? "ไม่มีตัวที่คุณมีที่ทำให้ทีมดีขึ้น" : "ทีมนี้ได้คะแนนสูงสุดแล้วตามกฎของระบบ"}</p>}
          {sw.pull.length > 0 && (
            <>
              <div className="small" style={{ marginTop: 12 }}>ถ้าสุ่มได้ (ตัวที่คุณยังไม่มี)</div>
              {sw.pull.map((x) => <SwapRow key={x.out + x.in} x={x} />)}
            </>
          )}

          <h3 className="sub">บิลด์ของแต่ละตัวในตำแหน่งที่แนะนำ ({single ? "บอสตัวเดียว" : "ศัตรูหลายตัว"})</h3>
          <MemberBuilds m={bo.m} />

          <h3 className="sub">ทีมจากแหล่งที่ใช้ {bo.m[0]} เป็นตัวหลัก</h3>
          {src.length ? (
            src.map((t) => (
              <div className="small" key={t.m.join()}>
                {t.m.join(" · ")} <span className="tnote">({t.s})</span>{" "}
                {t.m.join("/") !== bo.m.join("/") && <button className="linkbtn" onClick={() => setTeam(t.m)}>ลองทีมนี้</button>}
              </div>
            ))
          ) : (
            <p className="none">แหล่งที่ค้นไม่มีทีมที่ใช้ {bo.m[0]} เป็นตัวหลัก</p>
          )}

          <h3 className="sub">บอสที่ธาตุ {CHM[bo.m[0]].e} ตรงจุดอ่อน</h3>
          <p className="small" style={{ margin: 0 }}>
            Boss Blitz {bf.bb.length} ตัว{bf.cur ? ` (รวมรอบปัจจุบัน ${bf.cur.n})` : ""} · A Finale Echoing {bf.fe.length} ตัว · เฟส Cataclysm {bf.ca} เฟส
          </p>
        </>
      );
    }
  }

  return (
    <section className="advisor">
      <h2 className="elh" style={{ ["--el" as string]: "var(--pink)", marginTop: 0 }}>ผู้ช่วยจัดทีม</h2>
      <p className="note2">
        เลือกตัวละครและตำแหน่งเอง ระบบจะให้คะแนนทีม บอกว่าควรสลับตัวหลักไหม และตัวไหนเปลี่ยนแล้วดีขึ้น · <Rule /> ตัวหลัก Vanguard +3 Versatile +2 Support 0 · ซัพ Support +3 Versatile +2 Vanguard +1 · Tier S +3 A +2 B +1 (มีแค่ใน Kaiden.gg +2) · ธาตุเดียวกันทั้งทีม +4 ต่างธาตุ −3 ต่อตัว · ตรงกับทีมจากแหล่ง +5 · คะแนนนี้ไม่ได้วัดดาเมจจริง {CCH.join(", ")} ดูดาเมจได้ในเครื่องคิดด้านล่าง
      </p>
      <div className="mtabs" role="group" aria-label="โหมดศัตรู">
        <button className="chip" aria-pressed={single} onClick={() => update((s) => void (s.gm = "boss"))}>บอสตัวเดียว (Boss Blitz / Finale)</button>
        <button className="chip" aria-pressed={!single} onClick={() => update((s) => void (s.gm = "multi"))}>ศัตรูหลายตัว (Cataclysm)</button>
        {picked.length > 0 && (
          <button className="mini" onClick={() => setTeam(["", "", ""])}>ล้างทีม</button>
        )}
      </div>
      <TbSelects />
      {body}
    </section>
  );
}
