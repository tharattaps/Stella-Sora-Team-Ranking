import { lazy, Suspense } from "react";
import { CH } from "@/data/characters";
import { BUILDS, INFO, TAGN } from "@/data/builds";
import { TEAMS } from "@/data/allTeams";
import { WIKI } from "@/data/wiki";
import { ROLEN } from "@/data/skills";
import type { Build, BuildRole } from "@/data/types";
import { CALC, CHM, bossFit, elIdx, elOk, embItems, isSingle, onlyOwn, own, ownFirst, qOk, roleRank, sysCards, sysDiscs, sysPick, tierRank, tierTxt } from "@/lib/core";
import { goBuild, nav, st, update } from "@/lib/store";
import { Avatar, Board, Details, DiscChip, EditBar, EmbLevels, LvChip, OwnBar, OwnMark, OwnToggle, Pots, Rule, SkillBox, Stars, ThumbIf, WikiPots } from "@/components/common";
import { SLOTS, TbSelects, TrioNotes } from "@/components/team";

const AutoBuild = lazy(() => import("@/components/AutoBuild"));
const CharAuto = lazy(() => import("@/components/AutoBuild").then((x) => ({ default: x.CharAuto })));

function ModeChips() {
  const single = isSingle();
  return (
    <div className="mtabs" role="group" aria-label="โหมดศัตรู">
      <button className="chip" aria-pressed={single} onClick={() => update((s) => void (s.gm = "boss"))}>บอสตัวเดียว (Boss Blitz / Finale)</button>
      <button className="chip" aria-pressed={!single} onClick={() => update((s) => void (s.gm = "multi"))}>ศัตรูหลายตัว (Cataclysm)</button>
    </div>
  );
}

const PickBadge = ({ how }: { how: string }) => <Rule>{how === "calc" ? "คำนวณดาเมจ" : "อ่านคำอธิบาย"}</Rule>;

/** System build for one character in one role */
function RoleBlock({ n, r, single, label, embOnly }: { n: string; r: BuildRole; single: boolean; label?: string; embOnly?: boolean }) {
  const W = WIKI[n][r];
  const p = sysPick(n, r, single);
  const b = W[p.i];
  return (
    <div className="mbr">
      <div className="hd">
        {label ? (
          <>
            <Avatar n={n} s={32} />
            <b>{n}</b>
            <span className="badge">{label}</span>
            <span className="badge">{own(n) ? "มีแล้ว" : "ยังไม่มี"}</span>
          </>
        ) : (
          <b>{r === "Main" ? "ถ้าใช้เป็นตัวหลัก" : "ถ้าใช้เป็นซัพ"}</b>
        )}
        {!embOnly && (
          <>
            <span className="badge">{b.b}</span>
            <PickBadge how={p.how} />
          </>
        )}
      </div>
      {!embOnly && (
        <>
          <p className="tnote">{b.d}</p>
          <p className="small" style={{ margin: "0 0 8px" }}>{p.why}</p>
          <div className="wcs">
            {sysCards(n, r, p).map((x) => (
              <LvChip key={x.n} x={x} c={n} />
            ))}
          </div>
        </>
      )}
      <div className="small" style={{ marginTop: 8 }}>Emblem แยกตามเลเวล</div>
      <EmbLevels n={n} items={embItems(n, r, p)} sys />
    </div>
  );
}

function BossFitLine({ e, prefix }: { e: (typeof CH)[number]["e"]; prefix: string }) {
  const bf = bossFit(e);
  return (
    <>
      <p className="small" style={{ margin: 0 }}>
        {prefix}Boss Blitz {bf.bb.length} ตัว{bf.cur ? ` (รวมรอบปัจจุบัน ${bf.cur.n})` : ""} · A Finale Echoing {bf.fe.length} ตัว · เฟส Cataclysm {bf.ca} เฟส
      </p>
      {(bf.bb.length > 0 || bf.fe.length > 0) && (
        <div className="pick">
          {[...bf.bb.slice(0, 4), ...bf.fe.slice(0, 2)].map((x) => (
            <span key={x.ss + x.n} className="pill">
              {x.ss} {x.n}
            </span>
          ))}
        </div>
      )}
    </>
  );
}

