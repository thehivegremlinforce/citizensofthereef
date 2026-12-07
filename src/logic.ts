// Game rules, points and badges. Persistence is a tiny store interface.
// The MVP uses localStorage. A later server store can implement ReefStore.

export type Tier = "common" | "uncommon" | "rare" | "epic" | "legendary";
export type Mode = "play" | "practice" | "daily" | "cert" | "site";

export type Broad = { id: string; name: string; tip: string; more: string; crop: string };
export type Taxon = {
  id: string;
  name: string;
  broad: string;
  more: string;
  count: number;
  share: number;
  tier: Tier;
};
export type Site = {
  id: string;
  name: string;
  named: boolean;
  distanceKm: number | null;
  lat: number;
  lng: number;
  region: string;
  date: string;
  hardCoral: number;
  algae: number;
  softCoral: number;
  playable: boolean;
  conditionSource: string;
};
export type Point = {
  id: string;
  siteId: string;
  image: string;
  x: number;
  y: number;
  gold: boolean;
  taxonId: string | null;
  sourceCode: string | null;
  demoClass: string | null;
};
export type Manifest = {
  provenance: Record<string, string | number>;
  broads: Broad[];
  taxa: Taxon[];
  sites: Site[];
  points: Point[];
};

export type Vote = {
  pointId: string;
  choice: string;
  gold: boolean;
  correct: boolean | null;
  siteId: string;
  region: string;
  at: number;
  mode: Mode;
  ms: number;
};

export type Booking = {
  id: string;
  mentorId: string;
  slot: string;
  opensAt: number;
  messages: { from: "you" | "mentor"; text: string }[];
};

export type Save = {
  id: string;
  nickname: string;
  avatar: string;
  bio: string;
  helpTopics: string;
  favourite: string[];
  createdAt: number;
  earned: number;
  spent: number;
  combo: number;
  bestCombo: number;
  dayStreak: number;
  freeze: number;
  lastPlayDay: string;
  goldCorrect: number;
  goldTotal: number;
  uploadCount: number;
  joined: string[];
  byClass: Record<string, { ok: number; n: number }>;
  confusion: Record<string, number>;
  caught: Record<string, { at: number; pointId: string; tier: Tier }>;
  votes: Vote[];
  ledger: { at: number; amount: number; reason: string; siteId?: string }[];
  certified: boolean;
  certScore: number | null;
  redemptions: { item: string; at: number }[];
  pledge: number;
  owned: string[];
  frame: string;
  mapTheme: string;
  bookings: Booking[];
  blocks: string[];
  reports: { mentorId: string; at: number; note: string }[];
  explored: string[];
  helped: string[];
  consensusHits: number;
  chatsOpened: string[];
  seenBadges: string[];
  expertPaid: string[];
  roundsDone: number;
  tutorialLeft: number;
  settings: { reduced: boolean; large: boolean; contrast: boolean; sound: boolean; haptics: boolean };
  dailyDate: string;
  dailyDone: boolean;
  weekKey: string;
  weekCorrect: number;
  weekSite: Record<string, number>;
  personalClaimed: boolean;
  groupClaimed: boolean;
  sessionLabels: number;
  sessions: { day: string; labels: number; correct: number; gold: number }[];
  lastSeen: number;
  stock: { thongs: number; float: number; hat: number };
};

export type QOption = { id: string; name: string; crop: string; broad: string };
export type Question = {
  point: Point;
  options: QOption[];
  correctId: string | null;
  fine: boolean;
  /** True when this card repeats a real expert point because that growth form is scarce. */
  demo?: boolean;
};

export type Line = { label: string; value: string };
export type Capture = {
  taxonId: string;
  name: string;
  tier: Tier;
  more: string;
  share: number;
  count: number;
  site: string;
  date: string;
  region: string;
  image: string;
  x: number;
  y: number;
  first: boolean;
};
export type BadgeInfo = {
  id: string;
  name: string;
  group: string;
  tierLabel: string;
  reef: string;
  shape: Shape;
  unique?: boolean;
};
export type Shape = "circle" | "triangle" | "hex" | "diamond" | "star";

export type AnswerOut = {
  save: Save;
  points: number;
  lines: Line[];
  correct: boolean | null;
  gold: boolean;
  tip: string;
  more: string;
  actualName: string;
  capture: Capture | null;
  consensus: boolean;
  firstMatch: boolean;
  streakNote: string;
  combo: number;
  newBadges: BadgeInfo[];
};

const KEY = "cor-reef-v1";

export const RANKS = [
  { at: 0, name: "Polyp" },
  { at: 200, name: "Coral Recruit" },
  { at: 500, name: "Patch Scout" },
  { at: 1000, name: "Reef Ranger" },
  { at: 2000, name: "Lagoon Warden" },
  { at: 4000, name: "Crest Captain" },
  { at: 8000, name: "Reef Guardian" },
];

export const RARITY_BONUS: Record<Tier, number> = {
  common: 0,
  uncommon: 10,
  rare: 25,
  epic: 50,
  legendary: 100,
};

export const TIER_RANK: Record<Tier, number> = {
  common: 0,
  uncommon: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
};

const TIER_SHAPE: Record<string, { shape: Shape; reef: string }> = {
  Bronze: { shape: "circle", reef: "Polyp" },
  Silver: { shape: "triangle", reef: "Branch" },
  Gold: { shape: "hex", reef: "Colony" },
  Platinum: { shape: "diamond", reef: "Reef" },
};

