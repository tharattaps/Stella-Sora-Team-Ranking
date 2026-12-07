// ===== System-derived guide + DPS calculator (Kaede, Leafia, Karin) =====
// Numbers: skill multipliers at skill Lv10 and potential values at Lv1-6 from Stella Sora Wiki (Miraheze).
// Frequencies, uptimes and crit are ASSUMPTIONS the viewer can edit.
const CP={
 Kaede:{Main:[["auto","ชุดโจมตีปกติครบ 3 ท่า ต่อ 60 วิ",12],["slam","ใช้สกิลหลัก Crimson Slam ต่อ 60 วิ",6],["ult","ใช้อัลติต่อ 60 วิ",1],["sf","เวลาที่มี Searing Flame (%)",27],["ep","ครั้งที่ซัพทำ Skill DMG ระหว่าง Searing Flame",12],["mom","เวลาที่ Blazing Momentum ทำงาน (%)",70],["res","เวลาที่ Hexblade Resonance ทำงาน (%)",80],["dodge","เวลาที่บัฟจากการหลบทำงาน (%)",30]],
  Support:[["sup","ใช้สกิลซัพต่อ 60 วิ",3],["sanct","Sanctuary อยู่นานต่อครั้ง (วิ)",10],["ult","ใช้อัลติต่อ 60 วิ",1],["wb","Whirlblade ที่ได้ต่อ 60 วิ",12],["st10","เวลาที่ Whirlblade ครบ 10 สแตก (%)",50],["assist","Crimson Lunge เพิ่มจาก Ember Combo ต่อ 60 วิ",6],["up","เวลาที่บัฟแบบสแตกทำงาน (%)",60]]},
 Leafia:{Main:[["auto","ชุดโจมตีปกติ 3 ท่า ต่อ 60 วิ",15],["skill","ใช้สกิลหลักต่อ 60 วิ",4],["obs","เวลาที่มี Observation Point เมื่อไม่มี Field Echo (%)",40],["obsMax","Observation Point ที่มีพร้อมกันได้จริง (จุด)",2],["ult","ใช้อัลติต่อ 60 วิ",1],["up","เวลาที่บัฟแบบสแตกทำงาน (%)",70],["dodge","เวลาที่บัฟจากการหลบทำงาน (%)",30]],
  Support:[["sup","ใช้สกิลซัพต่อ 60 วิ",3],["ult","ใช้อัลติต่อ 60 วิ",1],["up","เวลาที่บัฟแบบสแตกทำงาน (%)",70]]},
 Karin:{Main:[["auto","กระสุนโจมตีปกติต่อ 60 วิ",40],["skill","ใช้สกิลหลักต่อ 60 วิ",4],["ult","ใช้อัลติต่อ 60 วิ",1],["mark","ติด Hunter's Mark ต่อ 60 วิ",6],["link","วินาทีที่โยงโซ่ต่อ 60 วิ",40],["up","เวลาที่บัฟแบบสแตกทำงาน (%)",70],["dodge","เวลาที่บัฟจากการหลบทำงาน (%)",20]],
  Support:[["sup","ใช้สกิลซัพต่อ 60 วิ",3],["ult","ใช้อัลติต่อ 60 วิ",1],["up","เวลาที่บัฟแบบสแตกทำงาน (%)",70]]}};
const CPG=[["cr","อัตราคริพื้นฐาน (%)",20],["cd","ดาเมจคริพื้นฐาน (%)",50],["n","จำนวนศัตรูในโหมดศัตรูหลายตัว",4]];
function mkc(L,P,single){const B={auto:0,skill:0,ult:0,all:0,atk:0,cr:0,cd:0};const out=[],team=[],skip=[];
 const lv=n=>L[n]||0,on=n=>lv(n)>0,v=(n,a)=>lv(n)?a[lv(n)-1]/100:0,pv=(n,a)=>lv(n)?a[lv(n)-1]:0,up=k=>Math.min(1,Math.max(0,P[k]/100));
 const add=(n,cat,mult,cnt,aoe,o)=>{if(cnt>0&&mult>0)out.push(Object.assign({n,cat,mult,cnt,aoe},o||{}))};
 return {B,out,team,skip,lv,on,v,pv,up,add,P,single}}
