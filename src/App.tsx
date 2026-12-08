import { lazy, Suspense, useEffect, useLayoutEffect } from "react";
import { applyLang } from "@/i18n/translate";
import { Monitor, Moon, Search, Sun } from "lucide-react";
import { CH, ELS, ELTH } from "@/data/characters";
import { useStore, update, type Theme, type View } from "@/lib/store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TeamsView } from "@/views/TeamsView";
import { CharsView, TierView } from "@/views/CharsView";
import { MineView } from "@/views/MineView";
import { BossView, DiscView } from "@/views/BossDiscViews";
import { BuildView } from "@/views/BuildView";
import { CalcView, SheetView } from "@/views/CalcSheetViews";
const DpsView = lazy(() => import("@/views/DpsView"));
// Source list copied verbatim from the original footer (static, trusted markup)
import FOOTER_HTML from "@/data/footer.html?raw";

const TABS: [View, string][] = [
  ["teams", "ทีมแนะนำ"],
  ["chars", "Trekker"],
  ["tier", "Tier list"],
  ["mine", "ตัวที่ฉันมี"],
  ["boss", "ไกด์ตีบอส"],
  ["build", "บิลด์ + Emblem"],
  ["disc", "Disc ทั้งหมด"],
  ["dps", "เครื่องคิดบิลด์ DPS"],
  ["calc", "ไกด์ระบบคิดเอง"],
  ["sheet", "ตาราง (Sheet)"],
];

const VIEWS: Record<View, () => React.JSX.Element> = {
  teams: TeamsView,
  chars: CharsView,
  tier: TierView,
  mine: MineView,
  boss: BossView,
  build: BuildView,
  disc: DiscView,
  calc: CalcView,
  sheet: SheetView,
  dps: () => (
    <Suspense fallback={<p className="small">กำลังโหลดข้อมูลการ์ด…</p>}>
      <DpsView />
    </Suspense>
  ),
};

function hintFor(view: View, bv?: string): string {
  switch (view) {
    case "teams":
      return "ทีมจากแหล่ง เรียงตาม Tier ของตัวหลัก (Pocket Gamer แล้วต่อด้วย Kaiden.gg) ต่อด้วยทีมที่ระบบจัดเพิ่มให้ Trekker ทุกตัวได้เป็นตัวหลัก · กดที่ทีมเพื่อดูการ์ด";
    case "chars":
      return "Trekker ทั้งหมด " + CH.length + " ตัว ไม่มีเกรดหรือเลเวลการ์ด ยกเว้น 5 ตัวที่อยู่ในภาพไกด์ (ดูในแท็บทีมแนะนำ)";
    case "tier":
      return "รายชื่อตาม Pocket Gamer (6 ธ.ค. 2026) คงทุกชื่อไว้ตามแหล่ง กรอบเส้นประคือชื่อที่ไม่ใช่ Trekker หรือสะกดต่างไป";
    case "mine":
      return "กดเลือกตัวที่คุณมี ระบบจะจำไว้ในเบราว์เซอร์นี้ อัปโหลดรูปได้ในแท็บ Trekker รูปเก็บไว้ในเบราว์เซอร์นี้เท่านั้น";
    case "boss":
      return "บอสทุกรอบที่มีข้อมูล และบิลด์ที่ตรงจุดอ่อนธาตุ · ผมรับประกันผลคะแนนหรือดาวไม่ได้ ผลขึ้นกับ Trekker และ Disc ในบัญชีคุณ";
    case "build":
      return bv === "tb"
        ? "เลือกตัวหลักและซัพเอง แล้วดูบิลด์ การ์ด Emblem Disc และบอสที่เหมาะ"
        : bv === "com"
          ? "บิลด์จากเอกสารชุมชน มี Emblem ลำดับอัปสกิล และ Disc ที่แนะนำ ส่วนลำดับการ์ด Potential ในต้นฉบับเป็นรูปภาพ จึงใส่ได้เฉพาะชื่อการ์ดที่มีในข้อความ"
          : 'บิลด์ของ Trekker ทุกตัว ระบบเลือกจากคำอธิบายบิลด์และการ์ดในวิกิ ตัวที่คุณกด "มีแล้ว" จะขึ้นก่อน';
    case "disc":
      return "Disc ทั้งหมดจาก stelladb · ป้ายสีบอกวิธีได้ เฉพาะ Disc ที่ผมหาแหล่งยืนยันได้";
    case "calc":
      return "จัดทีมเองแล้วให้ระบบช่วยคิดว่าควรจัดยังไง พร้อมดาเมจของทีม ระบบคิดจากตัวคูณสกิล (เลเวลสกิล 10) และค่าการ์ด Lv1–6 ในวิกิ รวมกับค่าความถี่ที่สมมติไว้ ยังไม่ได้ทดสอบในเกมจริง";
    case "dps":
      return "เลือกทีม 3 ตัว ระบบจะจัดบิลด์ การ์ดแกน และเลเวลการ์ด Potential ที่ให้ดาเมจรวมสูงสุด แก้เลเวลเองได้แล้วดูดาเมจเปลี่ยนทันที";
    case "sheet":
      return 'Trekker ครบทุกตัว · Kaede, Leafia, Karin คำนวณจากโมเดลในแท็บ "ไกด์ระบบคิดเอง" (ดาเมจเป็นเท่าของ ATK ใน 60 วิ) ตัวอื่นระบบอ่านคำอธิบายบิลด์และการ์ด จึงไม่มีตัวเลขดาเมจ';
  }
}