export const SHORT: Record<string, string> = {
  "ACR-TCD": "Table Acropora",
  "ACR-BRA": "Branching Acropora",
  "ACR-PE": "Plate Acropora",
  "ACR-HIP": "Hispidose Acropora",
  "ACR-OTH": "Other Acropora",
  "FAV-MUS": "Massive coral",
  POCI: "Pocilloporidae",
  "POR-BRA": "Branching Porites",
  "POR-ENC": "Encrusting Porites",
  "POR-MASS": "Massive Porites",
  "OTH-HC": "Other hard coral",
  "ALC-SF": "Alcyoniidae",
  GORG: "Sea fans",
  "OTH-SF": "Other soft coral",
  DSUB: "Algal matrix",
  Turf: "Turf algae",
  Turfsa: "Turf and sand",
  MALG: "Macroalgae",
  MAENR: "Red macroalgae",
  CCA: "Crustose algae",
  Sand: "Sand",
  "OTH-SINV": "Sessile animals",
  "MOB-INV": "Mobile animals",
  WATER: "Water",
  Other: "Other",
};

/** Player answers are these four growth forms. Expert codes map only when the label says the shape. */
export const FORMS: { id: string; name: string; tip: string }[] = [
  { id: "branching", name: "Branching", tip: "Branches like a tree or antler." },
  { id: "plating", name: "Plating", tip: "Flat plates, tables or tiered sheets." },
  { id: "mounding", name: "Mounding", tip: "A dome, boulder or massive mound." },
  { id: "other-coral", name: "Other coral", tip: "Coral, but not a clear branch, plate or mound." },
];

export const FORM_OF: Record<string, string> = {
  "ACR-BRA": "branching",
  "ACR-HIP": "branching",
  "POR-BRA": "branching",
  "ACR-PE": "plating",
  "ACR-TCD": "plating",
  "FAV-MUS": "mounding",
  "POR-MASS": "mounding",
  "ACR-OTH": "other-coral",
  "OTH-HC": "other-coral",
  POCI: "other-coral",
  "POR-ENC": "other-coral",
};

export function formOf(taxonId: string | null | undefined) {
  if (!taxonId) return null;
  return FORM_OF[taxonId] || null;
}

export function formById(id: string | null | undefined) {
  return FORMS.find((f) => f.id === id) || null;
}

export const REGION_LABEL: Record<string, string> = {
  "far-northern": "Far Northern",
  northern: "Northern",
  central: "Central",
  southern: "Southern",
};

export const MENTORS = [
  { id: "nori", name: "Nori", rank: "Reef Ranger", strong: "matrix", strongName: "Algal matrix", bio: "Demo mentor. Not a real person.", topics: "Telling turf from sand", avatar: "N" },
  { id: "kelp", name: "Kelp", rank: "Crest Captain", strong: "macro", strongName: "Macroalgae", bio: "Demo mentor. Not a real person.", topics: "Macroalgae and pink crusts", avatar: "K" },
  { id: "pip", name: "Pip", rank: "Patch Scout", strong: "soft", strongName: "Soft coral", bio: "Demo mentor. Not a real person.", topics: "Soft corals", avatar: "P" },
  { id: "silt", name: "Silt", rank: "Lagoon Warden", strong: "sand", strongName: "Sand", bio: "Demo mentor. Not a real person.", topics: "Sand and bare patches", avatar: "S" },
  { id: "tabby", name: "Tabby", rank: "Reef Guardian", strong: "hard", strongName: "Hard coral", bio: "Demo mentor. Not a real person.", topics: "Hard coral growth forms", avatar: "T" },
];

export const DEMOS = [
  { name: "Kelp (demo)", earned: 1260, week: 80, acc: 0.93, rare: "Legendary", gold: 70 },
  { name: "Nori (demo)", earned: 840, week: 120, acc: 0.88, rare: "Epic", gold: 40 },
  { name: "Pip (demo)", earned: 360, week: 40, acc: 0.71, rare: "Uncommon", gold: 18 },
  { name: "Silt (demo)", earned: 210, week: 20, acc: 0.64, rare: "Rare", gold: 12 },
];

export const DEMO_PLEDGE = 400;
export const GROUP_GOAL = 4;
export const PERSONAL_GOAL = 8;
export const SITE_TARGET = 6;

export function melbourneDay(d = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Melbourne" }).format(d);
}

export function weekKey(day = melbourneDay()) {
  const [y, m, d] = day.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const start = new Date(Date.UTC(y, 0, 1));
  const week = Math.ceil(((dt.getTime() - start.getTime()) / 86400000 + start.getUTCDay() + 1) / 7);
  return `${y}-W${week}`;
}

function addDays(iso: string, n: number) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + n);
  return dt.toISOString().slice(0, 10);
}