const C6=a=>a;
const KAEDE_MAIN=(L,P,single)=>{const c=mkc(L,P,single);const {B,on,v,pv,up,add}=c;
 const sl=P.slam,nor=sl*2/3,bl=sl/3;
 B.all+=0.123*up("sf");
 B.auto+=v("Blazing Variant",[15,24,33,42,51,60]);
 if(on("Blazing Echo"))B.auto+=0.20*Math.min(1,bl*10/60);
 B.auto+=v("Blazing Momentum",[15,24,33,42,51,60])*up("mom");
 if(single)B.auto+=v("Forests Aflame",[5,8,11,14,17,20]);
 if(on("Crimson Cyclone"))B.skill+=v("Hexblade Resonance",[12,19.2,26.4,33.6,40.8,48])*up("res");
 B.ult+=v("Wheelspin: Unleashed",[15,24,33,42,51,60]);
 B.atk+=2*v("Sisterly Wish",[10,16,22,28,34,40]);
 B.atk+=v("Sisterly Composure",[12,19.2,26.4,33.6,40.8,48])*up("dodge");
 add("โจมตีปกติ (Ember Barrage)","auto",508,P.auto,0);
 add("Crimson Slam","skill",293+(on("Crimson Cascade")?104:0),nor,1);
 add("Crimson Slam: Blazing","skill",585+(on("Crimson Cascade")?209:0),bl,1);
 const echo=on("Blazing Echo")?2:1,clN=(bl+(on("Blazing Variant")?P.auto*up("sf"):0))*echo;
 const clMod=1+(on("Crimson Flurry")?0.36:0)+v("Forests Aflame",[7.5,12,16.5,21,25.5,30]);
 add("Blazing Cleave","auto",315*clMod,clN,1);
 if(on("Crimson Flurry"))add("Crimson Flurry (ฟันเพิ่ม)","auto",225*clMod,clN,1);
 if(on("Crimson Cyclone")){add("Crimson Cyclone (กระสุน)","skill",88,sl,0);add("Whirling Hexblade","skill",43,sl*2,0);add("Hexblade Tempering","skill",pv("Hexblade Tempering",[45,72,99,126,153,180]),sl*2,0)}
 add("Emberheat Pursuit","skill",pv("Emberheat Pursuit",[45,72,99,126,153,180]),P.ep,0);
 add("อัลติ (Wheelspin Wildfire)","ult",3374,P.ult,1);
 add("Wheelspin: Blade Renewal","ult",pv("Wheelspin: Blade Renewal",[30,48,66,84,102,120]),16*P.ult,0.5);
 if(on("Sisterly Wish"))c.team.push("Sisterly Wish: ATK ทั้งทีม +"+(v("Sisterly Wish",[10,16,22,28,34,40])*100).toFixed(0)+"% (ทีมไฟหรือ Petal Bloom ทั้งทีม)");
 if(on("Wheelspin: Stillness"))c.skip.push("Wheelspin: Stillness ลด ATK ศัตรู (ไม่เพิ่มดาเมจ)");
 if(on("Sisterly Guard"))c.skip.push("Sisterly Guard ให้โล่ (ไม่เพิ่มดาเมจ)");
 c.skip.push("ไม่ได้คิดดาเมจ Mark (Flamebloom) เพราะตัวคูณขึ้นกับ Breakthrough");
 return c};
