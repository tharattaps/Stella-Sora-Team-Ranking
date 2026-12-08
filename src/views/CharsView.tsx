import { lazy, Suspense } from "react";
import { CH, NOTE, ODD, PGRAW } from "@/data/characters";
import { TEAMS } from "@/data/allTeams";
import { CHM, elIdx, elOk, qOk, tierRank, tierTxt } from "@/lib/core";
import { IMG, goChar, requestUpload, setImage, st } from "@/lib/store";
import { Avatar, Details, EditBar, OpenHint, OwnToggle, Pots, SkillBox, Stars, WikiPots } from "@/components/common";

const CharAuto = lazy(() => import("@/components/AutoBuild").then((x) => ({ default: x.CharAuto })));

export function CharsView() {
  const list = CH.filter((c) => elOk(c.e) && qOk([c.n])).sort((a, b) => elIdx(a.e) - elIdx(b.e) || tierRank(a) - tierRank(b) || b.r - a.r);
  return (
    <>
      <EditBar />
      {list.length ? (
        <div className="grid">
          {list.map((c) => {
            const tm = TEAMS.filter((t) => t.m.includes(c.n));
            return (
              <article key={c.n} className={"ch el-" + c.e}>
                <div className="chtop">
                  <Avatar n={c.n} s={64} />
                  <div>
                    <h3>{c.n}</h3>
                    <div className="imgbtn">
                      <button className="mini" onClick={() => requestUpload(c.n)}>{IMG[c.n] ? "เปลี่ยนรูป" : "อัปโหลดรูป"}</button>
                      {IMG[c.n] && <button className="mini" onClick={() => setImage(c.n, null)}>ลบรูป</button>}
                      <OwnToggle n={c.n} />
                    </div>
                  </div>
                </div>
                <div className="meta">
                  <Stars r={c.r} />
                  <span className="badge">{c.e}</span>
                  <span className="badge">{c.role}</span>
                  <span className="badge">Tier {tierTxt(c)}</span>
                </div>
                {NOTE[c.n] && <p className="tnote" style={{ margin: 0 }}>{NOTE[c.n]}</p>}
                <div className="lab">ทีมที่แนะนำ</div>
                {tm.length ? (
                  <ul>{tm.map((t) => <li key={t.m.join()}>{t.m.join(" · ")}</li>)}</ul>
                ) : (
                  <span className="none">ยังไม่พบทีมจากแหล่งที่ค้น</span>
                )}
                <div className="lab">สกิล</div>
                <SkillBox c={c.n} />
                <p style={{ margin: "8px 0" }}>
                  <button className="mini" onClick={() => goChar(c.n)}>ดูบิลด์ที่ระบบแนะนำ</button>
                </p>
                <Details id={"ca-" + c.n} className="wp ca" summary={<>บิลด์ที่ระบบจัด พร้อมภาพการ์ด <OpenHint label="" /></>}>
                  <Suspense fallback={<p className="small">กำลังโหลดข้อมูลการ์ด…</p>}>
                    <CharAuto n={c.n} />
                  </Suspense>
                </Details>
                <div className="lab">การ์ดแนะนำ</div>
                <Pots n={c.n} />
                <WikiPots c={c.n} />
              </article>
            );
          })}
        </div>
      ) : (
        <p className="none">ไม่พบ Trekker</p>
      )}
    </>
  );
}

const TIERCOL: Record<string, string> = { S: "#7c3aed", A: "#d97706", B: "#2563eb" };

export function TierView() {
  const nm = (n: string, i: number) => {
    const c = CHM[n] || (n === "Kaeda" ? CHM.Kaede : null);
    if (c && !elOk(c.e)) return null;
    if (!c && st.el !== "all") return null;
    if (!qOk([n])) return null;
    return (
      <span key={n + i} className={"nm2 " + (c ? "el-" + c.e : "odd")}>
        {n}
        {ODD[n] && <small> {ODD[n]}</small>}
        {n === "Fuyuka" && <small> ซ้ำทั้ง S และ A</small>}
      </span>
    );
  };
  const miss = CH.filter((c) => !c.pg && elOk(c.e) && qOk([c.n]));
  return (
    <>
      {Object.entries(PGRAW).map(([t, arr]) => {
        const names = arr.map(nm).filter(Boolean);
        return (
          <div className="tl" key={t}>
            <div className="t" style={{ background: TIERCOL[t] }}>{t}</div>
            <div className="names">{names.length ? names : <span className="none">ไม่มีในธาตุนี้</span>}</div>
          </div>
        );
      })}
      <h2 className="elh" style={{ ["--el" as string]: "var(--teal)" }}>ไม่มีใน Pocket Gamer</h2>
      <div className="names" style={{ padding: 0 }}>
        {miss.length ? (
          miss.map((c) => (
            <span key={c.n} className={"nm2 el-" + c.e}>
              {c.n} <small>{c.kd.length ? c.kd.join(", ") + " · Kaiden.gg" : "ไม่มี Tier ในทั้งสองแหล่ง"}</small>
            </span>
          ))
        ) : (
          <span className="none">ไม่มี</span>
        )}
      </div>
    </>
  );
}
