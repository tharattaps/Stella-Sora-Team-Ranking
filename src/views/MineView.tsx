import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { CH } from "@/data/characters";
import { TEAMS } from "@/data/allTeams";
import type { Team } from "@/data/types";
import { CHM, best, elIdx, elOk, fillTeam, matchTeam, own, pullList, qOk, tierRank, tierTxt } from "@/lib/core";
import { goChar, st, update } from "@/lib/store";
import { Avatar, Board, OwnedSelect, Pots, Rule, Slot, toggleOwn } from "@/components/common";
import { SLOTS, TrioNotes } from "@/components/team";

function TeamLine({ t, m, tag, children }: { t: Team; m: string[]; tag: string[]; children?: ReactNode }) {
  return (
    <div className={"res el-" + t.e}>
      <div className="line">
        {m.map((n, j) => (
          <Slot key={n} n={n} role={j ? "ซัพพอร์ต" : "หลัก"} miss={!own(n)} note={tag[j] || (own(n) ? "" : "ยังไม่มี")} />
        ))}
      </div>
      <p className="tnote">
        แหล่ง: {t.s}
        {t.board ? " · มีการ์ดพร้อมเกรดในแท็บทีมแนะนำ" : ""}
      </p>
      {children}
    </div>
  );
}

function AutoMode() {
  const teams = TEAMS.filter((t) => elOk(t.e)).sort((a, b) => elIdx(a.e) - elIdx(b.e) || tierRank(CHM[a.m[0]]) - tierRank(CHM[b.m[0]]));
  const full: ReactNode[] = [];
  const one: ReactNode[] = [];
  const sys: ReactNode[] = [];
  teams.forEach((t, i) => {
    const f = fillTeam(t);
    if (!f.miss.length) full.push(<TeamLine key={i} t={t} m={f.m} tag={f.tag} />);
    else {
      if (f.miss.length === 1)
        one.push(
          <TeamLine key={i} t={t} m={f.m} tag={f.tag}>
            <p className="warn">ขาด {f.miss[0]}</p>
          </TeamLine>,
        );
      if (own(f.m[0])) {
        const m = [...f.m];
        const tag = [...f.tag];
        let ok = true;
        for (let j = 1; j < 3; j++)
          if (!own(m[j])) {
            const b = best(t.e, m)[0];
            if (!b) {
              ok = false;
              break;
            }
            tag[j] = "ระบบเติมแทน " + m[j];
            m[j] = b.n;
          }
        if (ok)
          sys.push(
            <TeamLine key={i} t={t} m={m} tag={tag}>
              <p className="tnote">
                <Rule /> เติมด้วยตัวธาตุเดียวกันที่คุณมีและมี Tier สูงสุด แหล่งไม่ได้แนะนำคู่นี้
              </p>
            </TeamLine>,
          );
      }
    }
  });
  return (
    <>
      <h3 className="sub">ทีมที่มีครบ ({full.length})</h3>
      {full.length ? full : <p className="none">ยังไม่มีทีมที่ครบ</p>}
      <h3 className="sub">ทีมที่ขาด 1 ตัว ({one.length})</h3>
      {one.length ? one : <p className="none">ไม่มี</p>}
      <h3 className="sub">ทีมที่ระบบเติมให้ ({sys.length})</h3>
      {sys.length ? sys : <p className="none">ไม่มี (ต้องมีตัวหลักของทีมนั้น และมีตัวธาตุเดียวกันพอเติม)</p>}
    </>
  );
}