const KAEDE_SUP=(L,P,single)=>{const c=mkc(L,P,single);const {B,on,v,pv,up,add}=c;
 const st=up("st10"),u=up("up");
 const amp=v("Amplified Spin",[5,8,11,14,17,20]);
 B.all+=12*v("Hexblade Overflow",[0.5,0.8,1.1,1.4,1.7,2])*st+12*v("Amplified Spin",[0.7,1.2,1.6,2.1,2.5,3])*st;
 B.atk+=v("Whirl Resonance",[15,24,33,42,51,60])*st;
 if(on("Ember Combo"))B.auto+=0.30*u;
 B.all+=4*v("Crimson Riposte",[1.5,2.4,3.3,4.2,5.1,6])*u;
 B.atk+=4*v("Radiant Burst",[5,8,11,14,17,20])*u;
 B.auto+=4*v("Frontline Rally",[3.1,5,6.8,8.7,10.6,12.5])*u;B.all+=12*v("Frontline Rally",[0.7,1.2,1.6,2.1,2.5,3])*0.3;
 B.cd+=v("Sisterly Encouragement",[15,24,33,42,51,60]);B.cr+=v("Sisterly Encouragement",[7.5,12,16.5,21,25.5,30]);
 B.atk+=6*v("Maplewoods Aflame",[2.5,4,5.5,7,8.5,10])*u;
 B.ult+=v("Wheelspin: Unleashed",[15,24,33,42,51,60]);
 const lunge=P.sup*(on("Crimson Riposte")?2:1)+(on("Ember Combo")?P.assist/2:0);
 add("Crimson Lunge","auto",1200,lunge,0,{cr:on("Scarlet Weave")?0.2:0,cd:v("Crimson Riposte",[7.5,12,16.5,21,25.5,30])});
 if(on("Scarlet Weave"))add("Scarlet Weave (Lunge เพิ่ม)","auto",429,lunge,0,{cr:0.2,cd:v("Crimson Riposte",[7.5,12,16.5,21,25.5,30])});
 if(on("Ember Combo"))add("Ember Combo (โจมตีปกติช่วยตัวหลัก)","auto",230,P.assist/2,0);
 add("Spark Wheel","skill",on("Wheelspin Unending")?420:160,P.sup*P.sanct/1.5,0,{cr:amp});
 if(on("Whirling Surge"))add("Whirling Hexblade (Whirling Surge)","skill",162,P.wb*(1+(on("Hexblade Overflow")?st:0)),0,{cr:amp});
 add("อัลติ (Wheelspin Wildfire)","ult",3374,P.ult,1);
 add("Wheelspin: Blade Renewal","ult",pv("Wheelspin: Blade Renewal",[30,48,66,84,102,120]),16*P.ult,0.5);
 if(on("Whirl Resonance"))c.team.push("Whirl Resonance: Skill Crit Rate ทั้งทีม +"+(v("Whirl Resonance",[7.5,12,16.5,21,25.5,30])*100).toFixed(1)+"% เมื่อตัวหลักติด Ignis Mark");
 if(on("Sisterly Encouragement"))c.team.push("Sisterly Encouragement: Crit DMG ทั้งทีม +"+(v("Sisterly Encouragement",[15,24,33,42,51,60])*100).toFixed(0)+"% (ทีมไฟทั้งทีม)");
 if(on("Radiant Burst"))c.team.push("Radiant Burst: ATK ทั้งทีม สูงสุด +"+(4*v("Radiant Burst",[5,8,11,14,17,20])*100).toFixed(0)+"%");
 if(on("Hexblade Overflow")||on("Amplified Spin")||on("Crimson Riposte")||on("Frontline Rally"))c.team.push("ศัตรูรับดาเมจไฟเพิ่ม (Ignis DMG Taken) ช่วยทั้งทีม");
 if(on("Sisterly Sanctuary"))c.skip.push("Sisterly Sanctuary ให้โล่ตัวหลัก (ไม่เพิ่มดาเมจ)");
 if(on("Wheelspin: Stillness"))c.skip.push("Wheelspin: Stillness ลด ATK ศัตรู (ไม่เพิ่มดาเมจ)");
 return c};
