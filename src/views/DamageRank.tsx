import { CircleMinus, CircleX } from "lucide-react";
import { ELS, ELTH } from "@/data/characters";
import { TEAMS } from "@/data/allTeams";
import { ZL, ZL_ROWS } from "@/data/zilentz";
import { CALC, elOk, fillTeam, isSingle, onlyOwn, qOk } from "@/lib/core";
import { teamDamage } from "@/lib/teamDamage";
import { update } from "@/lib/store";
import { Avatar, OwnMark, Rule } from "@/components/common";

const sameSet = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join();
const SLOT = ["Main", "Support 1", "Support 2"];

function Auto({ a }: { a?: "Manual" | "Decent" }) {
  if (!a) return <span className="none">-</span>;
  return (
    <span className={"auto " + (a === "Manual" ? "man" : "dec")}>
      {a === "Manual" ? <CircleX size={16} strokeWidth={2} /> : <CircleMinus size={16} strokeWidth={2} />}
      {a}
    </span>
  );
}

function Who({ n, label, role }: { n: string; label: string; role: string }) {
  return (
    <span className="rkw">
      <Avatar n={n} s={40} />
      <span>
        {label}
        <OwnMark n={n} />
        <br />
        <small>{role}</small>
      </span>
    </span>
  );
}

interface Row {
  key: string;
  team: string;
  pct: number;
  raw: string;
  m: [string, string, string][];
  auto?: "Manual" | "Decent";
  calc?: boolean;
}

function RankTable({ rows, rawHead }: { rows: Row[]; rawHead: string }) {
  return (
    <div className="rank">
      <table>
        <thead>
          <tr>
            <th>Team</th>
            <th>Damage %</th>
            <th>{rawHead}</th>
            {SLOT.map((s) => (
              <th key={s}>{s}</th>
            ))}
            <th>Auto</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>
              <th scope="row">
                {r.team}
                {r.calc && <small className="calc">คิดด้วยเครื่องคิดดาเมจเต็ม</small>}
              </th>
              <td className="pct">
                <div className="pctw">
                  <span>{r.pct.toFixed(2)}%</span>
                  <i style={{ scale: `${r.pct / 100} 1` }} />
                </div>
              </td>
              <td className="num">{r.raw}</td>
              {r.m.map(([n, l, ro]) => (
                <td key={n}>
                  <Who n={n} label={l} role={ro} />
                </td>
              ))}
              <td>
                <Auto a={r.auto} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Damage ranking: the published Ignis table, then every source team scored by the system estimate */
export function DamageRank() {
  const single = isSingle();
  const oo = onlyOwn();
  const src: Row[] = ZL_ROWS.map((r) => ({ key: r.team, team: r.team, pct: r.pct, raw: r.raw.toLocaleString("en-US"), m: r.m, auto: r.auto }));
  const groups = ELS.filter(elOk).map((e) => {
    const seen = new Set<string>();
    const list = TEAMS.filter((t) => t.e === e)
      .map((t) => (oo ? fillTeam(t) : { m: t.m, miss: [] as string[] }))
      .filter((f) => !f.miss.length && qOk(f.m))
      .filter((f) => !seen.has(f.m.join("/")) && !!seen.add(f.m.join("/")))
      .map((f) => ({ m: f.m, total: teamDamage(f.m, single).total }))
      .sort((a, b) => b.total - a.total);
    const top = list[0]?.total || 1;
    const rows: Row[] = list.map((x) => ({
      key: x.m.join("/"),
      team: x.m.join(" | "),
      pct: (x.total / top) * 100,
      raw: x.total.toLocaleString("en-US", { maximumFractionDigits: 1 }),
      m: x.m.map((n, j): [string, string, string] => [n, n, j ? "ซัพ" : "ตัวหลัก"]),
      calc: x.m.some((n) => CALC[n]),
      auto: ZL_ROWS.find((z) => sameSet(z.m.map((y) => y[0]), x.m))?.auto,
    }));
    return { e, rows };
  });
  return (
    <section className="dmgrank">
      <h2 className="elh">อันดับดาเมจของทีม</h2>
      <div className="mtabs" role="group" aria-label="โหมด">
        <button className="chip" aria-pressed={single} onClick={() => update((s) => void (s.gm = "boss"))}>บอสตัวเดียว (Boss Blitz / Finale)</button>
        <button className="chip" aria-pressed={!single} onClick={() => update((s) => void (s.gm = "multi"))}>ศัตรูหลายตัว (Cataclysm)</button>
      </div>

      <h3 className="sub">Ignis จากแหล่ง: ดาเมจที่ทำได้สูงสุดต่อบิลด์</h3>
      <RankTable rows={src} rawHead="Raw Damage" />
      <p className="tnote">
        ตัวเลขตามตารางของ{" "}
        <a href={ZL.url} target="_blank" rel="noreferrer">
          {ZL.by}
        </a>{" "}
        (7 ธ.ค. 2026) · ทีมไฟหลังอัปเดต Kaede · Auto = เล่นออโต้ได้ดีแค่ไหน (Manual ต้องเล่นเอง, Decent ออโต้ได้พอใช้)
      </p>

      {groups.map(({ e, rows }) =>
        rows.length ? (
          <div key={e} className={"el-" + e}>
            <h3 className="sub">
              {e} ({ELTH[e]}) <Rule>ระบบคิดเอง</Rule>
            </h3>
            <RankTable rows={rows} rawHead="ดาเมจโดยประมาณ (× ATK)" />
          </div>
        ) : null,
      )}
      <p className="tnote">
        <Rule>ระบบคิดเอง</Rule> ทุกทีมจากแหล่งคิดดาเมจด้วยบิลด์ที่ระบบเลือก (Kaede, Leafia, Karin ใช้เครื่องคิดดาเมจเต็ม ตัวอื่นประมาณจากตัวคูณสกิลในวิกิ × จำนวนครั้งที่ใช้ใน 60 วินาที) แล้วเทียบกับทีมที่ดาเมจสูงสุดของธาตุเดียวกัน = 100% ทีมที่มีป้าย "คิดด้วยเครื่องคิดดาเมจเต็ม" นับดาเมจครบกว่าทีมที่ประมาณ จึงได้ตัวเลขสูงกว่า เทียบกันตรง ๆ ไม่ได้ ยังไม่ได้ทดสอบในเกม หน่วยไม่เท่ากับตารางจากแหล่ง ปรับค่าสมมติได้ในแท็บไกด์ระบบคิดเอง
      </p>
    </section>
  );
}