function MainMode() {
  const sel = (
    <div className="sel">
      <label>
        ตัวหลัก
        <OwnedSelect value={st.main} blank="เลือกตัวหลัก" onChange={(v) => update((s) => void (s.main = v))} />
      </label>
    </div>
  );
  const n = st.main;
  if (!n || !CHM[n])
    return (
      <>
        {sel}
        <p className="none">เลือกตัวหลักก่อน</p>
      </>
    );
  const c = CHM[n];
  const asMain = TEAMS.filter((t) => t.m[0] === n);
  const asSup = TEAMS.filter((t) => t.m.indexOf(n) > 0);
  const b = best(c.e, [n]).slice(0, 2);
  return (
    <>
      {sel}
      <h3 className="sub">ทีมจากแหล่งที่ {n} เป็นตัวหลัก</h3>
      {asMain.length ? (
        asMain.map((t, i) => {
          const f = fillTeam(t);
          return (
            <TeamLine key={i} t={t} m={f.m} tag={f.tag}>
              {f.miss.length > 0 && <p className="warn">ขาด {f.miss.join(", ")}</p>}
            </TeamLine>
          );
        })
      ) : (
        <p className="none">แหล่งที่ค้นไม่มีทีมที่ใช้ตัวนี้เป็นตัวหลัก</p>
      )}
      {asSup.length > 0 && (
        <p className="tnote">
          ในแหล่ง {n} ถูกใช้เป็นซัพพอร์ตในทีมของ {asSup.map((t) => t.m[0]).join(", ")}
        </p>
      )}
      <h3 className="sub">ซัพที่ระบบเลือกจากตัวที่คุณมี</h3>
      {b.length === 2 ? (
        <div className={"res el-" + c.e}>
          <div className="line">
            <Slot n={n} role="หลัก" miss={!own(n)} />
            {b.map((x) => (
              <Slot key={x.n} n={x.n} role="ซัพพอร์ต" note={x.role + " · " + tierTxt(x)} />
            ))}
          </div>
          <p className="tnote">
            <Rule /> ธาตุเดียวกัน เรียงตาม Tier แล้วเลือก Support/Versatile ก่อน Vanguard ไม่ได้มาจากแหล่ง
          </p>
        </div>
      ) : (
        <p className="none">คุณมีตัวธาตุ {c.e} อื่นไม่ถึง 2 ตัว</p>
      )}
      <h3 className="sub">การ์ดแนะนำของ {n}</h3>
      <Pots n={n} />
    </>
  );
}

function CustomMode() {
  const sel = (
    <div className="sel">
      {SLOTS.map((l, i) => (
        <label key={l}>
          {l}
          <OwnedSelect value={st.custom[i]} blank="เลือก" onChange={(v) => update((s) => void (s.custom[i] = v))} />
        </label>
      ))}
    </div>
  );
  const m = st.custom.filter(Boolean);
  if (m.length < 3)
    return (
      <>
        {sel}
        <p className="none">เลือกให้ครบ 3 ช่อง</p>
      </>
    );
  if (new Set(m).size < 3)
    return (
      <>
        {sel}
        <p className="warn">เลือกตัวซ้ำกัน</p>
      </>
    );
  const { ex } = matchTeam(m);
  return (
    <>
      {sel}
      <div className={"res el-" + CHM[m[0]].e}>
        <div className="line">
          {m.map((n, j) => (
            <Slot key={n} n={n} role={SLOTS[j]} note={CHM[n].e + " · " + tierTxt(CHM[n])} />
          ))}
        </div>
        <TrioNotes m={m} mixMsg="แหล่งที่ค้นแนะนำทีมธาตุเดียวกันทั้งหมด" noMatch="ไม่ตรงกับทีมแนะนำที่ค้นได้" />
      </div>
      {ex && ex.board ? (
        <Board id={ex.board} />
      ) : (
        m.map((n) => (
          <div className="row" key={n}>
            <div className="rowh">
              <Avatar n={n} s={32} />
              <h3>{n}</h3>
              <span className="role">{CHM[n].role}</span>
            </div>
            <div className="rowpad">
              <Pots n={n} />
            </div>
          </div>
        ))
      )}
    </>
  );
}