const LEAFIA_MAIN=(L,P,single)=>{const c=mkc(L,P,single);const {B,on,v,pv,up,add}=c;const u=up("up");
 const ultUp=Math.min(1,40*P.ult/60);
 B.auto+=v("Marker Overload",[20,32,44,56,68,80])+3*v("Earth Vein Synergy",[5,8,11,14,17,20])+v("Draw Zone Support",[13,20,28,35,43,50])*0.6;
 B.atk+=v("Mobility Amp",[9,12,16,19,22,25])*up("dodge")+v("Terra Mark Awakening",[12,19.2,26.4,33.6,40.8,48])*Math.min(1,25*P.ult/60)+3*v("Draw Zone Ascension",[4,6.4,8.8,11.2,13.6,16])*ultUp;
 const oc=on("Crystal Overclock");
 if(oc){B.atk+=10*v("Terra Mark Resonance",[1.5,2.4,3.3,4.2,5.1,6])*u;B.all+=10*v("Terra DMG Amp",[0.8,1.3,1.8,2.2,2.7,3.2])*u}
 const fp=on("Focused Penetration"),hits=P.auto*3,am=185*(fp?1.7:1);
 add("โจมตีปกติ (Crystal Generation)","auto",am,hits,fp?0.5:0);
 if(oc){const mk=1+(fp?1:0),cost=3-(on("Marker Overload")?1:0),cry=Math.min(hits,hits*mk/cost);
  add("Amplification Crystal","auto",119+0.5*am,cry,0);
  add("Vector Crystal (Marker Overload)","auto",pv("Marker Overload",[10.9,17.4,23.9,30.4,36.9,43.4]),cry*0.8,0)}
 const fe=on("Field Echo");
 add("Stratum Echo (สกิลหลัก)","skill",180,P.skill+(fe?2:0),1);
 if(!oc){const nObs=Math.max(1,Math.min(P.obsMax,on("Observer Array")?[1,1,1,2,2,3][c.lv("Observer Array")-1]:1)),ou=fe?1:up("obs");
  const om=(1+(on("Field Assault")?0.5*u:0)+v("Observer Array",[7,11,15,19,23,27])*nObs)*(1+3*v("Survey Field Amp",[5,8,11,14,17,20])*u);
  B.all+=3*v("Obsidian Field",[2.7,4.3,5.9,7.6,9.2,10.8])*ou;
  const shots=nObs*ou*(20+(on("Field Assault")?60:0));
  add("Observation Point (กระสุน 54%)","auto",54*om,nObs*ou*20,0);
  if(on("Field Assault"))add("Field Assault (กระสุน 32%)","auto",32*om,nObs*ou*60,0);
  if(fe)add("Field Echo (คลื่นทุก 3 การโจมตี)","auto",103*om,shots/3,1)}
 const bomb=on("Draw Zone Bombardment");B.ult+=v("Draw Zone Bombardment",[10,16,22,28,34,40]);
 add("อัลติ (Terrain Mapping)","ult",270,7*(bomb?1.5:1)*P.ult,1);
 if(on("Draw Zone Support"))c.team.push("Draw Zone Support: ตัว Terra สาย Vanguard/Versatile ในทีมได้ Auto Attack DMG เพิ่ม");
 if(bomb)c.skip.push("Draw Zone Bombardment: สมมติว่าลดช่วงการโจมตีของอัลติจน hit เพิ่ม 1.5 เท่า (วิกิไม่ได้บอกตัวเลข)");
 c.skip.push("ไม่ได้คิดดาเมจ Terra Mark เพราะตัวคูณขึ้นกับ Breakthrough");
 return c};
