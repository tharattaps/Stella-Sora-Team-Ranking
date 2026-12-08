import { lazy, Suspense, type ReactNode } from "react";
import { BUILDS, INFO } from "@/data/builds";
import { DISCS, EMB } from "@/data/discs";
import type { Team } from "@/data/types";
import { st, update } from "@/lib/store";
import { CHM, embItems, isSingle, matchTeam, own, sysDiscs, sysPick, tierTxt } from "@/lib/core";
import { cn } from "@/lib/utils";
import { Avatar, Board, DiscChip, EmbLevels, OpenHint, OwnMark, OwnedSelect, Pots, Rule, Slot, Details } from "./common";

const AutoBuild = lazy(() => import("./AutoBuild"));

/* ---------- Disc + Emblem for one team ---------- */

function ShiaGear() {
  const k = st.lvl === 1 ? 2 : 3;
  const rows = [...DISCS].sort((a, b) => b[k] - a[k]);
  const max = rows[0][k];
  const emax = Math.max(...EMB.flatMap((e) => e.rows.filter((r) => r[1] != null).map((r) => r[1] as number)));
  return (
    <div className="two">
      <div>
        <h3 className="sub">Disc ที่แนะนำ (Maygi)</h3>
        <p className="small" style={{ margin: 0 }}>ค่าคือดาเมจที่เพิ่มขึ้นเมื่อใส่ Disc ลงช่องหลักหรือช่องเสริมที่ว่าง</p>
        <div className="seg" role="group" aria-label="ระดับ Disc">
          <button aria-pressed={st.lvl === 1} onClick={() => update((s) => void (s.lvl = 1))}>C1</button>
          <button aria-pressed={st.lvl !== 1} onClick={() => update((s) => void (s.lvl = 6))}>C6</button>
        </div>
        {rows.map((d, i) => (
          <div key={d[0]} className={cn("d", i === 0 && "top1")}>
            <div className="n">
              {d[0]}
              <small>{d[1]}</small>
            </div>
            <div className="bar">
              <i style={{ scale: `${d[k] / max} 1` }} />
            </div>
            <div className="v">{d[k].toFixed(1)}%</div>
          </div>
        ))}
      </div>
      <div>
        <h3 className="sub">Emblem ตามเลเวล (Maygi)</h3>
        <div className="legend">
          <span><i style={{ background: "var(--self)" }} />ดาเมจตัวเองเพิ่ม</span>
          <span><i style={{ background: "var(--pink)" }} />ดาเมจทีมเพิ่ม</span>
        </div>
        <div className="em">
          {EMB.map((e) => (
            <div className="lvbox" key={e.lv}>
              <h3>{e.lv}</h3>
              {e.rows.map((r) =>
                r[1] == null ? (
                  <div key={r[0]} className="e see">{r[0]}</div>
                ) : (
                  <div key={r[0]} className={"e " + r[2]}>
                    <span>{r[0]}</span>
                    <span className="v">{r[1].toFixed(2)}%</span>
                    <div className="bar">
                      <i style={{ scale: `${r[1] / emax} 1` }} />
                    </div>
                  </div>
                ),
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TeamGear({ t, m }: { t: Team; m: string[] }) {
  const single = isSingle();
  if (t.board === "shia" && m.join("/") === t.m.join("/"))
    return (
      <>
        <h3 className="sub">Disc และ Emblem ของทีมนี้</h3>
        <ShiaGear />
      </>
    );
  const cb = BUILDS.find((b) => b.team[0].n === m[0] && m.slice(1).every((x) => b.team.some((y) => y.n === x))) || BUILDS.find((b) => b.team[0].n === m[0]);
  const e = CHM[m[0]].e;
  const dz = sysDiscs(e);
  const sysList = [...dz.used, ...dz.more].slice(0, 8);
  return (
    <>
      <h3 className="sub">Disc ของทีมนี้</h3>
      {cb ? (
        <>
          <p className="tnote">
            จากบิลด์ชุมชน "{cb.name}" ({INFO})
            {cb.team.map((x) => x.n).join("/") !== m.join("/") ? " · สมาชิกในบิลด์นั้น: " + cb.team.map((x) => x.n).join(", ") : ""}
          </p>
          <div className="dl">{cb.discs.map((d) => <DiscChip key={d[0]} d={d} />)}</div>
        </>
      ) : (
        <>
          <p className="tnote">
            <Rule /> ยังไม่มีบิลด์ชุมชนของตัวหลัก {m[0]} ระบบเลือก Disc ธาตุ {e} ให้ ยังไม่ได้วัดดาเมจ
          </p>
          <div className="dl">{sysList.length ? sysList.map((d) => <DiscChip key={d[0]} d={d} />) : <span className="none">ยังไม่พบ Disc ธาตุนี้</span>}</div>
        </>
      )}
      <h3 className="sub">Emblem ของแต่ละตัว</h3>
      <div className="mb">
        {m.map((n, j) => {
          const r = j ? "Support" : "Main";
          const x = cb && cb.team.find((y) => y.n === n);
          return (
            <div className="mbr" key={n}>
              <div className="hd">
                <Avatar n={n} s={32} />
                <b>{n}</b>
                <span className="badge">{j ? "ซัพ" : "ตัวหลัก"}</span>
              </div>
              {x && x.em.length ? (
                <>
                  <div className="small">จากบิลด์ชุมชน</div>
                  <EmbLevels n={n} items={x.em} sys={false} />
                </>
              ) : (
                <EmbLevels n={n} items={embItems(n, r, sysPick(n, r, single))} sys />
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

/* ---------- team body: card boards per member, then gear ---------- */

export function TeamBody({ t, m, same }: { t: Team; m: string[]; same: boolean }) {
  return (
    <>
      {t.board && same ? (
        <Board id={t.board} />
      ) : (
        m.map((n, j) => (
          <div className="row" key={n}>
            <div className="rowh">
              <h3>{n}</h3>
              <span className="role">
                {j ? "ซัพ" : "ตัวหลัก"} · {CHM[n].role}
              </span>
            </div>
            <div className="rowpad">
              <Pots n={n} role={j ? "Support" : "Main"} />
            </div>
          </div>
        ))
      )}
      <div className="gearbox">
        <TeamGear t={t} m={m} />
      </div>
    </>
  );
}

/** One ranked team row that opens into its card board */
export function TeamBox({ t, m, k, id, sys, defaultOpen }: { t: Team; m: string[]; k: number; id: string; sys: boolean; defaultOpen?: boolean }) {
  const same = m.join("/") === t.m.join("/");
  return (
    <Details
      id={id}
      className={"team el-" + t.e}
      defaultOpen={defaultOpen}
      summary={
        <>
          <span className="rk">{k + 1}</span>
          <div>
            <div className="mem">
              {m.map((n, j) => (
                <span className="who" key={n}>
                  <Avatar n={n} s={36} />
                  <span>
                    <b>
                      {n}
                      <OwnMark n={n} />
                    </b>
                    <br />
                    <span>
                      {j === 0 ? "หลัก" : "ซัพพอร์ต"} · {tierTxt(CHM[n])}
                    </span>
                  </span>
                </span>
              ))}
            </div>
            <div className="meta">
              {t.board && same && <span className="badge g">มีการ์ดพร้อมเกรด</span>}
              {sys ? <Rule>ระบบจัด</Rule> : <span className="badge">แหล่ง: {t.s}</span>}
              {!same && !sys && <span className="badge">ใช้ตัวสำรองตามแหล่ง</span>}
            </div>
          </div>
          <OpenHint label="ดูการ์ด" />
        </>
      }
    >
      <div className="tbody">
        {sys ? (
          <p className="tnote">
            <Rule /> ตัวหลักคนนี้ + ซัพธาตุเดียวกัน 2 ตัว เลือก Support/Versatile ก่อน แล้วเรียงตาม Tier แหล่งไม่ได้แนะนำทีมนี้ การ์ดระบบเลือกจากคำอธิบายในวิกิ
          </p>
        ) : (
          <>
            {t.note && <p className="tnote">{t.note}</p>}
            {t.links && (
              <ul className="tnote srcl">
                {t.links.map(([l, u]) => (
                  <li key={u}>
                    <a href={u} target="_blank" rel="noreferrer">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
        <TeamBody t={t} m={m} same={same} />
      </div>
    </Details>
  );
}

/** Warnings for a hand-picked trio (mixed elements, Otoha rule, match with sources) */
export function TrioNotes({ m, mixMsg, noMatch }: { m: string[]; mixMsg: string; noMatch?: string }) {
  const els = [...new Set(m.map((n) => CHM[n].e))];
  const { ex, sm } = matchTeam(m);
  const out: ReactNode[] = [];
  if (els.length > 1) out.push(<p key="mix" className="warn">ทีมนี้มีหลายธาตุ ({els.join(", ")}) {mixMsg}</p>);
  if (m.includes("Otoha") && els.length > 1) out.push(<p key="oto" className="warn">Kaiden.gg ระบุว่า Otoha ต้องใช้ทีมธาตุมืดทั้ง 3 ตัว</p>);
  if (ex) out.push(<p key="ex" className="tnote">ตรงกับทีมแนะนำจาก {ex.s}</p>);
  else if (sm) out.push(<p key="sm" className="warn">แหล่ง ({sm.s}) ใช้ {sm.m[0]} เป็นตัวหลัก</p>);
  else if (noMatch) out.push(<p key="no" className="tnote">{noMatch}</p>);
  return <>{out}</>;
}

const SLOTS = ["ตัวหลัก", "ซัพพอร์ต 1", "ซัพพอร์ต 2"];

/** "จัดทีมเอง" box at the top of the team tab */
export function TeamPicker() {
  const m = st.tb;
  let body: ReactNode;
  if (m.some((x) => !x)) body = <p className="none">เลือกให้ครบ 3 ช่อง</p>;
  else if (new Set(m).size < 3) body = <p className="warn">เลือกตัวซ้ำกัน</p>;
  else {
    const { ex } = matchTeam(m);
    const t: Team = ex || { e: CHM[m[0]].e, m: [...m], s: "", note: "" };
    body = (
      <>
        <TrioNotes m={m} mixMsg="ทีมแนะนำจากแหล่งที่ค้นใช้ธาตุเดียวกันทั้งทีม" noMatch="ไม่ตรงกับทีมจากแหล่ง การ์ดของตัวที่ไม่มีในแหล่งมาจากระบบแนะนำ" />
        <div className={"res el-" + CHM[m[0]].e}>
          <div className="line">
            {m.map((n, j) => (
              <Slot key={n} n={n} role={SLOTS[j]} miss={!own(n)} note={CHM[n].e + " · " + tierTxt(CHM[n])} />
            ))}
          </div>
        </div>
        <Suspense fallback={<p className="small">กำลังโหลดข้อมูลการ์ด…</p>}>
          <AutoBuild m={m} />
        </Suspense>
        <div className="gearbox">
          <TeamGear t={t} m={m} />
        </div>
        <details className="wp">
          <summary>การ์ดตามแหล่งและไกด์ของแต่ละตัว</summary>
          <div className="wpin">
            {t.board ? (
              <Board id={t.board} />
            ) : (
              m.map((n, j) => (
                <div className="row" key={n}>
                  <div className="rowh">
                    <h3>{n}</h3>
                    <span className="role">
                      {j ? "ซัพ" : "ตัวหลัก"} · {CHM[n].role}
                    </span>
                  </div>
                  <div className="rowpad">
                    <Pots n={n} role={j ? "Support" : "Main"} />
                  </div>
                </div>
              ))
            )}
          </div>
        </details>
      </>
    );
  }
  return (
    <Details
      id="pick"
      className="team picker"
      defaultOpen={!!st.tb[0]}
      summary={
        <>
          <span className="rk" aria-hidden="true">+</span>
          <div>
            <b className="who" style={{ font: '500 18px "Kanit", sans-serif' }}>จัดทีมเอง</b>
            <div className="small">
              เลือก Trekker 3 ตัวและตำแหน่งเอง แล้วให้ระบบจัดการ์ด Potential, Disc และ Emblem ให้ในที่เดียว{st.owned.length ? " (รายชื่อมีเฉพาะตัวที่คุณมี)" : ""}
            </div>
          </div>
          <OpenHint label="เปิด/ปิด" />
        </>
      }
    >
      <div className="tbody">
        <TbSelects />
        {body}
      </div>
    </Details>
  );
}

export function TbSelects() {
  return (
    <div className="sel">
      {SLOTS.map((l, i) => (
        <label key={l}>
          {l}
          <OwnedSelect value={st.tb[i]} blank="เลือก" onChange={(v) => update((s) => void (s.tb[i] = v))} />
        </label>
      ))}
    </div>
  );
}

export { SLOTS };
