import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, ImagePlus, Star } from "lucide-react";
import { CH, ELS } from "@/data/characters";
import { BOARD, POT } from "@/data/teams";
import { GW, communityBuilds, gwImg, presetBuilds, type GwUse } from "@/lib/gachawiki";
import { WIKI } from "@/data/wiki";
import { SK, SKT, KN } from "@/data/skills";
import { DSRC, SRCS, DISCALL } from "@/data/discs";
import type { BuildRole, DiscRef, GradedCard } from "@/data/types";
import { IMG, nav, requestUpload, st, update } from "@/lib/store";
import { CHM, embKind, embSplit, ini, isSingle, onlyOwn, own, potType, recSet, sysCards, sysPick, type LvCard } from "@/lib/core";
import { cn } from "@/lib/utils";
import { potIcon } from "@/data/potIcons";

export const DEL: Record<string, string> = Object.fromEntries(DISCALL.map((d) => [d.n, d.e]));

/* ---------- small pieces ---------- */

/** Uploaded picture first, then the gachawiki portrait, then initials */
export function Avatar({ n, s = 44 }: { n: string; s?: number }) {
  const c = CHM[n];
  const [bad, setBad] = useState(false);
  const src = IMG[n] || (!bad && gwImg(n));
  return (
    <span className={cn("av", c && "el-" + c.e)} style={{ ["--s" as string]: s + "px" }} aria-hidden="true">
      {src ? <img alt="" src={src} loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} /> : ini(n)}
    </span>
  );
}

export const OwnMark = ({ n }: { n: string }) => (own(n) ? <Check size={14} strokeWidth={2.5} aria-label="มีแล้ว" /> : null);

export const Rule = ({ children = "กฎของระบบ" }: { children?: ReactNode }) => <span className="rule">{children}</span>;

export function Thumb({ k, label }: { k: string; label: string }) {
  const img = IMG[k] ? <img alt="" src={IMG[k]} /> : "รูป";
  if (st.edit)
    return (
      <button
        type="button"
        className="th"
        title={label}
        aria-label={"อัปโหลดรูป " + label}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          requestUpload(k);
        }}
      >
        {img}
      </button>
    );
  return (
    <span className="th" title={label}>
      {img}
    </span>
  );
}
/** Thumbnail when a picture exists or picture mode is on; potential cards ("p:" keys) fall back to their gachawiki card art */
export function ThumbIf({ k, label, c }: { k: string; label: string; c?: string }) {
  const [bad, setBad] = useState(false);
  if (IMG[k] || st.edit) return <Thumb k={k} label={label} />;
  const nm = k.slice(2);
  const src = k.startsWith("p:") && !bad ? potIcon(nm, c) || potIcon(nm.replace(/\s+(?:Lv\.?\s*)?\d+\+?$/i, ""), c) : "";
  return src ? (
    <span className="th pi" aria-hidden="true">
      <img alt="" src={src} loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} />
    </span>
  ) : null;
}

export const SrcTag = ({ n }: { n: string }) => (DSRC[n] ? <span className={"src2 s-" + DSRC[n]}>{SRCS[DSRC[n]]}</span> : null);

export function DiscChip({ d: [n, c] }: { d: DiscRef }) {
  const e = DEL[n];
  return (
    <span className={cn("dc", e && "el-" + e)}>
      <ThumbIf k={"d:" + n} label={n} />
      {n}
      {c && <span className="cv">{c}</span>}
      <SrcTag n={n} />
    </span>
  );
}

export function EditBar() {
  return (
    <div className="bar2">
      <button className="mini" aria-pressed={!!st.edit} onClick={() => update((s) => void (s.edit = !s.edit))}>
        <ImagePlus size={16} strokeWidth={1.75} />
        {st.edit ? "เสร็จแล้ว (ปิดโหมดใส่รูป)" : "โหมดใส่รูป"}
      </button>
      <span className="small">
        {st.edit ? "กดที่กรอบสีชมพูเพื่ออัปโหลดรูปจากเกม รูปเก็บไว้ในเบราว์เซอร์นี้เท่านั้น" : "เปิดโหมดนี้เพื่อใส่รูปการ์ด Disc และ Emblem จากเกมเอง"}
      </span>
    </div>
  );
}