function CharGuide({ n, open }: { n: string; open: boolean }) {
  const C = CHM[n];
  const single = isSingle();
  const tm = TEAMS.filter((t) => t.m.includes(n));
  const cb = BUILDS.filter((b) => b.team.some((m) => m.n === n));
  const dz = sysDiscs(C.e);
  return (
    <Details
      id={"g-" + n}
      className={"bd el-" + C.e}
      defaultOpen={open}
      summary={
        <>
          <Avatar n={n} s={40} />
          <h3>{n}</h3>
          <Stars r={C.r} />
          <span className="badge">{C.e}</span>
          <span className="badge">{C.role}</span>
          <span className="badge">Tier {tierTxt(C)}</span>
          {own(n) && <span className="badge g">มีแล้ว</span>}
          {CALC[n] && <span className="badge g">มีเครื่องคิดดาเมจ</span>}
        </>
      }
    >
      <div className="bdin">
        <div className="bar2">
          <OwnToggle n={n} />
          <span className="small">{ROLEN[C.role] || C.role}</span>
        </div>
        <SkillBox c={n} />
        <Suspense fallback={<p className="small">กำลังโหลดข้อมูลการ์ด…</p>}>
          <CharAuto n={n} />
        </Suspense>
        <h3 className="sub">Emblem ที่ระบบแนะนำ ({single ? "บอสตัวเดียว" : "ศัตรูหลายตัว"})</h3>
        <div className="mb">
          <RoleBlock n={n} r="Main" single={single} embOnly />
          <RoleBlock n={n} r="Support" single={single} embOnly />
        </div>
        <p className="tnote">
          <Rule />{" "}
          Emblem เลียนแบบรูปแบบที่พบบ่อยในบิลด์ชุมชน ไม่ได้วัดดาเมจ
        </p>
        <h3 className="sub">ทีม</h3>
        {tm.length ? (
          tm.map((t) => (
            <div className="small" key={t.m.join()}>
              {t.m.map((x, i) => (
                <span key={x}>
                  {i > 0 && " · "}
                  {x}
                  <OwnMark n={x} />
                </span>
              ))}{" "}
              <span className="tnote">({t.s})</span>
            </div>
          ))
        ) : (
          <p className="none">แหล่งที่ค้นไม่มีทีมที่ใช้ตัวนี้ ลองจับกับตัวธาตุ {C.e} ที่คุณมี (แท็บตัวที่ฉันมี)</p>
        )}
        {cb.length > 0 && (
          <>
            <div className="small" style={{ marginTop: 8 }}>บิลด์ชุมชนที่มีตัวนี้ (กดดูได้)</div>
            <div className="pick">
              {cb.map((b) => (
                <button key={b.id} className={"bk el-" + b.e} style={{ paddingLeft: 12 }} onClick={() => goBuild(b.id)}>
                  {b.name}
                </button>
              ))}
            </div>
          </>
        )}
        <h3 className="sub">เหมาะกับบอสตัวไหน</h3>
        <BossFitLine e={C.e} prefix={`ธาตุ ${C.e} ตรงจุดอ่อนของ `} />
        <h3 className="sub">Disc ธาตุเดียวกัน</h3>
        {dz.used.length > 0 && (
          <>
            <div className="small">ที่บิลด์ชุมชนธาตุ {C.e} ใช้</div>
            <div className="dl">{dz.used.map((d) => <DiscChip key={d[0]} d={d} />)}</div>
          </>
        )}
        {dz.more.length > 0 && (
          <>
            <div className="small" style={{ marginTop: 8 }}>หาได้จากร้านหรืออีเวนต์ (ระบบเลือกตามธาตุ)</div>
            <div className="dl">{dz.more.map((d) => <DiscChip key={d[0]} d={d} />)}</div>
          </>
        )}
        {!dz.used.length && !dz.more.length && <p className="none">ยังไม่พบ Disc ธาตุนี้ที่รู้วิธีได้</p>}
        <div className="small" style={{ marginTop: 12 }}>การ์ด Potential ทั้งหมด</div>
        <WikiPots c={n} />
      </div>
    </Details>
  );
}

function SysBuildView() {
  const L = CH.filter((c) => elOk(c.e) && qOk([c.n]) && (!onlyOwn() || own(c.n))).sort(
    (a, b) => ownFirst(a, b) || elIdx(a.e) - elIdx(b.e) || tierRank(a) - tierRank(b) || b.r - a.r,
  );
  const op = st.gopen && L.find((c) => c.n === st.gopen) ? st.gopen : L[0] && L[0].n;
  return (
    <>
      <ModeChips />
      <OwnBar />
      <p className="note2">
        {st.owned.length
          ? onlyOwn()
            ? `แสดงเฉพาะตัวที่คุณมี ${st.owned.length} ตัว`
            : `ตัวที่คุณมี ${st.owned.length} ตัวอยู่ด้านบน`
          : `ยังไม่ได้เลือกตัวที่มี กด "ฉันมีตัวนี้" ในการ์ดแต่ละตัว หรือไปที่แท็บตัวที่ฉันมี แล้วตัวที่มีจะขึ้นก่อน`}{" "}
        · Kaede, Leafia, Karin ใช้เครื่องคิดดาเมจ ตัวอื่นระบบอ่านคำอธิบาย (จะเพิ่มการคำนวณทีละตัว)
      </p>
      {L.length ? L.map((c) => <CharGuide key={c.n + ":" + nav.n} n={c.n} open={c.n === op} />) : <p className="none">ไม่พบ Trekker</p>}
    </>
  );
}

