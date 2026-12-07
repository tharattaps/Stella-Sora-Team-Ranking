import { Check } from "lucide-react";
import { CH } from "@/data/characters";
import { BUILDS, INFO } from "@/data/builds";
import { BOSSBB, BOSSFE, CATA, CUR, CURNOTE, EVID, MODEN, MODENOTE } from "@/data/boss";
import { DISCALL, DSRC, SRCN } from "@/data/discs";
import type { Build, BossMode } from "@/data/types";
import { elOk, onlyOwn, own, ownFirst, qOk, tierRank } from "@/lib/core";
import { goBuild, goChar, st, update } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Avatar, EditBar, OwnBar, Rule, Thumb } from "@/components/common";

const fitB = (w: string[], r: string[]) => BUILDS.filter((b) => w.includes(b.e) && !r.includes(b.e));
const oc = (b: Build) => b.team.filter((m) => own(m.n)).length / b.team.length;

export function BossView() {
  const md: BossMode = st.bm || "bb";
  const list = md === "bb" ? BOSSBB : md === "fe" ? BOSSFE : CATA;
  const want = md === "cata" ? ["aoe"] : ["single", "bbfe", "fe"];
  const wants = (b: Build) => want.some((t) => b.tags.includes(t));
  return (
    <>
      <OwnBar />
      <div className="mtabs" role="group" aria-label="โหมด">
        {(["bb", "fe", "cata"] as BossMode[]).map((k) => (
          <button key={k} className="chip" aria-pressed={md === k} onClick={() => update((s) => void (s.bm = k))}>
            {MODEN[k]}
          </button>
        ))}
      </div>
      <p className="note2">{MODENOTE[md]}</p>
      <h3 className="sub">ผลคะแนนจริงที่พบ</h3>
      {EVID[md].map((x) => (
        <div className="ev" key={x.u}>
          <b>{x.t}</b>
          <br />
          {x.d} · <a href={x.u} target="_blank" rel="noreferrer">ดูคลิป</a>
        </div>
      ))}
      <h3 className="sub">{md === "cata" ? "เฟสในระดับ Catastrophe" : "บอสแต่ละรอบ (ใหม่สุดอยู่บน)"}</h3>
      <p className="tnote">
        <Rule /> บิลด์ที่แสดงคือบิลด์ที่ธาตุตรงจุดอ่อนของบอสและไม่ใช่ธาตุที่บอสต้าน กรอบเข้มคือบิลด์ที่แหล่งบอกว่าเหมาะกับโหมดนี้ ({md === "cata" ? "ศัตรูหลายตัว" : "บอสตัวเดียว"}) กดที่ชื่อบิลด์เพื่อดูรายละเอียด
      </p>
      {list
        .filter((x) => x.w.some(elOk) || st.el === "all")
        .map((x, i) => {
          const fb = fitB(x.w, x.r)
            .filter((b) => elOk(b.e) && (!onlyOwn() || oc(b) === 1))
            .sort((a, b) => (st.owned.length ? oc(b) - oc(a) : 0) || (wants(b) ? 1 : 0) - (wants(a) ? 1 : 0));
          const fc = CH.filter((c) => x.w.includes(c.e) && !x.r.includes(c.e) && elOk(c.e) && (!onlyOwn() || own(c.n)))
            .sort((a, b) => ownFirst(a, b) || tierRank(a) - tierRank(b))
            .slice(0, 10);
          const cur = !!CUR[md] && x.ss === CUR[md];
          return (
            <div key={x.ss + x.n + i} className={cn("boss", cur && "cur")}>
              <div className="ss">
                {x.ss}
                {cur && (
                  <>
                    {" · "}
                    <b style={{ color: "var(--pink-ink)" }}>{CURNOTE[md]}</b>
                  </>
                )}
              </div>
              <h3>{x.n}</h3>
              <div>
                แพ้ธาตุ:{" "}
                {x.w.map((e) => (
                  <span key={e} className={"elc el-" + e}>{e}</span>
                ))}
                {x.r.length ? (
                  <>
                    {" · ต้าน: "}
                    {x.r.map((e) => (
                      <span key={e} className={"elc resist el-" + e}>{e}</span>
                    ))}
                  </>
                ) : (
                  " · ไม่มีธาตุที่ต้าน"
                )}
              </div>
              <div className="pick">
                {fb.length ? (
                  fb.map((b) => (
                    <button key={b.id} className={cn("bk el-" + b.e, wants(b) && "tagged")} onClick={() => goBuild(b.id)}>
                      {b.team.slice(0, 3).map((m) => (
                        <Avatar key={m.n} n={m.n} s={22} />
                      ))}
                      {b.name}
                    </button>
                  ))
                ) : (
                  <span className="none">ยังไม่มีบิลด์ของธาตุที่ตรง</span>
                )}
              </div>
              {fc.length > 0 && (
                <>
                  <div className="small" style={{ marginTop: 8 }}>
                    Trekker ธาตุที่ตรง{st.owned.length ? " (ตัวที่คุณมีขึ้นก่อน)" : ""} กดเพื่อดูบิลด์ระบบ
                  </div>
                  <div className="pick">
                    {fc.map((c) => (
                      <button key={c.n} className={cn("bk el-" + c.e, own(c.n) && "tagged")} onClick={() => goChar(c.n)}>
                        <Avatar n={c.n} s={22} />
                        {c.n}
                        {own(c.n) && <Check size={14} strokeWidth={2.5} aria-label="มีแล้ว" />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          );
        })}
    </>
  );
}

const DFIL = [
  ["all", "ทั้งหมด"],
  ["cata", "ร้าน Cataclysm"],
  ["finale", "ร้าน Finale"],
  ["event", "อีเวนต์"],
  ["limited", "ลิมิเต็ด"],
  ["standard", "ถาวร"],
  ["bp", "Battle Pass"],
  ["none", "ยังไม่ทราบวิธีได้"],
];

export function DiscView() {
  const f = st.df || "all";
  const L = DISCALL.filter(
    (d) => (!d.e || elOk(d.e) || st.el === "all") && (st.el === "all" || d.e === st.el) && qOk([d.n]) && (f === "all" || DSRC[d.n] === f || (f === "none" && !DSRC[d.n])),
  );
  const used = (n: string) => BUILDS.filter((b) => b.discs.some((d) => d[0] === n)).map((b) => b.name.split(" ·")[0]);
  return (
    <>
      <EditBar />
      <p className="note2">กฎระดับ C จาก {INFO}: Disc ลิมิเต็ด ถาวร และร้าน Finale ใช้ที่ C1 ได้ ส่วน Disc ร้าน Cataclysm และ Disc อีเวนต์แนะนำให้ทำถึง C6</p>
      <p className="note2">
        ตั้งแต่ v2.0 ใช้ Share Certificate แลก Disc 5★ ของอีเวนต์ลิมิเต็ดที่ผ่านไปแล้วได้ใน Journey Recap แลกได้สูงสุด 5 ครั้งต่อแผ่น แต่แผ่นที่มีอยู่แล้วแลกไม่ได้ (Kaiden.gg) · Disc ที่ติดป้าย "ถาวร" คือ Disc ในตู้ Memories Rewind · ประกาศทางการ v2.2 เรียก Disc ร้านอีเวนต์ว่า "Welcome Home" แต่ใน wiki มีชื่อ "Welcome Back" (Ignis) ผมยืนยันไม่ได้ว่าเป็นแผ่นเดียวกัน
      </p>
      <div className="mtabs" role="group" aria-label="กรองวิธีได้">
        {DFIL.map(([k, l]) => (
          <button key={k} className="chip" aria-pressed={f === k} onClick={() => update((s) => void (s.df = k))}>
            {l}
          </button>
        ))}
      </div>
      <div className="dgrid">
        {L.length ? (
          L.map((d) => {
            const u = used(d.n);
            return (
              <div key={d.n} className={cn("dg", d.e && "el-" + d.e)}>
                <Thumb k={"d:" + d.n} label={d.n} />
                <div>
                  <b>{d.n}</b>
                  <small>
                    {d.e || "ไม่มีธาตุ"}
                    {DSRC[d.n] ? " · " + SRCN[DSRC[d.n]] : ""}
                  </small>
                  {u.length > 0 && <small>ใช้ใน: {u.join(", ")}</small>}
                </div>
              </div>
            );
          })
        ) : (
          <p className="none">ไม่พบ</p>
        )}
      </div>
    </>
  );
}