export function emptySave(): Save {
  return {
    id: Math.random().toString(36).slice(2, 10),
    nickname: "Reef guest",
    avatar: "R",
    bio: "",
    helpTopics: "",
    favourite: [],
    createdAt: Date.now(),
    earned: 0,
    spent: 0,
    combo: 0,
    bestCombo: 0,
    dayStreak: 0,
    freeze: 1,
    lastPlayDay: "",
    goldCorrect: 0,
    goldTotal: 0,
    uploadCount: 0,
    joined: [],
    byClass: {},
    confusion: {},
    caught: {},
    votes: [],
    ledger: [],
    certified: false,
    certScore: null,
    redemptions: [],
    pledge: 0,
    owned: [],
    frame: "",
    mapTheme: "night",
    bookings: [],
    blocks: [],
    reports: [],
    explored: [],
    helped: [],
    consensusHits: 0,
    chatsOpened: [],
    seenBadges: [],
    expertPaid: [],
    roundsDone: 0,
    tutorialLeft: 3,
    settings: { reduced: false, large: false, contrast: false, sound: false, haptics: true },
    dailyDate: "",
    dailyDone: false,
    weekKey: weekKey(),
    weekCorrect: 0,
    weekSite: {},
    personalClaimed: false,
    groupClaimed: false,
    sessionLabels: 0,
    sessions: [],
    lastSeen: Date.now(),
    stock: { thongs: 40, float: 25, hat: 30 },
  };
}

export interface ReefStore {
  load(): Save;
  save(s: Save): void;
}

export const browserStore: ReefStore = {
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return emptySave();
      const parsed = JSON.parse(raw) as Partial<Save>;
      const base = emptySave();
      return {
        ...base,
        ...parsed,
        settings: { ...base.settings, ...(parsed.settings || {}) },
        stock: { ...base.stock, ...(parsed.stock || {}) },
        joined: parsed.joined || [],
        byClass: parsed.byClass || {},
        confusion: parsed.confusion || {},
        caught: parsed.caught || {},
        weekSite: parsed.weekSite || {},
      };
    } catch {
      return emptySave();
    }
  },
  save(s) {
    localStorage.setItem(KEY, JSON.stringify(s));
  },
};

export function balance(s: Save) {
  return s.earned - s.spent;
}

export function rankOf(earned: number) {
  let current = RANKS[0];
  let next: (typeof RANKS)[number] | null = RANKS[1];
  for (let i = 0; i < RANKS.length; i++) {
    if (earned >= RANKS[i].at) {
      current = RANKS[i];
      next = RANKS[i + 1] || null;
    }
  }
  return { name: current.name, next: next?.name || null, nextAt: next?.at ?? current.at, prev: current.at };
}

export function mastery(ok: number, n: number): "Novice" | "Spotter" | "Expert" {
  if (n < 4) return "Novice";
  const a = ok / n;
  if (a >= 0.85 && n >= 6) return "Expert";
  if (a >= 0.7) return "Spotter";
  return "Novice";
}

export function trust(s: Save) {
  const acc = (s.goldCorrect + 4) / (s.goldTotal + 8);
  const w = s.certified ? acc * 1.5 : acc;
  return Math.round(w * 100) / 100;
}

export function siteLabel(site: Site) {
  if (site.named && site.distanceKm != null) return `Near ${site.name} (${site.distanceKm} km)`;
  return site.name;
}

export function featuredSite(m: Manifest) {
  const play = m.sites.filter((s) => s.playable);
  return play.reduce((a, b) => (a.hardCoral <= b.hardCoral ? a : b));
}

export type ReefNeed = { site: Site; left: number; mult: number; score: number };

export function reefsByNeed(m: Manifest, s: Save): ReefNeed[] {
  return m.sites
    .filter((site) => site.playable)
    .map((site) => {
      const n = labelsAt(s, site.id);
      const left = Math.max(0, SITE_TARGET - n);
      const score = 0.75 * (left / SITE_TARGET) + 0.25 * (1 - site.hardCoral);
      return { site, left, mult: siteMultiplier(s, site), score };
    })
    .sort((a, b) => b.score - a.score);
}

export function labelsAt(s: Save, siteId: string) {
  return s.votes.filter((v) => v.siteId === siteId && v.choice !== "unsure" && v.mode !== "practice" && v.mode !== "cert").length;
}

export function siteMultiplier(s: Save, site: Site) {
  const n = labelsAt(s, site.id);
  let mult = n < 3 ? 2 : n < SITE_TARGET ? 1.5 : 1;
  const regions = ["far-northern", "northern", "central", "southern"];
  const counts: Record<string, number> = {};
  for (const r of regions) counts[r] = 0;
  for (const v of s.votes) {
    if (v.choice === "unsure" || v.mode === "practice") continue;
    counts[v.region] = (counts[v.region] || 0) + 1;
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (total >= 8) {
    const share = (counts[site.region] || 0) / total;
    if (share < 0.25 * 0.75) mult = Math.max(mult, 1.5);
    if (share > 0.25 * 1.5) mult = Math.min(mult, 1);
  }
  return mult;
}

function rollWeek(s: Save): Save {
  const key = weekKey();
  if (s.weekKey === key) return s;
  return { ...s, weekKey: key, weekCorrect: 0, weekSite: {}, personalClaimed: false, groupClaimed: false };
}

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: T[], rng: () => number) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function taxonMap(m: Manifest) {
  return Object.fromEntries(m.taxa.map((t) => [t.id, t]));
}
function broadMap(m: Manifest) {
  return Object.fromEntries(m.broads.map((b) => [b.id, b]));
}

function broadOf(p: Point, taxa: Record<string, Taxon>) {
  if (!p.taxonId) return p.demoClass || "other";
  return taxa[p.taxonId]?.broad || "other";
}

export function locationWords(x: number, y: number) {
  const h = x < 0.34 ? "on the left" : x > 0.66 ? "on the right" : "near the middle horizontally";
  const v = y < 0.34 ? "in the upper third" : y > 0.66 ? "in the lower third" : "around the middle vertically";
  return `The highlighted area is ${h}, ${v}. What's in the highlighted area?`;
}