export function OwnBar() {
  if (!st.owned.length) return null;
  const oo = onlyOwn();
  return (
    <div className="bar2">
      <button className="mini" aria-pressed={oo} onClick={() => update((s) => void (s.onlyOwn = !oo))}>
        {oo ? (
          <>
            แสดงเฉพาะตัวที่มี <Check size={14} strokeWidth={2.5} />
          </>
        ) : (
          "แสดงทุกตัว"
        )}
      </button>
      <span className="small">{oo ? `กำลังแสดงเฉพาะตัวที่คุณมี (${st.owned.length} ตัว) กดเพื่อดูทุกตัว` : "กดเพื่อแสดงเฉพาะตัวที่คุณมี"}</span>
    </div>
  );
}

export function OwnToggle({ n }: { n: string }) {
  const o = own(n);
  return (
    <button className="mini" aria-pressed={o} onClick={() => toggleOwn(n)}>
      {o ? (
        <>
          มีแล้ว <Check size={14} strokeWidth={2.5} />
        </>
      ) : (
        "ฉันมีตัวนี้"
      )}
    </button>
  );
}

export function toggleOwn(n: string) {
  update((s) => {
    s.owned = s.owned.includes(n) ? s.owned.filter((x) => x !== n) : [...s.owned, n];
    if (!s.owned.includes(s.main)) s.main = "";
  });
}

export function Slot({ n, role, miss, note }: { n: string; role: string; miss?: boolean; note?: string }) {
  return (
    <span className={cn("slot", miss && "miss")}>
      <Avatar n={n} s={40} />
      <span>
        <b>{n}</b>
        <small>
          {role}
          {note ? " · " + note : ""}
        </small>
      </span>
    </span>
  );
}

export function Stars({ r }: { r: number }) {
  return (
    <span className="badge" aria-label={r + " ดาว"}>
      {r}
      <Star size={12} strokeWidth={2} fill="currentColor" />
    </span>
  );
}

/** Character select grouped by element. Lists only owned characters once any are marked. */
export function OwnedSelect({ value, blank, onChange, label }: { value: string; blank: string; onChange: (v: string) => void; label?: string }) {
  const L = st.owned.length ? CH.filter((c) => own(c.n)) : CH;
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>
      <option value="">{blank}</option>
      {ELS.map((e) => {
        const g = L.filter((c) => c.e === e);
        return g.length ? (
          <optgroup key={e} label={e}>
            {g.map((c) => (
              <option key={c.n} value={c.n}>
                {c.n} ({c.pg || c.kd[0] || "-"})
              </option>
            ))}
          </optgroup>
        ) : null;
      })}
    </select>
  );
}

/* ---------- details that keep their own open state ---------- */

export function Details({ id, className, defaultOpen, summary, children }: { id: string; className?: string; defaultOpen?: boolean; summary: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(!!defaultOpen);
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (nav.id === id && ref.current) {
      setOpen(true);
      ref.current.scrollIntoView({ block: "start" });
      nav.id = "";
    }
  }, [id]);
  return (
    <details ref={ref} className={className} open={open} onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}>
      <summary>{summary}</summary>
      {open && children}
    </details>
  );
}

export const OpenHint = ({ label }: { label: string }) => (
  <span className="open">
    {label}
    <ChevronDown size={16} strokeWidth={2} />
  </span>
);

/* ---------- graded card board (Maygi) ---------- */

