import { CHM, elOk, fillTeam, onlyOwn, qOk, sysTeams, tierRank } from "@/lib/core";
import { ELS, ELTH } from "@/data/characters";
import { TEAMS } from "@/data/allTeams";
import { OwnBar } from "@/components/common";
import { TeamBox, TeamPicker } from "@/components/team";

export function TeamsView() {
  const oo = onlyOwn();
  const data = ELS.filter(elOk).map((e) => ({
    e,
    src: TEAMS.map((t, i) => ({ t, i, f: fillTeam(t) }))
      .filter((x) => x.t.e === e && qOk(x.t.m) && (!oo || !x.f.miss.length))
      .sort((a, b) => tierRank(CHM[a.t.m[0]]) - tierRank(CHM[b.t.m[0]]) || a.i - b.i),
    sy: sysTeams(e, oo).filter((m) => qOk(m)),
  }));
  // the first source team on the page starts open
  const firstId = data.find((d) => d.src.length)?.src[0].i;
  const groups = data.map(({ e, src, sy }) => {
    if (!src.length && !sy.length) return null;
    return (
      <section key={e} className={"el-" + e}>
        <h2 className="elh">
          {e} ({ELTH[e]})
        </h2>
        {src.map((x, k) => (
          <TeamBox key={x.i} t={x.t} m={oo ? x.f.m : x.t.m} k={k} id={String(x.i)} sys={false} defaultOpen={x.i === firstId} />
        ))}
        {sy.length > 0 && (
          <>
            <h3 className="sub">ทีมที่ระบบจัดเพิ่ม ({sy.length})</h3>
            {sy.map((m, k) => (
              <TeamBox key={m.join("/")} t={{ e, m, s: "", note: "" }} m={m} k={k} id={"s-" + m.join("/")} sys />
            ))}
          </>
        )}
      </section>
    );
  });
  const any = groups.some(Boolean);
  return (
    <>
      <OwnBar />
      <TeamPicker />
      {any ? groups : oo ? <p className="none">ตัวที่คุณมีจัดทีมธาตุเดียวกันครบ 3 ตัวไม่ได้ ปิด "เฉพาะตัวที่มี" เพื่อดูทั้งหมด</p> : <p className="none">ไม่พบทีมที่ตรงกับตัวกรอง</p>}
    </>
  );
}