function topMissed(s: Save) {
  let best = "";
  let n = 0;
  for (const [key, count] of Object.entries(s.confusion)) {
    const actual = key.split(">")[1];
    if (count > n && actual) {
      n = count;
      best = actual;
    }
  }
  return n >= 2 ? best : "";
}

function optionBroad(m: Manifest, id: string): QOption {
  const b = broadMap(m)[id];
  return { id, name: b?.name || id, crop: b?.crop || "", broad: id };
}

function formOptions(rng: () => number): QOption[] {
  return shuffle(
    FORMS.map((f) => ({ id: f.id, name: f.name, crop: "", broad: f.id })),
    rng,
  );
}

function toQuestion(p: Point, rng: () => number, demo = false): Question {
  return { point: p, options: formOptions(rng), correctId: formOf(p.taxonId), fine: false, demo };
}

export function buildRound(m: Manifest, s0: Save, opts: { mode: Mode; siteId?: string }): Question[] {
  const s = rollWeek(s0);
  const count = opts.mode === "cert" ? 8 : 10;
  const rng = opts.mode === "daily" ? mulberry32(hash(melbourneDay() + (opts.siteId || ""))) : Math.random;
  let pool = m.points.filter((p) => (!opts.siteId || p.siteId === opts.siteId) && p.gold && !!formOf(p.taxonId));
  const gold = pool;
  const siteRegion = Object.fromEntries(m.sites.map((site) => [site.id, site.region]));
  const missed = topMissed(s);
  const used = new Set<string>();
  const picked: Point[] = [];
  const regions = ["far-northern", "northern", "central", "southern"].filter((r) =>
    gold.some((p) => siteRegion[p.siteId] === r),
  );
  const regionWeight = (r: string) => {
    const n = s.votes.filter((v) => v.region === r && v.mode !== "practice").length;
    return 1 / (1 + n);
  };
  while (picked.length < count && used.size < gold.length) {
    let region = regions[0];
    if (!opts.siteId && regions.length) {
      const weights = regions.map(regionWeight);
      const sum = weights.reduce((a, b) => a + b, 0);
      let roll = rng() * sum;
      region = regions[0];
      for (let i = 0; i < regions.length; i++) {
        roll -= weights[i];
        if (roll <= 0) {
          region = regions[i];
          break;
        }
      }
    }
    let candidates = gold.filter((p) => !used.has(p.id) && (opts.siteId || siteRegion[p.siteId] === region));
    if (!candidates.length) candidates = gold.filter((p) => !used.has(p.id));
    if (!candidates.length) break;
    if (missed && rng() < 0.55) {
      const biased = candidates.filter((p) => formOf(p.taxonId) === missed);
      if (biased.length) candidates = biased;
    }
    // Prefer under-labelled sites.
    candidates = candidates.slice().sort((a, b) => labelsAt(s, a.siteId) - labelsAt(s, b.siteId));
    const top = candidates.slice(0, Math.max(3, Math.ceil(candidates.length / 3)));
    const choice = top[Math.floor(rng() * top.length)];
    used.add(choice.id);
    picked.push(choice);
  }
  const questions = shuffle(picked, rng).map((p) => toQuestion(p, rng));
  // If a growth form is missing from the round, repeat a real expert point and mark it Demo.
  for (const form of FORMS) {
    if (questions.some((q) => q.correctId === form.id)) continue;
    const sample = m.points.find((p) => formOf(p.taxonId) === form.id);
    if (!sample) continue;
    questions.push(toQuestion(sample, rng, true));
  }
  while (questions.length > count) {
    const idx = questions.findIndex(
      (q) => !q.demo && questions.filter((x) => x.correctId === q.correctId).length > 1,
    );
    if (idx < 0) break;
    questions.splice(idx, 1);
  }
  return questions.slice(0, count);
}

function addPoints(s: Save, amount: number, reason: string, siteId?: string): Save {
  if (!amount) return s;
  return {
    ...s,
    earned: s.earned + Math.max(0, amount),
    spent: amount < 0 ? s.spent + -amount : s.spent,
    ledger: [...s.ledger, { at: Date.now(), amount, reason, siteId }],
  };
}