const GRADES = ["ทั้งหมด", "S", "A", "B+", "B", "C", "Varies"];
const gc = (g: string) => ({ S: "g-S", A: "g-A", "B+": "g-Bp", B: "g-B", C: "g-C", Varies: "g-V" })[g] || "";

function Card({ p }: { p: GradedCard }) {
  const dim = st.grade !== "ทั้งหมด" && p.g !== st.grade;
  return (
    <div className={cn("c", p.col, dim && "dim")}>
      <span className="lv">{p.lv}</span>
      {p.g && <span className={"gr " + gc(p.g)}>{p.g}</span>}
      <div className="nm">{p.n}</div>
      {p.rec ? <span className="tag">แนะนำพิเศษ</span> : null}
      {p.link && <span className="lk">เชื่อมกับ {p.link}</span>}
    </div>
  );
}

export function Board({ id }: { id: string }) {
  return (
    <>
      <div className="gfil" role="group" aria-label="กรองเกรด">
        {GRADES.map((g) => (
          <button key={g} className="chip" aria-pressed={st.grade === g} onClick={() => update((s) => void (s.grade = g))}>
            {g}
          </button>
        ))}
      </div>
      {BOARD[id].map((r) => (
        <div className="row" key={r.c}>
          <div className="rowh">
            <h3>{r.c}</h3>
            <span className="role">{r.role}</span>
          </div>
          <div className="cards">
            {r.core.map((c) => (
              <div key={c} className={cn("c core", st.grade !== "ทั้งหมด" && "dim")}>
                <span className="lv">แกน</span>
                <div className="nm">{c}</div>
              </div>
            ))}
            {r.cards.map((p) => (
              <Card key={p.n} p={p} />
            ))}
          </div>
          {r.note && <p className="tnote rowpad" style={{ margin: 0 }}>{r.note}</p>}
        </div>
      ))}
      <p className="tnote">ตัวเลขมุมซ้ายบน = เลเวลและจำนวนที่ควรเก็บ · สีม่วง/ส้ม = สีการ์ดในภาพ</p>
    </>
  );
}

/* ---------- potentials ---------- */

const TYN: Record<number, string> = { 1: "แกน", 2: "ม่วง", 3: "ส้ม" };

export function LvChip({ x, c }: { x: LvCard; c?: string }) {
  return (
    <span className={"wc t" + x.t} title={KN[x.k]}>
      <ThumbIf k={"p:" + x.n} label={x.n} c={c} />
      <b>{x.lv === "แกน" ? "แกน" : "Lv " + x.lv}</b>
      {x.n}
      {x.k === "t" ? " · บัฟทีม" : x.k === "u" ? " · ไม่เพิ่มดาเมจ" : ""}
    </span>
  );
}

/** System pick shown when no source lists potentials for this character */
export function SysMini({ n, role }: { n: string; role: BuildRole }) {
  const single = isSingle();
  const p = sysPick(n, role, single);
  const b = WIKI[n][role][p.i];
  return (
    <>
      <div className="small">
        <Rule>ระบบแนะนำ</Rule> {b.b} ({role === "Main" ? "ตัวหลัก" : "ซัพ"} · {single ? "บอสตัวเดียว" : "ศัตรูหลายตัว"})
      </div>
      <div className="wcs">
        {sysCards(n, role, p).map((x) => (
          <LvChip key={x.n} x={x} c={n} />
        ))}
      </div>
    </>
  );
}

/** One build from gachawiki: core cards, then cards with their level, then general cards */
function GwChips({ n, u }: { n: string; u: GwUse }) {
  const chip = (p: string, lv: string, common?: boolean) => (
    <span key={p} className={cn("wc t" + (potType(n, p) || 0), common && "gen")}>
      <ThumbIf k={"p:" + p} label={p} c={n} />
      <b>{lv}</b>
      {p}
      {common ? " · การ์ดทั่วไป" : ""}
    </span>
  );
  return (
    <div className="wcs">
      {u.b.core.map((p) => chip(p, "แกน"))}
      {u.b.cards.map(([p, lv]) => chip(p, "Lv " + lv))}
      {u.b.common.map(([p, lv]) => chip(p, "Lv " + lv, true))}
    </div>
  );
}