const LEAFIA_SUP=(L,P,single)=>{const c=mkc(L,P,single);const {B,on,v,pv,up,add}=c;const u=up("up");
 const ultUp=Math.min(1,40*P.ult/60);
 B.atk+=v("Leyline Amp",[15,24,33,42,51,60])+3*v("Earth Vein Activation",[4,6,9,11,14,16])*u+3*v("Draw Zone Ascension",[4,6.4,8.8,11.2,13.6,16])*ultUp;
 B.all+=v("Earthen Deposition",[12,19,26,34,41,48])*Math.min(1,45*P.ult/60);
 B.auto+=v("Draw Zone Support",[13,20,28,35,43,50])*0.6;
 const det=on("Calibration Detonation");
 if(on("Tactical Co-Draw"))B.all+=0.201;
 B.all+=3*v("Mark Etching",[4.3,6.9,9.5,12,14.6,17.2])*u;
 const vsM=(det?282:327)*(1+(on("Vanguard Calibration")?0.417:0));
 const vsB=v("Mark Suppression",[15,24,33,42,51,60])+v("Calibration Expansion",[13,21,29,36,44,52]);
 const vsCR=(det?0.2:0)+v("Calibration Expansion",[6,10,14,18,21,25]),vsCD=v("Mark Suppression",[7.5,12,16.5,21,25.5,30]);
 add("Vanguard Strike","auto",vsM,P.sup*(1+(on("Vanguard Calibration")?10:0)),1,{b:vsB,cr:vsCR,cd:vsCD});
 if(!det){const tmHits=on("Tactical Co-Draw")?20:5;const tmM=397*(1+(on("Observer Iteration")?0.56:0));
  const tmB=5*v("Ascending Draw Zone",[3,4.8,6.6,8.4,10.2,12])+((on("Observer Iteration")||on("Ascending Draw Zone"))?v("Tier 2 Etching",[15,24,33,42,51,60]):0);
  add("Tactical Mapping","auto",tmM,P.sup*tmHits,1,{b:tmB})}
 if(det)c.skip.push("Calibration Mark ระเบิด: วิกิไม่ได้บอกตัวคูณดาเมจ จึงไม่ได้คิด");
 const bomb=on("Draw Zone Bombardment");B.ult+=v("Draw Zone Bombardment",[10,16,22,28,34,40]);
 add("อัลติ (Terrain Mapping)","ult",270,7*(bomb?1.5:1)*P.ult,1);
 if(on("Terra DMG Etching"))c.team.push("Terra DMG Etching: เป้าในพื้นที่รับ Mark DMG เพิ่ม "+(v("Terra DMG Etching",[66,106,146,185,225,265])*100).toFixed(0)+"% (ทีมดินทั้งทีม)");
 if(on("Leyline Amp"))c.team.push("Leyline Amp: ATK ทั้งทีม +"+(v("Leyline Amp",[15,24,33,42,51,60])*100).toFixed(0)+"% (ทีมดินทั้งทีม)");
 if(on("Tactical Co-Draw")||on("Mark Etching"))c.team.push("ศัตรูรับดาเมจดินเพิ่ม (Terra DMG Taken) ช่วยทั้งทีม");
 return c};
const KARIN_MAIN=(L,P,single)=>{const c=mkc(L,P,single);const {B,on,v,pv,up,add}=c;const u=up("up");
 B.all+=3*v("Aura of Unity",[3.2,5.2,7.1,9.1,11,13]);
 B.atk+=2*v("Confidence Booster",[6,9.6,13.2,16.8,20.4,24])*u+v("Pursuit of the Shadow",[10,16,22,28,34,40])*up("dodge")+v("Unyielding Spirit",[5,8,11,14,17,20])+v("Self-Transcend",[17.5,28,38.5,49,59.5,70])*Math.min(1,30*P.ult/60);
 B.auto+=0.164*u+v("Self-Transcend",[8.7,14,19.2,24.5,29.7,35]);
 if(on("Scatter Shot")){B.atk+=0.12*u;B.auto+=0.15*u}
 if(on("Hunting Dark Shackle")){B.atk+=0.15*u;B.auto+=0.12*u}
 B.auto+=v("Dark Shackle Detonation",[11.2,18,24.7,31.5,38.2,45])*u+v("High-Threat Target",[10,16,22,28,34,40])*0.6+3*v("Hunting Suppression",[5,8,11,14,17,20])*u;
 B.ult+=v("Deep-Sea Conflict",[14.5,23.2,31.9,40.6,49.3,58]);
 const uCR=(on("Predator's Vortex")?0.12*u:0)+(on("Shark Ambush")?0.18:0)+v("Crashing Wave",[3.7,6,8.2,10.5,12.7,15]);
 const uCD=v("Twin Predator",[7.5,12,16.5,21,25.5,30])*u;
 const shB=v("Hunter's Command",[5.2,8.4,11.5,14.7,17.8,21])*u;
 const extra=on("Scatter Shot")?1.5*Math.min(1,P.mark*6/60):0;
 add("โจมตีปกติ (Fisher's Hunt)","auto",136,P.auto*(1+extra),1);
 if(on("Scatter Shot"))add("Scatter Shot (กระสุนโยน)","auto",26,P.auto*u,1);
 if(on("Hunting Dark Shackle"))add("Hunting Dark Shackle (โซ่)","auto",174,P.link,0.5);
 add("Dark Shackle Detonation","auto",pv("Dark Shackle Detonation",[268,429,590,751,911,1072]),P.mark,1);
 add("Bait and Catch: fishcake","auto",529,P.skill,1);
 add("Bait and Catch: Boss Shark","ult",836,P.skill,1,{cr:uCR,cd:uCD,b:shB});
 const lunges=on("Shark Ambush")?P.skill*4:0;
 add("Shark Ambush (ฉลามพุ่ง)","ult",192,lunges,1,{cr:uCR,cd:uCD,b:shB});
 add("อัลติ (Shark Assault)","ult",304,14*P.ult,1,{cr:uCR,cd:uCD,b:shB+(single?v("Unyielding Spirit",[10,16,22,28,34,40]):0)});
 const bub=on("Deep-Sea Conflict")?[1,1,2,2,3,3][c.lv("Deep-Sea Conflict")-1]*5*P.ult:0;
 add("Deep-Sea Conflict (ฟอง)","ult",pv("Deep-Sea Conflict",[27,43,59,75,91,107]),bub,1,{cr:uCR,cd:uCD});
 const sharkAtk=P.skill+lunges+14*P.ult;
 if(on("Predator's Vortex"))add("Predator's Vortex","ult",273,Math.min(40,sharkAtk),1,{cr:uCR,cd:uCD});
 const ultInst=P.skill+lunges+14*P.ult+bub+(on("Predator's Vortex")?Math.min(40,sharkAtk)*7:0);
 add("Crashing Wave (หางฉลาม)","ult",pv("Crashing Wave",[163,261,359,457,555,652]),Math.min(30,ultInst/5),1,{cr:uCR,cd:uCD,b:shB});
 if(on("Twin Predator"))c.team.push("Twin Predator: ตัว Umbra สาย Versatile ได้ Ultimate Crit DMG เพิ่ม");
 if(on("Aura of Unity"))c.team.push("Aura of Unity: ตัว Umbra ทั้งทีมได้ Umbra DMG เพิ่ม");
 c.skip.push("ไม่ได้คิดดาเมจ Umbra Mark เพราะตัวคูณขึ้นกับ Breakthrough");
 return c};