function badgeCatalog(s: Save, m: Manifest): BadgeInfo[] {
  const out: BadgeInfo[] = [];
  const tiers = ["Bronze", "Silver", "Gold", "Platinum"] as const;
  const tracks: { id: string; name: string; value: number; marks: number[]; labels?: string[] }[] = [
    { id: "labels", name: "Correct labels", value: s.goldCorrect, marks: [10, 50, 250, 1000] },
    { id: "combo", name: "Combo streak", value: s.bestCombo, marks: [3, 7, 12, 20] },
    { id: "days", name: "Day streak", value: s.dayStreak, marks: [2, 3, 7, 14] },
    {
      id: "rare",
      name: "Rare catches",
      value: Object.values(s.caught).filter((c) => c.tier !== "common").length,
      marks: [1, 3, 6, 12],
    },
    {
      id: "rarity",
      name: "Rarity reached",
      value: Object.values(s.caught).reduce((n, c) => Math.max(n, TIER_RANK[c.tier]), 0),
      marks: [1, 2, 3, 4],
      labels: ["Uncommon", "Rare", "Epic", "Legendary"],
    },
    { id: "reefs", name: "Reefs explored", value: s.explored.length, marks: [1, 3, 6, 10] },
    { id: "help", name: "Sites that needed help", value: s.helped.length, marks: [1, 2, 4, 8] },
    { id: "consensus", name: "Consensus hits", value: s.consensusHits, marks: [1, 3, 8, 20] },
    { id: "chats", name: "Mentor chats", value: s.chatsOpened.length, marks: [1, 2, 4, 8] },
  ];
  for (const b of FORMS) {
    tracks.push({
      id: "class-" + b.id,
      name: b.name,
      value: s.byClass[b.id]?.ok || 0,
      marks: [4, 10, 20, 40],
    });
  }
  for (const track of tracks) {
    track.marks.forEach((mark, i) => {
      if (track.value >= mark) {
        const label = track.labels ? track.labels[i] : tiers[i];
        const meta = track.labels
          ? { shape: (["circle", "triangle", "hex", "diamond"] as Shape[])[i], reef: label }
          : TIER_SHAPE[label];
        out.push({
          id: `${track.id}-${i}`,
          name: track.name,
          group: track.id,
          tierLabel: label,
          reef: meta.reef,
          shape: meta.shape,
        });
      }
    });
  }
  if (s.goldCorrect >= 1) {
    out.push({ id: "first-match", name: "First Match", group: "first-match", tierLabel: "First Match", reef: "First Match", shape: "star", unique: true });
  }
  if (s.certified) {
    out.push({ id: "certified", name: "Certified Reef Labeller", group: "certified", tierLabel: "Certified", reef: "Certified", shape: "hex", unique: true });
  }
  if ((s.uploadCount || 0) >= 1) {
    out.push({ id: "first-upload", name: "First Upload", group: "first-upload", tierLabel: "First Upload", reef: "Contributor", shape: "star", unique: true });
  }
  if ((s.joined || []).length >= 1) {
    out.push({ id: "reef-local", name: "Reef Local", group: "reef-local", tierLabel: "Reef Local", reef: "Community", shape: "circle", unique: true });
  }
  return out;
}

export function earnedBadgeIds(s: Save, m: Manifest) {
  return badgeCatalog(s, m).map((b) => b.id);
}

export type TrackView = {
  id: string;
  name: string;
  value: number;
  next: number | null;
  tierLabel: string | null;
  shape: Shape;
  reef: string;
  locked: boolean;
};

export function tracks(s: Save, m: Manifest): TrackView[] {
  const tiers = ["Bronze", "Silver", "Gold", "Platinum"];
  const shapes: Shape[] = ["circle", "triangle", "hex", "diamond"];
  const defs: { id: string; name: string; value: number; marks: number[]; labels?: string[] }[] = [
    { id: "labels", name: "Correct labels", value: s.goldCorrect, marks: [10, 50, 250, 1000] },
    { id: "combo", name: "Combo streak", value: s.bestCombo, marks: [3, 7, 12, 20] },
    { id: "days", name: "Day streak", value: s.dayStreak, marks: [2, 3, 7, 14] },
    { id: "rare", name: "Rare catches", value: Object.values(s.caught).filter((c) => c.tier !== "common").length, marks: [1, 3, 6, 12] },
    {
      id: "rarity",
      name: "Rarity reached",
      value: Object.values(s.caught).reduce((n, c) => Math.max(n, TIER_RANK[c.tier]), 0),
      marks: [1, 2, 3, 4],
      labels: ["Uncommon", "Rare", "Epic", "Legendary"],
    },
    { id: "reefs", name: "Reefs explored", value: s.explored.length, marks: [1, 3, 6, 10] },
    { id: "help", name: "Sites that needed help", value: s.helped.length, marks: [1, 2, 4, 8] },
    { id: "consensus", name: "Consensus hits", value: s.consensusHits, marks: [1, 3, 8, 20] },
    { id: "chats", name: "Mentor chats", value: s.chatsOpened.length, marks: [1, 2, 4, 8] },
    ...FORMS.map((b) => ({ id: "class-" + b.id, name: b.name, value: s.byClass[b.id]?.ok || 0, marks: [4, 10, 20, 40] })),
  ];
  return defs.map((d) => {
    let idx = -1;
    d.marks.forEach((mark, i) => {
      if (d.value >= mark) idx = i;
    });
    const next = d.marks[idx + 1] ?? null;
    const label = idx < 0 ? null : d.labels ? d.labels[idx] : tiers[idx];
    const shape = idx < 0 ? "circle" : shapes[Math.min(idx, 3)];
    const reef = label ? (d.labels ? label : TIER_SHAPE[label].reef) : "Locked";
    return { id: d.id, name: d.name, value: d.value, next, tierLabel: label, shape, reef, locked: idx < 0 };
  });
}

function freshBadges(before: Save, after: Save, m: Manifest) {
  const have = new Set(before.seenBadges);
  return badgeCatalog(after, m).filter((b) => !have.has(b.id));
}