const roleTh = (r: BuildRole) => (r === "Main" ? "ตัวหลัก" : "ซัพ");

/** Builds from gachawiki: the in-game System Presets, then community posts (folded) */
export function GwPots({ n, role }: { n: string; role?: BuildRole }) {
  const fit = (L: GwUse[]) => (role && L.some((x) => x.role === role) ? L.filter((x) => x.role === role) : L);
  const pre = fit(presetBuilds(n));
  const com = fit(communityBuilds(n));
  if (!pre.length && !com.length) return null;
  return (
    <div className="gwp">
      <div className="small">
        จาก{" "}
        <a href={GW.url} target="_blank" rel="noreferrer">
          gachawiki
        </a>{" "}
        (อ่านเมื่อ 8 ธ.ค. 2026)
      </div>
      <ul className="plist">
        {pre.map((u, i) => (
          <li key={"p" + i}>
            <b>System Preset ในเกม</b> <span className="small">({roleTh(u.role)} · ทีม {u.team.join(", ")})</span>
            <GwChips n={n} u={u} />
          </li>
        ))}
      </ul>
      {com.length > 0 && (
        <details className="gwc">
          <summary>บิลด์จากชุมชน ({com.length})</summary>
          <ul className="plist">
            {com.map((u, i) => (
              <li key={"c" + i}>
                <b>
                  <a href={GW.url + u.c!.u} target="_blank" rel="noreferrer" lang="en">
                    {u.c!.lang} {u.c!.d} · {u.c!.title}
                  </a>
                </b>{" "}
                <span className="small">({roleTh(u.role)} · ทีม {u.team.join(", ")})</span>
                <GwChips n={n} u={u} />
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

/** Recommended potentials from sources: the page's own list, then gachawiki. The system pick only when no source has any */
export function Pots({ n, role }: { n: string; role?: BuildRole }) {
  const L = POT[n];
  const gw = presetBuilds(n).length + communityBuilds(n).length > 0;
  if (!L) return gw ? <GwPots n={n} role={role} /> : <SysMini n={n} role={role || "Main"} />;
  return (
    <>
    <ul className="plist">
      {L.map((x) => (
        <li key={x.l}>
          <b>{x.l}</b> <span className="small">({x.s})</span>
          <div className="wcs">
            {x.p.map((p) => {
              const t = potType(n, p);
              return t ? (
                <span key={p} className={"wc t" + t}>
                  <ThumbIf k={"p:" + p} label={p} c={n} />
                  {p}
                </span>
              ) : (
                <span key={p} className={cn("pill", x.core && "core")}>
                  {p}
                </span>
              );
            })}
          </div>
        </li>
      ))}
    </ul>
    <GwPots n={n} role={role} />
    </>
  );
}

/** Every potential card of a character from the wiki */
export function WikiPots({ c, open }: { c: string; open?: boolean }) {
  const w = WIKI[c];
  if (!w) return null;
  const rs = recSet(c);
  const cnt = [...w.Main, ...w.Support].reduce((a, b) => a + b.p.length, 0);
  const sec = (lab: string, arr: typeof w.Main) => (
    <>
      <div className="wph">{lab}</div>
      {arr.map((b) => (
        <div className="wb" key={b.b}>
          <b>{b.b}</b>
          <p>{b.d || "การ์ดทั่วไป ใช้ได้ทุกบิลด์"}</p>
          <div className="wcs">
            {b.p.map(([n, t]) => (
              <span key={n} className={cn("wc t" + t, rs.has(n) && "rec")} title={TYN[t] || ""}>
                <ThumbIf k={"p:" + n} label={n} c={c} />
                {rs.has(n) && <Star size={12} strokeWidth={2} fill="currentColor" aria-label="แนะนำในไกด์" />}
                {n}
              </span>
            ))}
          </div>
        </div>
      ))}
    </>
  );
  return (
    <details className="wp" open={open}>
      <summary>
        การ์ด Potential ทั้งหมด {cnt} ใบ (จากวิกิ){rs.size ? ` · แนะนำในไกด์ ${rs.size} ใบ` : ""}
      </summary>
      <div className="wpin">
        <p className="tnote" style={{ margin: 0 }}>
          ชมพู = การ์ดแกน · ม่วงและส้ม = สีการ์ดในเกม (ตรงกับภาพ Maygi) · ดาว = มีชื่ออยู่ในไกด์ของหน้านี้ · วิกิไม่ได้บอกว่าควรอัปถึงเลเวลเท่าไหร่
        </p>
        {sec("ใช้เป็นตัวหลัก (Main)", w.Main)}
        {sec("ใช้เป็นซัพ (Support)", w.Support)}
      </div>
    </details>
  );
}

export function SkillBox({ c, open }: { c: string; open?: boolean }) {
  const L = SK[c];
  if (!L) return null;
  return (
    <details className="wp" open={open}>
      <summary>สกิลทั้ง 4 ของ {c} (ข้อความภาษาอังกฤษตามวิกิ)</summary>
      <div className="wpin" lang="en">
        {L.map((s) => (
          <div className="wb" key={s.t}>
            <b>
              <span lang="th">{SKT[s.t] || s.t}</span>: {s.n}
            </b>
            <p>{s.d}</p>
          </div>
        ))}
      </div>
    </details>
  );
}

/* ---------- emblem levels ---------- */

export function EmbLevels({ n, items, sys }: { n: string; items: string[]; sys: boolean }) {
  const { sk, cd, stt } = embSplit(items);
  const box = (lv: number, what: string, arr: string[], empty: string) => (
    <div className="emlv">
      <h4>Lv {lv}</h4>
      <div className="small">{what}</div>
      {arr.length ? (
        arr.slice(0, 4).map((x, i) => (
          <span key={x} className={"ei " + embKind(n, x)}>
            <b>{i + 1}</b> {x}
          </span>
        ))
      ) : (
        <span className="none">{empty}</span>
      )}
    </div>
  );
  return (
    <>
      <div className="emlvs">
        {box(70, "ค่าสเตตัสเท่านั้น", stt, "แหล่งไม่ได้ระบุค่าสเตตัส")}
        {box(80, "เลเวลสกิล +3 แล้วต่อด้วยค่าสเตตัส", [...sk, ...stt], "แหล่งไม่ได้ระบุ")}
        {box(90, "เลเวลการ์ด Potential +3 แล้วต่อด้วยค่าสเตตัส", [...cd, ...stt], "แหล่งไม่ได้ระบุ")}
      </div>
      <div className="legend">
        <span>
          <i style={{ background: "var(--self)" }} />
          เพิ่มดาเมจตัวเอง
        </span>
        <span>
          <i style={{ background: "var(--pink)" }} />
          ช่วยทีม (การ์ดบัฟทีม)
        </span>
        <span>
          <i style={{ background: "var(--none)" }} />
          ไม่เพิ่มดาเมจ
        </span>
        <span>ตัวเลข = ลำดับที่ควรเลือก</span>
      </div>
      <p className="tnote">
        {sys && (
          <>
            <Rule /> เลือกตามรูปแบบที่พบบ่อยในบิลด์ชุมชน ·{" "}
          </>
        )}
        แบ่งเลเวลตามภาพไกด์ Maygi: Lv 70 มีแต่ค่าสเตตัส, Lv 80 มีเลเวลสกิล +3, Lv 90 มีเลเวลการ์ด +3 · สีเป็นสีของหน้านี้ ไม่ใช่สีในเกม
      </p>
    </>
  );
}