const KARIN_SUP=(L,P,single)=>{const c=mkc(L,P,single);const {B,on,v,pv,up,add}=c;const u=up("up");
 B.atk+=v("Awkward Inspiration",[12,19.2,26.4,33.6,40.8,48])+7*v("Pack Pursuit",[2.5,4,5.5,7,8.5,10])*u+5*v("Undercurrent Surge",[3,4.8,6.6,8.4,10.2,12])*u+v("Unyielding Spirit",[5,8,11,14,17,20])+v("Self-Transcend",[17.5,28,38.5,49,59.5,70])*Math.min(1,30*P.ult/60);
 B.all+=v("Competitive Spirit",[12,19.2,26.4,33.6,40.8,48])*Math.min(1,15*P.sup/60)+3*v("Moonlit Bond",[4,6.4,8.8,11.2,13.6,16]);
 B.ult+=v("Deep-Sea Conflict",[14.5,23.2,31.9,40.6,49.3,58]);
 const shB=v("Ocean Aftershock",[10,16,22,28,34,40])+(!single?v("Apex Dominance",[15,24,33,42,51,60]):0);
 const chB=6*v("Surging Rhythm",[2,3.3,4.5,5.8,7,8.3])+(single?v("Against the Tide",[15,24,33,42,51,60]):0);
 add("Raging Sea: เหวี่ยงโซ่","skill",137,4*P.sup,1,{b:chB});
 add("Raging Sea: Boss Shark","ult",105,4*P.sup,1,{b:shB});
 add("Raging Sea: ฟาดลง","ult",671,P.sup,1,{b:shB});
 if(on("Shark's Phantom")&&single)add("Shark's Phantom (กัดซ้ำ)","ult",105,2*P.sup,0,{b:shB});
 add("Dark Bite Mark","ult",on("Dark Bite Mark")?151:0,3*P.sup,0,{b:shB});
 add("Ocean Aftershock (ฟองระเบิด)","ult",pv("Ocean Aftershock",[21,34,46,59,72,84]),12*P.sup,1);
 add("Tidal Lash","skill",on("Tidal Lash")?49:0,4*P.sup,1,{b:chB});
 add("Undercurrent Blast","skill",on("Undercurrent Blast")?106:0,8*P.sup,1);
 add("อัลติ (Shark Assault)","ult",304,14*P.ult,1,{b:single?v("Unyielding Spirit",[10,16,22,28,34,40]):0});
 const bub=on("Deep-Sea Conflict")?[1,1,2,2,3,3][c.lv("Deep-Sea Conflict")-1]*5*P.ult:0;
 add("Deep-Sea Conflict (ฟอง)","ult",pv("Deep-Sea Conflict",[27,43,59,75,91,107]),bub,1);
 if(on("Shark's Phantom"))c.skip.push("Shark's Phantom: วิกิไม่บอกจำนวนครั้ง สมมติว่ากัดเพิ่ม 2 ครั้งต่อการใช้สกิล (เฉพาะบอสตัวใหญ่)");
 if(on("Awkward Inspiration"))c.team.push("Awkward Inspiration: ATK ตัว Umbra ทั้งทีม +"+(v("Awkward Inspiration",[12,19.2,26.4,33.6,40.8,48])*100).toFixed(1)+"%");
 return c};