export function applyAnswer(s0: Save, m: Manifest, q: Question, choice: string, ms: number, mode: Mode): AnswerOut {
  let s = rollWeek(s0);
  const site = m.sites.find((x) => x.id === q.point.siteId)!;
  const taxa = taxonMap(m);
  const broads = broadMap(m);
  const taxon = q.point.taxonId ? taxa[q.point.taxonId] : null;
  const gold = q.point.gold;
  const unsure = choice === "unsure";
  const correct = gold && !unsure ? choice === q.correctId : null;
  const scored = mode === "play" || mode === "daily" || mode === "site";
  const lines: Line[] = [];
  let points = 0;
  let consensus = false;
  let capture: Capture | null = null;
  let combo = s.combo;
  let streakNote = "";

  if (scored && gold && correct) {
    combo += 1;
    const steps = [1, 1.1, 1.2, 1.3, 1.4, 1.5];
    const streakM = steps[Math.min(combo - 1, 5)];
    const siteM = siteMultiplier(s, site);
    const fast = ms < 700;
    const recent = s.votes.filter((v) => v.gold && v.mode !== "practice").slice(-20);
    const low = recent.length >= 8 && recent.filter((v) => v.correct).length / recent.length < 0.5;
    let throttle = 1;
    if (fast) throttle *= 0.5;
    if (low) throttle *= 0.5;
    const sub = Math.round(10 * 2 * streakM * siteM * throttle);
    const willCapture = !!taxon;
    const bonus = willCapture ? RARITY_BONUS[taxon!.tier] : 0;
    points = sub + Math.round(bonus * throttle);
    lines.push({ label: "Base", value: "+10" });
    lines.push({ label: "Correct gold", value: "x2" });
    lines.push({ label: "Combo", value: `x${streakM.toFixed(1)}` });
    if (siteM !== 1) lines.push({ label: "Site need", value: `x${siteM}` });
    if (bonus) lines.push({ label: `${taxon!.tier} catch`, value: `+${bonus}` });
    if (fast) lines.push({ label: "Very fast answer", value: "x0.5" });
    if (low) lines.push({ label: "Accuracy under half", value: "x0.5" });
  } else if (scored && !gold && !unsure) {
    const siteM = siteMultiplier(s, site);
    const fast = ms < 700;
    const recent = s.votes.filter((v) => v.gold && v.mode !== "practice").slice(-20);
    const low = recent.length >= 8 && recent.filter((v) => v.correct).length / recent.length < 0.5;
    let throttle = fast ? 0.5 : 1;
    if (low) throttle *= 0.5;
    points = Math.round(10 * siteM * throttle);
    lines.push({ label: "Base", value: "+10" });
    if (siteM !== 1) lines.push({ label: "Site need", value: `x${siteM}` });
    if (fast) lines.push({ label: "Very fast answer", value: "x0.5" });
    if (choice === q.point.demoClass) {
      points += 15;
      consensus = true;
      lines.push({ label: "Demo consensus", value: "+15" });
    }
  } else if (gold && !correct && !unsure) {
    combo = 0;
    lines.push({ label: "Miss", value: "0" });
  } else if (unsure) {
    lines.push({ label: "I don't know", value: "0" });
  }

  const firstMatch = !!(scored && gold && correct && s.goldCorrect === 0);
  const day = scored && gold && correct ? touchDay(s) : { save: s, note: "" };
  s = day.save;
  streakNote = day.note;

  const formId = formOf(taxon?.id);
  const form = formById(formId);
  if (scored && gold && correct && form && taxon && (taxon.tier !== "common" || !s.caught[form.id])) {
    const first = !s.caught[form.id];
    capture = {
      taxonId: form.id,
      name: form.name,
      tier: taxon.tier,
      more: `Expert label: ${taxon.name}. ${taxon.more}`,
      share: taxon.share,
      count: taxon.count,
      site: siteLabel(site),
      date: site.date,
      region: REGION_LABEL[site.region] || site.region,
      image: q.point.image,
      x: q.point.x,
      y: q.point.y,
      first,
    };
  }

  const byClass = { ...s.byClass };
  if ((scored || mode === "cert") && gold && !unsure && form) {
    const cur = byClass[form.id] || { ok: 0, n: 0 };
    byClass[form.id] = { ok: cur.ok + (correct ? 1 : 0), n: cur.n + 1 };
  }

  const confusion = { ...s.confusion };
  if ((scored || mode === "cert") && gold && !unsure && correct === false && q.correctId) {
    const key = `${choice}>${q.correctId}`;
    confusion[key] = (confusion[key] || 0) + 1;
  }

  const caught = { ...s.caught };
  if (capture && form && taxon) {
    const prev = caught[form.id];
    if (!prev || TIER_RANK[taxon.tier] >= TIER_RANK[prev.tier]) {
      caught[form.id] = { at: Date.now(), pointId: q.point.id, tier: taxon.tier };
    }
  }

  const explored = s.explored.includes(site.id) ? s.explored : [...s.explored, site.id];
  const mult = siteMultiplier(s, site);
  const helped = mult >= 1.5 && !s.helped.includes(site.id) && scored && !unsure ? [...s.helped, site.id] : s.helped;
  const weekSite = { ...s.weekSite };
  if (scored && !unsure) weekSite[site.id] = (weekSite[site.id] || 0) + 1;

  let next: Save = {
    ...s,
    combo,
    bestCombo: Math.max(s.bestCombo, combo),
    goldCorrect: s.goldCorrect + ((scored || mode === "cert") && gold && correct ? 1 : 0),
    goldTotal: s.goldTotal + ((scored || mode === "cert") && gold && !unsure ? 1 : 0),
    byClass,
    confusion,
    caught,
    explored,
    helped,
    weekSite,
    weekCorrect: s.weekCorrect + (scored && gold && correct ? 1 : 0),
    consensusHits: s.consensusHits + (consensus ? 1 : 0),
    sessionLabels: s.sessionLabels + (mode === "practice" ? 0 : 1),
    votes: [
      ...s.votes,
      {
        pointId: q.point.id,
        choice,
        gold,
        correct,
        siteId: site.id,
        region: site.region,
        at: Date.now(),
        mode,
        ms,
      },
    ],
  };
  if (scored && points) next = addPoints(next, points, "label", site.id);

  if (form && byClass[form.id]) {
    const level = mastery(byClass[form.id].ok, byClass[form.id].n);
    if (level === "Expert" && !next.expertPaid.includes(form.id)) {
      next = addPoints({ ...next, expertPaid: [...next.expertPaid, form.id] }, 40, "mastery");
      lines.push({ label: "Expert bonus", value: "+40" });
      points += 40;
    }
  }

  const beforeSeen = s0;
  const newBadges = freshBadges(beforeSeen, next, m);
  const actual = formById(q.correctId)?.name || "No expert label";
  const tipForm = formById(q.correctId) || form;
  lines.push({ label: "Total", value: `${points >= 0 ? "+" : ""}${points}` });

  return {
    save: next,
    points,
    lines,
    correct,
    gold,
    tip: tipForm?.tip || "Look at the shape in the highlighted area.",
    more: taxon ? `Expert label: ${taxon.name}. ${taxon.more}` : "",
    actualName: actual,
    capture: scored ? capture : null,
    consensus,
    firstMatch,
    streakNote,
    combo,
    newBadges,
  };
}