function TeamBuilder() {
  const single = isSingle();
  const m = st.tb.filter(Boolean);
  const head = (
    <>
      <ModeChips />
      <p className="note2">เลือกเองว่าใครเป็นตัวหลัก ใครเป็นซัพ ระบบจะวิเคราะห์บิลด์ของแต่ละคนตามบทบาทที่เลือก{st.owned.length ? " (รายชื่อมีเฉพาะตัวที่คุณมี)" : ""}</p>
      <TbSelects />
    </>
  );
  if (!m[0] || !st.tb[0])
    return (
      <>
        {head}
        <p className="none">เลือกตัวหลักก่อน ซัพเลือกทีหลังได้</p>
      </>
    );
  if (new Set(m).size < m.length)
    return (
      <>
        {head}
        <p className="warn">เลือกตัวซ้ำกัน</p>
      </>
    );
  const e = CHM[st.tb[0]].e;
  const dz = sysDiscs(e);
  const sug =
    m.length < 3
      ? CH.filter((c) => c.e === e && !m.includes(c.n) && (!st.owned.length || own(c.n)))
          .sort((a, b) => roleRank(a) - roleRank(b) || tierRank(a) - tierRank(b))
          .slice(0, 4)
      : [];
  const discs = [...dz.used, ...dz.more].slice(0, 8);
  return (
    <>
      {head}
      <TrioNotes m={m} mixMsg="ทีมแนะนำจากแหล่งที่ค้นใช้ธาตุเดียวกันทั้งทีม" />
      {m.length < 3 && <p className="tnote">ซัพที่ระบบแนะนำ (ธาตุ {e}): {sug.length ? sug.map((c) => c.n).join(", ") : "คุณไม่มีตัวธาตุนี้เพิ่ม"}</p>}
      <Suspense fallback={<p className="small">กำลังโหลดข้อมูลการ์ด…</p>}>
        <AutoBuild m={st.tb.filter(Boolean)} />
      </Suspense>
      <h3 className="sub">Emblem ที่ระบบแนะนำ</h3>
      <div className="mb">
        {st.tb.map((n, i) => (n ? <RoleBlock key={n + i} n={n} r={i ? "Support" : "Main"} single={single} label={SLOTS[i]} embOnly /> : null))}
      </div>
      <p className="tnote">
        <Rule /> Emblem เลียนแบบรูปแบบที่พบบ่อยในบิลด์ชุมชน ไม่ได้วัดดาเมจ
      </p>
      <h3 className="sub">Disc ธาตุ {e} ของตัวหลัก</h3>
      <div className="dl">{discs.length ? discs.map((d) => <DiscChip key={d[0]} d={d} />) : <span className="none">ยังไม่พบ</span>}</div>
      <h3 className="sub">บอสที่ธาตุ {e} ตรงจุดอ่อน</h3>
      <BossFitLine e={e} prefix="" />
    </>
  );
}