const CALC={Kaede:{Main:KAEDE_MAIN,Support:KAEDE_SUP},Leafia:{Main:LEAFIA_MAIN,Support:LEAFIA_SUP},Karin:{Main:KARIN_MAIN,Support:KARIN_SUP}};
function runCalc(ch,role,L,P,single){const c=CALC[ch][role](L,P,single);const B=c.B,N=Math.max(1,P.n||1);
 const rows=c.out.map(s=>{const cr=Math.min(1,P.cr/100+B.cr+(s.cr||0)),cd=P.cd/100+B.cd+(s.cd||0);
  const tg=single?1:1+(N-1)*(s.aoe||0);
  const val=s.mult/100*s.cnt*(1+(B[s.cat]||0)+B.all+(s.b||0))*(1+B.atk)*(1+cr*cd)*tg;return {n:s.n,cat:s.cat,val}}).filter(r=>r.val>0);
 return {rows,total:rows.reduce((a,r)=>a+r.val,0),team:c.team,skip:c.skip,B}}
function defP(ch,role){const P={};CP[ch][role].concat(CPG).forEach(([k,,d])=>P[k]=d);return P}
// build sets from WIKI
function buildsOf(ch,role){const w=WIKI[ch][role];return {b1:w[0],b2:w[1],gen:w[2]}}
function preset(ch,role,which){const {b1,b2,gen}=buildsOf(ch,role);const L={};[b1,b2].forEach((b,i)=>{if(i+1===which)b.p.forEach(([n,t])=>L[n]=t===1?1:6)});gen.p.forEach(([n])=>L[n]=6);return L}
function sysGuide(ch,role,P,single){const t1=runCalc(ch,role,preset(ch,role,1),P,single).total,t2=runCalc(ch,role,preset(ch,role,2),P,single).total;
 const which=t1>=t2?1:2,L=preset(ch,role,which),base=runCalc(ch,role,L,P,single).total;const {b1,b2,gen}=buildsOf(ch,role);
 const cards=[...(which===1?b1:b2).p,...gen.p].map(([n,t])=>{const L2=Object.assign({},L);L2[n]=0;const w=runCalc(ch,role,L2,P,single).total;const g=w>0?(base-w)/w*100:(base>0?100:0);
  let rec=t===1?"1 (การ์ดแกน เก็บ)":g>=5?"6 (อัปเต็ม)":g>=1.5?"1+ (อัปเท่าที่ทำได้)":g>0?"1 (ไม่ต้องอัปเกินเลเวลแรก)":"ไม่ช่วยดาเมจตัวเอง";
  return {n,t,g,rec,lvl:t===1?1:g>=5?6:g>=1.5?3:g>0?1:0}}).sort((a,b)=>(a.t===1?-1:0)-(b.t===1?-1:0)||b.g-a.g);
 return {which,t1,t2,base,cards,bname:(which===1?b1:b2).b,bdesc:(which===1?b1:b2).d}}