function touchDay(s: Save) {
  const today = melbourneDay();
  if (s.lastPlayDay === today) return { save: s, note: "" };
  let streak = 1;
  let freeze = s.freeze;
  let note = "";
  if (s.lastPlayDay) {
    if (s.lastPlayDay === addDays(today, -1)) streak = s.dayStreak + 1;
    else if (s.lastPlayDay === addDays(today, -2) && freeze > 0) {
      freeze -= 1;
      streak = s.dayStreak + 1;
      note = "A freeze kept your day streak.";
    } else {
      streak = 1;
      note = "Day streak starts at 1.";
    }
  }
  if (streak > 0 && streak % 7 === 0 && freeze < 2) {
    freeze += 1;
    note = "You earned a streak freeze.";
  }
  return { save: { ...s, dayStreak: streak, freeze, lastPlayDay: today }, note };
}

export function finishRound(
  s0: Save,
  mode: Mode,
  m: Manifest,
  stats: { correct: number; gold: number; labels: number },
) {
  let s = rollWeek(s0);
  const notes: string[] = [];
  const before = s.seenBadges.slice();
  if (mode === "daily") {
    const today = melbourneDay();
    if (s.dailyDate !== today) s = { ...s, dailyDate: today, dailyDone: false };
    if (!s.dailyDone && stats.gold >= 4 && stats.correct / stats.gold >= 0.8) {
      s = addPoints(s, 40, "daily");
      notes.push("Daily bonus +40");
    }
    s = { ...s, dailyDone: true, dailyDate: today };
  }
  if (mode === "cert" && stats.gold) {
    const acc = stats.correct / stats.gold;
    s = { ...s, certScore: acc };
    if (acc >= 0.8 && !s.certified) {
      s = { ...s, certified: true };
      s = addPoints(s, 150, "cert");
      notes.push("Certified Reef Labeller. +150");
    } else if (acc < 0.8) notes.push("Not quite 80% yet. You can try again.");
  }
  if (mode === "play" || mode === "daily" || mode === "site") {
    if (!s.personalClaimed && s.weekCorrect >= PERSONAL_GOAL) {
      s = addPoints(s, 80, "weekly-personal");
      s = { ...s, personalClaimed: true };
      notes.push("Personal goal +80");
    }
    const feat = featuredSite(m);
    if (!s.groupClaimed && (s.weekSite[feat.id] || 0) >= GROUP_GOAL) {
      s = addPoints(s, 60, "weekly-group");
      s = { ...s, groupClaimed: true };
      notes.push(`Group goal at ${feat.name} +60`);
    }
  }
  const day = melbourneDay();
  s = {
    ...s,
    roundsDone: s.roundsDone + (mode === "practice" ? 0 : 1),
    sessions: [...s.sessions, { day, labels: stats.labels, correct: stats.correct, gold: stats.gold }],
  };
  const newBadges = badgeCatalog(s, m).filter((b) => !before.includes(b.id) && !s0.seenBadges.includes(b.id));
  return { save: s, notes, newBadges };
}

export function markBadgesSeen(s: Save, ids: string[]) {
  return { ...s, seenBadges: [...new Set([...s.seenBadges, ...ids])] };
}

export function topConfusion(s: Save, m: Manifest) {
  let best: { chosen: string; actual: string; n: number } | null = null;
  const taxa = taxonMap(m);
  const broads = broadMap(m);
  const name = (id: string) => formById(id)?.name || taxa[id]?.name || broads[id]?.name || SHORT[id] || id;
  const crop = (id: string) => broads[id]?.crop || (taxa[id] ? broads[taxa[id].broad]?.crop : "") || "";
  for (const [key, n] of Object.entries(s.confusion)) {
    const [chosen, actual] = key.split(">");
    if (!actual || chosen === actual) continue;
    if (!best || n > best.n) best = { chosen: name(chosen), actual: name(actual), n };
    if (best && n === best.n) best = { chosen: name(chosen), actual: name(actual), n };
  }
  if (!best || best.n < 2) return null;
  const [chosenId, actualId] = Object.entries(s.confusion).sort((a, b) => b[1] - a[1])[0][0].split(">");
  return { ...best, chosenCrop: crop(chosenId), actualCrop: crop(actualId) };
}