function PullView() {
  if (!st.owned.length) return null;
  const L = pullList();
  return (
    <>
      <h3 className="sub">ตัวที่น่าสุ่มเก็บ (จากตัวที่คุณยังไม่มี)</h3>
      <p className="tnote">
        <Rule /> ให้คะแนนจากจำนวนทีมแนะนำที่ตัวนั้นทำให้คุณจัดได้ครบ (ทีมละ 3) บวก Tier (S = 3, A = 2, B = 1) และบวกเพิ่มถ้าคุณมีตัวธาตุเดียวกันอยู่แล้ว · ไม่ได้ดูว่าตู้ไหนเปิดอยู่ตอนนี้
      </p>
      {L.length ? (
        L.map((x) => (
          <div key={x.c.n} className={"res el-" + x.c.e}>
            <div className="line">
              <Slot n={x.c.n} role={x.c.e + " · " + x.c.role} miss note={"Tier " + tierTxt(x.c)} />
            </div>
            <ul className="cl">
              {x.done.map((t) => (
                <li key={t}>ทำให้ทีม {t} ครบ</li>
              ))}
              <li>Tier {tierTxt(x.c)}</li>
              {x.same > 0 && (
                <li>
                  คุณมีตัวธาตุ {x.c.e} อยู่แล้ว {x.same} ตัว
                </li>
              )}
              <li>
                <button className="linkbtn" onClick={() => goChar(x.c.n)}>ดูบิลด์และสกิล</button>
              </li>
            </ul>
          </div>
        ))
      ) : (
        <p className="none">ไม่มีตัวที่ช่วยทีมของคุณเพิ่ม</p>
      )}
    </>
  );
}

const MODES = [
  ["auto", "ระบบแนะนำทีม"],
  ["main", "เลือกตัวหลักเอง"],
  ["custom", "จัดทีมเองทั้ง 3 ช่อง"],
] as const;

export function MineView() {
  const list = CH.filter((c) => elOk(c.e) && qOk([c.n])).sort((a, b) => elIdx(a.e) - elIdx(b.e) || b.r - a.r || a.n.localeCompare(b.n));
  return (
    <>
      <div className="bar2">
        <b>
          มีแล้ว {st.owned.length} / {CH.length} ตัว
        </b>
        <button
          className="mini"
          onClick={() =>
            update((s) => {
              s.owned = [...new Set([...s.owned, ...list.map((c) => c.n)])];
            })
          }
        >
          เลือกทุกตัวที่แสดง
        </button>
        <button
          className="mini"
          onClick={() =>
            update((s) => {
              s.owned = [];
              s.main = "";
            })
          }
        >
          ล้างที่เลือกทั้งหมด
        </button>
      </div>
      <div className="roster">
        {list.length ? (
          list.map((c) => (
            <button key={c.n} className={"own el-" + c.e} aria-pressed={own(c.n)} onClick={() => toggleOwn(c.n)}>
              <Avatar n={c.n} s={38} />
              <span>{c.n}</span>
              <span className="ck">{own(c.n) ? <Check size={16} strokeWidth={2.5} aria-label="มี" /> : "ไม่มี"}</span>
            </button>
          ))
        ) : (
          <span className="none">ไม่พบ Trekker</span>
        )}
      </div>
      <div className="modes" role="group" aria-label="วิธีจัดทีม">
        {MODES.map(([k, l]) => (
          <button key={k} className="chip" aria-pressed={st.mode === k} onClick={() => update((s) => void (s.mode = k))}>
            {l}
          </button>
        ))}
      </div>
      {!st.owned.length && st.mode !== "custom" ? (
        <p className="none">ยังไม่ได้เลือกตัวที่มี กดที่ Trekker ด้านบนก่อน</p>
      ) : st.mode === "auto" ? (
        <AutoMode />
      ) : st.mode === "main" ? (
        <MainMode />
      ) : (
        <CustomMode />
      )}
      <PullView />
    </>
  );
}
