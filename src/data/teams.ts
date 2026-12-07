// Generated from artifact-original.html by tools/extract.mjs. Do not edit numbers or text by hand.
import type { Team, Potentials, BoardRow } from "./types";
export const TEAMS: Team[] = [
 {
  "e": "Lux",
  "m": [
   "Shia",
   "Firefly",
   "Tilia"
  ],
  "s": "ภาพไกด์ Maygi",
  "note": "",
  "board": "shia"
 },
 {
  "e": "Lux",
  "m": [
   "Minova",
   "Firefly",
   "Tilia"
  ],
  "s": "ภาพไกด์ Maygi",
  "note": "",
  "board": "minova"
 },
 {
  "e": "Lux",
  "m": [
   "Jinglin",
   "Firefly",
   "Tilia"
  ],
  "s": "ภาพไกด์ Maygi",
  "note": "",
  "board": "jinglin"
 },
 {
  "e": "Lux",
  "m": [
   "Shia",
   "Tilia",
   "Minova"
  ],
  "s": "stella-sora.wiki",
  "note": "ตัวสำรองในช่องของ Minova: Firefly หรือ Jinglin"
 },
 {
  "e": "Lux",
  "m": [
   "Firstlight Noya",
   "Firefly",
   "Tilia"
  ],
  "s": "gachawiki (JP preset)",
  "note": "แหล่งบอกว่าทุกเซิร์ฟเวอร์ให้ทีมนี้เป็นทีมที่ดีที่สุดของ Firstlight Noya"
 },
 {
  "e": "Aqua",
  "m": [
   "Chitose",
   "Freesia",
   "Teresa"
  ],
  "s": "stella-sora.wiki",
  "note": "ตัวสำรอง: Donna แทน Freesia หรือใช้ Suntide Willow"
 },
 {
  "e": "Aqua",
  "m": [
   "Allie",
   "Donna",
   "Suntide Willow"
  ],
  "s": "stella-sora.wiki presets",
  "note": "Preset สายสกิลและสาย Mark ใช้ทีมนี้"
 },
 {
  "e": "Aqua",
  "m": [
   "Allie",
   "Donna",
   "Teresa"
  ],
  "s": "stella-sora.wiki presets",
  "note": "ใช้เมื่อไม่มี Suntide Willow (สายสกิล)"
 },
 {
  "e": "Aqua",
  "m": [
   "Allie",
   "Iris",
   "Teresa"
  ],
  "s": "stella-sora.wiki presets",
  "note": "Preset สายสกิล"
 },
 {
  "e": "Ignis",
  "m": [
   "Fuyuka",
   "Flora",
   "Chixia"
  ],
  "s": "stella-sora.wiki",
  "note": ""
 },
 {
  "e": "Ignis",
  "m": [
   "Fuyuka",
   "Flora",
   "Snowish Laru"
  ],
  "s": "stella-sora.wiki",
  "note": ""
 },
 {
  "e": "Terra",
  "m": [
   "Gerie",
   "Nazuna",
   "Ridge"
  ],
  "s": "stella-sora.wiki",
  "note": ""
 },
 {
  "e": "Umbra",
  "m": [
   "Firenze",
   "Otoha",
   "Cosette"
  ],
  "s": "Kaiden.gg (Otoha guide), gachawiki",
  "note": "Otoha ต้องใช้ทีมธาตุมืดทั้ง 3 ตัว"
 },
 {
  "e": "Umbra",
  "m": [
   "Karin",
   "Otoha",
   "Cosette"
  ],
  "s": "gachawiki (JP), vortexgaming",
  "note": ""
 },
 {
  "e": "Umbra",
  "m": [
   "Firenze",
   "Mistique",
   "Cosette"
  ],
  "s": "gachawiki",
  "note": ""
 },
 {
  "e": "Ventus",
  "m": [
   "Wraith",
   "Nazuka",
   "Nanoha"
  ],
  "s": "Kaiden.gg, gachabuilds",
  "note": "ทีมลมเต็มชุด"
 },
 {
  "e": "Ventus",
  "m": [
   "Wraith",
   "Eleanor",
   "Ann"
  ],
  "s": "stella-sora.wiki",
  "note": ""
 },
 {
  "e": "Ventus",
  "m": [
   "Nanoha",
   "Canace",
   "Ann"
  ],
  "s": "Twinfinite, mobi.gg",
  "note": ""
 },
 {
  "e": "Ventus",
  "m": [
   "Noya",
   "Canace",
   "Ann"
  ],
  "s": "stella-sora.wiki (Preset ในเกม)",
  "note": "ทีมราคาประหยัด"
 }
];
export const ALT: Record<string, Record<number, string[]>> = {
 "Shia/Tilia/Minova": {
  "2": [
   "Firefly",
   "Jinglin"
  ]
 },
 "Chitose/Freesia/Teresa": {
  "1": [
   "Donna"
  ],
  "2": [
   "Suntide Willow"
  ]
 },
 "Allie/Donna/Suntide Willow": {
  "2": [
   "Teresa"
  ]
 },
 "Fuyuka/Flora/Chixia": {
  "2": [
   "Snowish Laru"
  ]
 },
 "Wraith/Nazuka/Nanoha": {
  "1": [
   "Ann",
   "Canace"
  ]
 }
};
export const POT: Record<string, Potentials[]> = {
 "Shia": [
  {
   "l": "บอส (แกน)",
   "core": 1,
   "p": [
    "Phantom Step Radiance",
    "Rimecrystal Edge",
    "Subzero Dominion",
    "Leporine Gale"
   ],
   "s": "stella-sora.wiki"
  },
  {
   "l": "บอส (ต่อ)",
   "p": [
    "Rimeheart Pulse",
    "Glacial Dash",
    "Hare's Pursuit"
   ],
   "s": "stella-sora.wiki"
  },
  {
   "l": "ศัตรูหลายตัว (แกน)",
   "core": 1,
   "p": [
    "Moonlight Overflow",
    "Astral Pirouette",
    "Lunar Detonation"
   ],
   "s": "stella-sora.wiki"
  },
  {
   "l": "ศัตรูหลายตัว (ต่อ)",
   "p": [
    "Final Crescent",
    "Lunar Combo"
   ],
   "s": "stella-sora.wiki"
  }
 ],
 "Tilia": [
  {
   "l": "ซัพพอร์ต",
   "core": 1,
   "p": [
    "Holy Inscription",
    "Renewed Spectrum",
    "Brilliant Relay",
    "Enemy Counter"
   ],
   "s": "stella-sora.wiki"
  },
  {
   "l": "เสริม",
   "p": [
    "Blinding Beam",
    "Trick Boost"
   ],
   "s": "stella-sora.wiki"
  }
 ],
 "Minova": [
  {
   "l": "ซัพพอร์ตให้ Shia",
   "core": 1,
   "p": [
    "Four-Star Wanted Level",
    "Radiant Burst",
    "Radiant Synergy"
   ],
   "s": "stella-sora.wiki"
  },
  {
   "l": "เสริม",
   "p": [
    "Perfect Arc",
    "Fervent Applause"
   ],
   "s": "stella-sora.wiki"
  }
 ],
 "Jinglin": [
  {
   "l": "ซัพพอร์ตให้ Shia",
   "p": [
    "Thunderbolt: Circle",
    "Thunderbolt: Dragon",
    "Social Butterfly",
    "Self-drawn Concealed Hand",
    "No Ones No Nines",
    "Triple Chows"
   ],
   "s": "stella-sora.wiki"
  }
 ],
 "Firstlight Noya": [
  {
   "l": "สายสกิล (แกน)",
   "core": 1,
   "p": [
    "Lucent Blitz",
    "Dawnflare"
   ],
   "s": "gachawiki (JP preset)"
  },
  {
   "l": "สายสกิล (Lv.6 ทุกใบ)",
   "p": [
    "Prism Warp",
    "Resolve: Blitz",
    "Lucent Tide",
    "Searing Sun",
    "Astral Brilliance"
   ],
   "s": "gachawiki (JP preset)"
  },
  {
   "l": "ทั่วไป",
   "p": [
    "Argent Mirage",
    "Guiding Star"
   ],
   "s": "gachawiki (JP preset)"
  }
 ],
 "Chitose": [
  {
   "l": "สายสกิล",
   "core": 1,
   "p": [
    "Against the Flow",
    "Cascade of Ruin",
    "Flowing Circle"
   ],
   "s": "stella-sora.wiki"
  },
  {
   "l": "สายโจมตีปกติ",
   "p": [
    "Serpent's Glide",
    "Mirror Blade",
    "Aqueous Phantasm",
    "Tremble and Fall",
    "Dance of Elegance",
    "Azure Embrace"
   ],
   "s": "stella-sora.wiki"
  }
 ],
 "Fuyuka": [
  {
   "l": "หมายเหตุ",
   "p": [
    "Kitty Punch = บิลด์ดาเมจเป้าเดียวสูงสุด (Kaiden.gg)",
    "Fireworks = Disc ประจำตัวสาย Reload (Kaiden.gg)"
   ],
   "s": "Kaiden.gg"
  },
  {
   "l": "สาย Reload",
   "p": [
    "Reload",
    "Double Strike",
    "Thunder Punch",
    "All-Out Effort",
    "Peak Performance",
    "Ironfist Blow / Pyro Mark"
   ],
   "s": "stella-sora.wiki"
  },
  {
   "l": "สายความเร็วโจมตี",
   "p": [
    "Kitty Punch",
    "Multi-Shot",
    "Blast Chase",
    "Combo Punch",
    "Peak Performance"
   ],
   "s": "stella-sora.wiki"
  }
 ],
 "Flora": [
  {
   "l": "ซัพพอร์ตให้ Fuyuka",
   "p": [
    "Ashes of the Past",
    "Spark of Ashes",
    "Reinforced Impression",
    "Guest Performer",
    "Visual Impact",
    "Foreshadowing Verification"
   ],
   "s": "stella-sora.wiki"
  }
 ],
 "Chixia": [
  {
   "l": "ซัพพอร์ตให้ Fuyuka",
   "p": [
    "คู่ Crimson Dragon",
    "สาย Ink Sigil (เน้น Horn Call)"
   ],
   "s": "stella-sora.wiki"
  }
 ],
 "Gerie": [
  {
   "l": "สายสกิล",
   "core": 1,
   "p": [
    "Endless Throes",
    "Agony Cascade",
    "Piercing Sorrow",
    "Shared Sensation"
   ],
   "s": "stella-sora.wiki"
  },
  {
   "l": "สายสกิล (ต่อ)",
   "p": [
    "Everyone's Invited",
    "Shadow Law",
    "Slanderous Strike"
   ],
   "s": "stella-sora.wiki"
  },
  {
   "l": "สายโจมตีปกติ",
   "p": [
    "Beyond All Control",
    "Avalanche of Stone",
    "Lingering Hunger",
    "No Safeword"
   ],
   "s": "stella-sora.wiki"
  }
 ],
 "Nazuna": [
  {
   "l": "ซัพพอร์ตให้ Gerie",
   "p": [
    "Bold Assertion",
    "Feel the Beat",
    "Lucky Drop",
    "Jubilant Spin",
    "Double Delight",
    "Operation: Pandemonium"
   ],
   "s": "stella-sora.wiki"
  }
 ],
 "Ridge": [
  {
   "l": "ซัพพอร์ตให้ Gerie",
   "p": [
    "Reblossom",
    "Hasty Growth",
    "Small Changes",
    "Corrosive Vines",
    "Root Grasp"
   ],
   "s": "stella-sora.wiki"
  }
 ],
 "Wraith": [
  {
   "l": "หลัก",
   "p": [
    "Dauntless Poise",
    "Tempest Stance"
   ],
   "s": "stella-sora.wiki"
  },
  {
   "l": "สายระยะประชิด",
   "core": 1,
   "p": [
    "Last Gasp of Gale",
    "Twin Shadows",
    "Zero Hour",
    "Blade's Waltz",
    "Rapid Draw"
   ],
   "s": "gachabuilds"
  },
  {
   "l": "ใช้ได้ทั้งสองสาย",
   "p": [
    "Unseen Predator",
    "Raging Battle Will"
   ],
   "s": "gachabuilds"
  }
 ],
 "Eleanor": [
  {
   "l": "ซัพพอร์ตให้ Wraith",
   "p": [
    "Function Sustain",
    "Cluster Barrage",
    "Annihilation Echo",
    "Piercing Trajectory",
    "Suppression Analysis",
    "Power Amp",
    "Wind Resonance"
   ],
   "s": "stella-sora.wiki"
  }
 ],
 "Ann": [
  {
   "l": "ซัพพอร์ตให้ Wraith",
   "p": [
    "Warm Wind Wall",
    "Wind Banish",
    "Forest Princess's Blessing",
    "Turbulent Flow",
    "Wind Erosion Havoc"
   ],
   "s": "stella-sora.wiki"
  },
  {
   "l": "ซัพพอร์ตให้ Noya",
   "p": [
    "Warm Wind Guard",
    "Wind Banish"
   ],
   "s": "stella-sora.wiki"
  }
 ],
 "Noya": [
  {
   "l": "Preset ในเกม (แกน)",
   "core": 1,
   "p": [
    "Slash: Windfury!",
    "Slash: Blade Storm!"
   ],
   "s": "gachawiki"
  },
  {
   "l": "Preset ในเกม",
   "p": [
    "Flurry Stance Lv.6",
    "Sandstorm Crush Lv.6",
    "Pebble Storm 6",
    "Blade Dominance 1",
    "Hero's Instinct 1",
    "Space Splitter 3"
   ],
   "s": "gachawiki"
  }
 ],
 "Canace": [
  {
   "l": "Preset ให้ Noya (แกน)",
   "core": 1,
   "p": [
    "Grants Speedup Notion",
    "Grants Blooming Esthetics"
   ],
   "s": "gachawiki"
  },
  {
   "l": "Preset ให้ Noya",
   "p": [
    "Cyclone Acceleration 6",
    "High Pressure Reflux 4",
    "My Presence 1"
   ],
   "s": "gachawiki"
  }
 ],
 "Firenze": [
  {
   "l": "แกน",
   "core": 1,
   "p": [
    "Step Kicking",
    "Nimble Step"
   ],
   "s": "stella-sora.wiki"
  },
  {
   "l": "ลำดับถัดไป",
   "p": [
    "Hunting Command",
    "High Risk",
    "Place Your Bets"
   ],
   "s": "stella-sora.wiki"
  }
 ],
 "Sparkla": [
  {
   "l": "Main Build 1 · เป้าเดียว",
   "p": [
    "Bunny-Ear Volley",
    "Click-Clack Echoes",
    "Leap Barrage",
    "Hover-Rail Volley",
    "Clockwork Resonance"
   ],
   "s": "gachawiki"
  },
  {
   "l": "Main Build 2 · ศัตรูกลุ่ม",
   "p": [
    "Fluffy Rechamber",
    "Neo Radiance Burst",
    "Cyclone Dial",
    "Ticking Aftershock"
   ],
   "s": "gachawiki"
  }
 ],
 "Nanoha": [
  {
   "l": "สายโจมตีปกติ (F2P)",
   "p": [
    "Blossom Flurry",
    "Gale Rage",
    "Phantom Follower",
    "Sun Chaser",
    "Sky Piercer"
   ],
   "s": "mobi.gg"
  },
  {
   "l": "Disc ที่ไกด์แนะนำ",
   "p": [
    "Daylight Garden",
    "Sky, Flower, Poem",
    "Lemon & Black Tea"
   ],
   "s": "mobi.gg"
  }
 ]
};
export const BOARD: Record<string, BoardRow[]> = {
 "shia": [
  {
   "c": "Shia",
   "role": "Snow Rabbit Build",
   "core": [
    "Phantom Step Radiance",
    "Rimecrystal Edge"
   ],
   "cards": [
    {
     "n": "Glacial Dash",
     "lv": 6,
     "g": "S",
     "col": "gold"
    },
    {
     "n": "Subzero Dominion",
     "lv": 6,
     "g": "S",
     "col": "vio"
    },
    {
     "n": "Rimeheart Pulse",
     "lv": 6,
     "g": "A",
     "col": "gold"
    },
    {
     "n": "Rabbit's Beam",
     "lv": 6,
     "g": "B",
     "col": "gold"
    },
    {
     "n": "Hare's Pursuit",
     "lv": 1,
     "g": "",
     "col": "gold",
     "rec": 1
    },
    {
     "n": "Lunar Combo",
     "lv": 1,
     "g": "",
     "col": "gold"
    }
   ],
   "note": "ใช้ Astral Pirouette แทน Phantom Step Radiance เมื่อเจอบอสตัวเล็ก · เกรดของ Lunar Combo ถูกบังในภาพ"
  },
  {
   "c": "Firefly",
   "role": "Giant Sword Sub DPS/Support",
   "core": [
    "Radiance Blade: Blazing Edge",
    "Radiance Blade: Pursuing Slash"
   ],
   "cards": [
    {
     "n": "Domain of Purity",
     "lv": 6,
     "g": "A",
     "col": "vio"
    },
    {
     "n": "Luminous Onslaught",
     "lv": 6,
     "g": "B+",
     "col": "gold"
    },
    {
     "n": "Cosmic Brilliance",
     "lv": 6,
     "g": "B",
     "col": "gold"
    },
    {
     "n": "Blade of Falling Petals",
     "lv": 1,
     "g": "",
     "col": "gold",
     "rec": 1
    },
    {
     "n": "Blade Flash",
     "lv": 6,
     "g": "C",
     "col": "gold"
    },
    {
     "n": "Radiant Ripple",
     "lv": 6,
     "g": "C",
     "col": "vio"
    }
   ]
  },
  {
   "c": "Tilia",
   "role": "Support",
   "core": [
    "Holy Inscription",
    "Renewed Spectrum"
   ],
   "cards": [
    {
     "n": "Enemy Counter",
     "lv": 6,
     "g": "S",
     "col": "vio"
    },
    {
     "n": "Blinding Beam",
     "lv": 6,
     "g": "Varies",
     "col": "gold"
    },
    {
     "n": "Trick Boost",
     "lv": 6,
     "g": "B+",
     "col": "gold"
    },
    {
     "n": "Brilliant Relay",
     "lv": 6,
     "g": "B",
     "col": "vio"
    },
    {
     "n": "Knight's Seal",
     "lv": 6,
     "g": "B",
     "col": "gold"
    },
    {
     "n": "Guardian's Resolve",
     "lv": 6,
     "g": "C",
     "col": "gold"
    },
    {
     "n": "Knight Oath: Courage",
     "lv": 6,
     "g": "C",
     "col": "gold"
    }
   ]
  }
 ],
 "minova": [
  {
   "c": "Minova",
   "role": "Hybrid Build",
   "core": [
    "Ultimatum",
    "Board Tricks"
   ],
   "cards": [
    {
     "n": "More Than Just Pretty",
     "lv": 6,
     "g": "A",
     "col": "gold"
    },
    {
     "n": "Unyielding Strength",
     "lv": 6,
     "g": "A",
     "col": "gold"
    },
    {
     "n": "Radiant Glow",
     "lv": 6,
     "g": "B+",
     "col": "gold"
    },
    {
     "n": "Light Burn",
     "lv": 1,
     "g": "A",
     "col": "vio"
    },
    {
     "n": "Ashwind Rhythm",
     "lv": 1,
     "g": "",
     "col": "vio",
     "rec": 1
    },
    {
     "n": "Starlit Sky",
     "lv": 6,
     "g": "B",
     "col": "vio"
    },
    {
     "n": "Home Court Advantage",
     "lv": 6,
     "g": "B",
     "col": "gold"
    }
   ]
  },
  {
   "c": "Firefly",
   "role": "Giant Sword Sub DPS/Support",
   "core": [
    "Radiance Blade: Blazing Edge",
    "Radiance Blade: Pursuing Slash"
   ],
   "cards": [
    {
     "n": "Domain of Purity",
     "lv": 6,
     "g": "S",
     "col": "vio"
    },
    {
     "n": "Radiant Ripple",
     "lv": 6,
     "g": "A",
     "col": "vio"
    },
    {
     "n": "Blade Flash",
     "lv": 6,
     "g": "B+",
     "col": "gold"
    },
    {
     "n": "Cosmic Brilliance",
     "lv": 6,
     "g": "B",
     "col": "gold"
    },
    {
     "n": "Luminous Onslaught",
     "lv": 6,
     "g": "C",
     "col": "gold"
    }
   ]
  },
  {
   "c": "Tilia",
   "role": "Support",
   "core": [
    "Holy Inscription",
    "Renewed Spectrum"
   ],
   "cards": [
    {
     "n": "Enemy Counter",
     "lv": 6,
     "g": "A",
     "col": "vio"
    },
    {
     "n": "Blinding Beam",
     "lv": 6,
     "g": "Varies",
     "col": "gold"
    },
    {
     "n": "Trick Boost",
     "lv": 6,
     "g": "A",
     "col": "gold"
    },
    {
     "n": "Knight's Seal",
     "lv": 6,
     "g": "B",
     "col": "gold"
    },
    {
     "n": "Brilliant Relay",
     "lv": 6,
     "g": "B",
     "col": "vio"
    },
    {
     "n": "Knight Oath: Courage",
     "lv": 6,
     "g": "C",
     "col": "gold"
    }
   ]
  }
 ],
 "jinglin": [
  {
   "c": "Jinglin",
   "role": "Mark DPS",
   "core": [
    "Energy Storage: Bind",
    "Energy Storage: Channel"
   ],
   "cards": [
    {
     "n": "Conductor Conversion",
     "lv": 6,
     "g": "S",
     "col": "vio"
    },
    {
     "n": "Leakage Protection",
     "lv": 6,
     "g": "B",
     "col": "gold"
    },
    {
     "n": "Heavenly Kirin",
     "lv": 6,
     "g": "B",
     "col": "gold"
    },
    {
     "n": "Auspicious Spirit",
     "lv": 6,
     "g": "C",
     "col": "gold",
     "link": "Lord of Beasts"
    },
    {
     "n": "Lord of Beasts",
     "lv": 1,
     "g": "",
     "col": "gold",
     "link": "Auspicious Spirit"
    }
   ],
   "note": "ในภาพมีสัญลักษณ์เชื่อม Auspicious Spirit กับ Lord of Beasts"
  },
  {
   "c": "Firefly",
   "role": "Giant Sword Sub DPS/Support",
   "core": [
    "Radiance Blade: Blazing Edge",
    "Radiance Blade: Pursuing Slash"
   ],
   "cards": [
    {
     "n": "Domain of Purity",
     "lv": 6,
     "g": "S",
     "col": "vio"
    },
    {
     "n": "Radiant Ripple",
     "lv": 6,
     "g": "A",
     "col": "vio"
    },
    {
     "n": "Blade Flash",
     "lv": 6,
     "g": "B+",
     "col": "gold"
    },
    {
     "n": "Cosmic Brilliance",
     "lv": 6,
     "g": "B",
     "col": "gold"
    },
    {
     "n": "Luminous Onslaught",
     "lv": 6,
     "g": "C",
     "col": "gold"
    }
   ]
  },
  {
   "c": "Tilia",
   "role": "Support",
   "core": [
    "Holy Inscription",
    "Renewed Spectrum"
   ],
   "cards": [
    {
     "n": "Enemy Counter",
     "lv": 6,
     "g": "S",
     "col": "vio"
    },
    {
     "n": "Blinding Beam",
     "lv": 6,
     "g": "S",
     "col": "gold"
    },
    {
     "n": "Trick Boost",
     "lv": 6,
     "g": "A",
     "col": "gold"
    },
    {
     "n": "Knight Oath: Courage",
     "lv": 6,
     "g": "B",
     "col": "gold",
     "link": "Knight's Seal"
    },
    {
     "n": "Knight's Seal",
     "lv": 6,
     "g": "B",
     "col": "gold",
     "link": "Knight Oath: Courage"
    },
    {
     "n": "Brilliant Relay",
     "lv": 6,
     "g": "B",
     "col": "vio"
    }
   ],
   "note": "ในภาพมีสัญลักษณ์เชื่อม Knight Oath: Courage กับ Knight's Seal"
  }
 ]
};