export function weakestBroad(s: Save, _m: Manifest) {
  let weak = FORMS[0];
  let score = 1;
  for (const b of FORMS) {
    const st = s.byClass[b.id];
    if (!st || st.n < 2) continue;
    const acc = st.ok / st.n;
    if (acc < score) {
      score = acc;
      weak = b;
    }
  }
  return weak;
}

export function rarestCatch(s: Save, _m: Manifest) {
  let best: { name: string; tier: Tier } | null = null;
  for (const [id, c] of Object.entries(s.caught)) {
    const name = formById(id)?.name || id;
    if (!best || TIER_RANK[c.tier] > TIER_RANK[best.tier]) best = { name, tier: c.tier };
  }
  return best;
}

export function coverage(s: Save, m: Manifest) {
  const regions = ["far-northern", "northern", "central", "southern"];
  const raw: Record<string, number> = {};
  for (const r of regions) raw[r] = 0;
  for (const v of s.votes) {
    if (v.choice === "unsure" || v.mode === "practice") continue;
    raw[v.region] = (raw[v.region] || 0) + 1;
  }
  const counts = Object.values(raw).filter((n) => n > 0);
  const median = counts.length ? counts.slice().sort((a, b) => a - b)[Math.floor(counts.length / 2)] : 0;
  const weighted: Record<string, number> = {};
  const perSite: Record<string, number> = {};
  for (const site of m.sites) perSite[site.id] = labelsAt(s, site.id);
  for (const r of regions) {
    let sum = 0;
    for (const site of m.sites.filter((x) => x.region === r && x.playable)) {
      const n = perSite[site.id] || 0;
      const w = n === 0 || median === 0 ? n : n * Math.min(1, median / n);
      sum += w;
    }
    weighted[r] = Math.round(sum * 10) / 10;
  }
  return { raw, weighted, median, perSite };
}

export function exportPack(s: Save, m: Manifest) {
  const cov = coverage(s, m);
  const taxa = taxonMap(m);
  const sites = Object.fromEntries(m.sites.map((site) => [site.id, site]));
  const groups = new Map<string, { point: Point; votes: Vote[] }>();
  for (const p of m.points.filter((x) => !x.gold)) groups.set(p.id, { point: p, votes: [] });
  for (const v of s.votes) {
    if (groups.has(v.pointId)) groups.get(v.pointId)!.votes.push(v);
  }
  const consensus = [...groups.values()].map(({ point, votes }) => {
    const tally = new Map<string, number>();
    let unsure = 0;
    for (const v of votes) {
      if (v.choice === "unsure") unsure += 1;
      else tally.set(v.choice, (tally.get(v.choice) || 0) + 1);
    }
    // Demo votes: two simulated votes for demoClass, labelled in the export.
    if (point.demoClass) tally.set(point.demoClass, (tally.get(point.demoClass) || 0) + 2);
    let top = "";
    let topN = 0;
    let sum = 0;
    for (const [k, n] of tally) {
      sum += n;
      if (n > topN) {
        top = k;
        topN = n;
      }
    }
    const confidence = sum ? Math.round((topN / sum) * 100) / 100 : 0;
    return {
      pointId: point.id,
      image: point.image,
      x: point.x,
      y: point.y,
      siteId: point.siteId,
      site: sites[point.siteId] ? siteLabel(sites[point.siteId]) : point.siteId,
      region: sites[point.siteId]?.region,
      label: top,
      labelName: taxa[top]?.name || broadMap(m)[top]?.name || top,
      confidence,
      playerVotes: votes.length,
      demoVotes: 2,
      notSure: unsure,
      status: confidence >= 0.6 && topN >= 3 ? "consensus" : "open",
    };
  });
  return {
    generatedAt: new Date().toISOString(),
    demoNotice: "Demo votes are simulated. Player votes on this device are real answers. This MVP does not merge players on a server.",
    provenance: m.provenance,
    bias: {
      note: "Sites with more labels than the median are down-weighted to min(1, median/count) in weighted region totals. The southern band has one manually annotated survey in this starter set.",
      labelsPerRegion: cov.raw,
      weightedLabelsPerRegion: cov.weighted,
      labelsPerSite: cov.perSite,
    },
    consensus,
  };
}

export function mentorReply(text: string, m: Manifest, weakId: string) {
  const b = broadMap(m);
  const hit = m.broads.find((x) => text.toLowerCase().includes(x.name.toLowerCase().split(" ")[0]));
  const chosen = hit || b[weakId] || m.broads[0];
  return `${chosen.name}: ${chosen.tip} ${chosen.more}`;
}

export function slotList(now = Date.now()) {
  const slots = [];
  const start = now - (now % (15 * 60 * 1000));
  for (let i = 0; i < 4; i++) {
    const t = start + i * 15 * 60 * 1000;
    const label = new Intl.DateTimeFormat("en-AU", {
      timeZone: "Australia/Melbourne",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(t));
    slots.push({ opensAt: t, label: i === 0 ? `${label} (open now)` : label });
  }
  return slots;
}