const THEMES: [Theme, string, typeof Sun][] = [
  ["light", "ธีมสว่าง", Sun],
  ["system", "ตามระบบ", Monitor],
  ["dark", "ธีมมืด", Moon],
];

export default function App() {
  const st = useStore();
  const theme = st.theme || "system";
  useEffect(() => {
    const r = document.documentElement;
    if (theme === "system") r.removeAttribute("data-theme");
    else r.setAttribute("data-theme", theme);
  }, [theme]);
  const lang = st.lang === "en" ? "en" : "th";
  useLayoutEffect(() => applyLang(lang, document.getElementById("root")!), [lang]);
  const Body = VIEWS[st.view] || TeamsView;

  return (
    <Tabs key={lang} value={st.view} onValueChange={(v) => update((s) => void (s.view = v as View))} activationMode="manual">
      <header className="band top">
        <div className="wrap">
          <div className="toprow">
            <h1>Stella Sora Team Ranking</h1>
            <div className="theme lang" role="group" aria-label="ภาษา / Language">
              {(["th", "en"] as const).map((k) => (
                <button key={k} lang={k} aria-pressed={lang === k} onClick={() => update((s) => void (s.lang = k))}>
                  {k === "th" ? "ไทย" : "EN"}
                </button>
              ))}
            </div>
            <div className="theme" role="group" aria-label="ธีม">
              {THEMES.map(([k, label, Icon]) => (
                <button key={k} aria-pressed={theme === k} aria-label={label} title={label} onClick={() => update((s) => void (s.theme = k))}>
                  <Icon size={18} strokeWidth={1.75} />
                </button>
              ))}
            </div>
          </div>
          <p>
            ทีมแนะนำ Trekker และ Tier ครบทุกธาตุ เลือกธาตุเพื่อกรอง ใช้อันดับจาก Pocket Gamer (6 ธ.ค. 2026) ส่วนตัวที่ไม่มีในแหล่งนั้นใช้ของ Kaiden.gg
          </p>
          <div className="els" role="group" aria-label="กรองธาตุ">
            {[["all", "ทุกธาตุ"] as const, ...ELS.map((e) => [e, lang === "en" ? e : `${e} (${ELTH[e]})`] as const)].map(([k, l]) => (
              <button key={k} className={"el el-" + k} aria-pressed={st.el === k} onClick={() => update((s) => void (s.el = k))}>
                {k !== "all" && <span className="dot" />}
                {l}
              </button>
            ))}
          </div>
          <TabsList aria-label="มุมมอง">
            {TABS.map(([k, l]) => (
              <TabsTrigger key={k} value={k}>
                {l}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </header>

      <main className="band" style={{ paddingTop: 24 }}>
        <div className="wrap">
          <div className="tools">
            <p className="small" style={{ margin: 0, maxWidth: "70ch" }}>
              {hintFor(st.view, st.bv)}
            </p>
            <label className="search">
              <Search size={18} strokeWidth={1.75} />
              <input type="search" placeholder="ค้นหาชื่อ Trekker" aria-label="ค้นหาชื่อ Trekker" value={st.q} onChange={(e) => update((s) => void (s.q = e.target.value))} />
            </label>
          </div>
          <TabsContent value={st.view} className={st.edit ? "edit" : undefined} forceMount>
            <div className="fade-in" key={st.view}>
              <Body />
            </div>
          </TabsContent>
        </div>
      </main>

      <footer className="band src">
        <div className="wrap">
          <p>การ์ดที่มีเกรด Disc และ Emblem: ภาพไกด์ของ @Maygi (youtube.com/@Maygi) ภาพ Trekker โดย @mumumo6</p>
          <p>
            Potential จาก System Preset ในเกม บิลด์และทีมจากชุมชน (CN, JP, KR พร้อมเดือนที่โพสต์) และรูป Trekker:{" "}
            <a href="https://www.gachawiki.info/guides/stella-sora/team-builds/">gachawiki Team Builds (อ่านเมื่อ 8 ธ.ค. 2026)</a> รูปโหลดจากเว็บ gachawiki
            ถ้าอัปโหลดรูปเองจะใช้รูปที่อัปโหลดแทน
          </p>
          <FooterLinks />
        </div>
      </footer>
    </Tabs>
  );
}

function FooterLinks() {
  return <div dangerouslySetInnerHTML={{ __html: FOOTER_HTML }} />;
}