function BuildCard({ b, open }: { b: Build; open: boolean }) {
  return (
    <Details
      id={"b-" + b.id}
      className={"bd el-" + b.e}
      defaultOpen={open}
      summary={
        <>
          {b.team.slice(0, 3).map((m) => (
            <Avatar key={m.n} n={m.n} s={32} />
          ))}
          <h3>{b.name}</h3>
          <span className="badge">{b.e}</span>
          {b.tags.map((t) => (
            <span key={t} className="badge g">{TAGN[t]}</span>
          ))}
          {st.owned.length > 0 && (
            <span className="badge">
              {b.team.filter((m) => own(m.n)).length}/{b.team.length} ตัวที่คุณมี
            </span>
          )}
        </>
      }
    >
      <div className="bdin">
        <p className="tnote">
          ลำดับอัปสกิล = โจมตีปกติ / สกิลหลัก / สกิลซัพ / อัลติ (1 = ไม่ต้องอัป, 1+ = อัปเมื่อทำได้, ตัวเลขสูง = อัปก่อน) · เลเวลการ์ด Potential ตามแหล่งเดียวกัน: 1 = ไม่ต้องอัปเกินเลเวลแรก, 1+ = อัปเท่าที่ทำได้, 6 = อัปเต็มเสมอ · แหล่ง: {INFO}
        </p>
        {b.notes.map((x) => (
          <p className="note2" key={x}>{x}</p>
        ))}
        <div className="mb">
          {b.team.map((m) => (
            <div className="mbr" key={m.n}>
              <div className="hd">
                <Avatar n={m.n} s={36} />
                <b>{m.n}</b>
                <span className="badge">{m.r}</span>
                {m.sk && (
                  <span className="small">
                    อัปสกิล <span className="sk">{m.sk}</span>
                  </span>
                )}
                {own(m.n) && <span className="badge">มีแล้ว</span>}
              </div>
              {m.no && <p className="tnote">{m.no}</p>}
              {m.em.length ? (
                <>
                  <div className="small" style={{ marginTop: 8 }}>Emblem แยกตามเลเวล</div>
                  <EmbLevels n={m.n} items={m.em} sys={false} />
                  <div className="small" style={{ marginTop: 8 }}>ชุด affix ตามแหล่ง</div>
                  <div className="emg">
                    {m.em.map((x, i) => (
                      <div className="emc" key={i}>
                        <ThumbIf k={"e:" + b.id + ":" + m.n + ":" + i} label="Emblem" />
                        <div>
                          <span className="ix">ชุด {i + 1}</span>
                          <br />
                          {x}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="none">แหล่งไม่ได้ระบุ Emblem เป็นข้อความ</p>
              )}
              <div className="small" style={{ marginTop: 8 }}>การ์ด Potential</div>
              <Pots n={m.n} />
              <WikiPots c={m.n} />
            </div>
          ))}
        </div>
        <div className="small" style={{ marginTop: 12 }}>Disc หลักที่แนะนำ (C = ระดับ Crescendo ที่แหล่งแนะนำ)</div>
        <div className="dl">{b.discs.map((d) => <DiscChip key={d[0]} d={d} />)}</div>
        {b.board && (
          <>
            <p className="tnote">{b.bsrc}</p>
            <Board id={b.board} />
          </>
        )}
      </div>
    </Details>
  );
}

function ComBuildView() {
  const L = BUILDS.filter((b) => elOk(b.e) && qOk(b.team.map((m) => m.n).concat([b.name])))
    .map((b, i) => ({ b, i, k: b.team.filter((m) => own(m.n)).length / b.team.length }))
    .filter((x) => !onlyOwn() || x.k === 1)
    .sort((x, y) => (st.owned.length ? y.k - x.k : 0) || x.i - y.i)
    .map((x) => x.b);
  const target = nav.id.startsWith("b-") ? nav.id.slice(2) : "";
  return (
    <>
      <OwnBar />
      {st.owned.length > 0 && !onlyOwn() && <p className="note2">บิลด์ที่ใช้ตัวที่คุณมีมากที่สุดอยู่ด้านบน</p>}
      {L.length ? (
        L.map((b, i) => <BuildCard key={b.id + ":" + nav.n} b={b} open={target ? b.id === target : i === 0} />)
      ) : onlyOwn() ? (
        <p className="none">ไม่มีบิลด์ชุมชนที่คุณมีตัวครบทุกตัว ลองแท็บ "ทุก Trekker" หรือ "จัดทีมเอง"</p>
      ) : (
        <p className="none">ไม่พบบิลด์</p>
      )}
    </>
  );
}

export function BuildView() {
  const bv = st.bv === "com" || st.bv === "tb" ? st.bv : "sys";
  return (
    <>
      <EditBar />
      <div className="mtabs" role="group" aria-label="มุมมองบิลด์">
        <button className="chip" aria-pressed={bv === "sys"} onClick={() => update((s) => void (s.bv = "sys"))}>ทุก Trekker {CH.length} ตัว (ระบบแนะนำ)</button>
        <button className="chip" aria-pressed={bv === "tb"} onClick={() => update((s) => void (s.bv = "tb"))}>จัดทีมเอง (เลือกตัวหลักและซัพ)</button>
        <button className="chip" aria-pressed={bv === "com"} onClick={() => update((s) => void (s.bv = "com"))}>บิลด์จากชุมชน {BUILDS.length} บิลด์</button>
      </div>
      {bv === "com" ? <ComBuildView /> : bv === "tb" ? <TeamBuilder /> : <SysBuildView />}
    </>
  );
}
