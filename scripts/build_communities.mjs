// Deterministic demo communities for every survey site in the manifest.
// Run: node scripts/build_communities.mjs
import { readFileSync, writeFileSync } from "fs";

const manifest = JSON.parse(readFileSync("public/data/manifest.json", "utf8"));
const names = ["Alex Nguyen", "Sam Taylor", "Jordan Blake", "Riley Chen", "Casey Walsh", "Morgan Reid", "Avery Singh", "Quinn Brooks", "Parker Hughes", "Drew Ellis", "Skyler Moore", "Robin Clarke"];
const posts = [
  ["🪸", "Demo post. Someone is labelling a survey photo from this reef."],
  ["🌊", "Demo post. Sample question: which growth form is in the highlighted area?"],
  ["🤿", "Demo post. A census dive day is on the sample calendar."],
  ["🧹", "Demo post. The beach clean-up on this card is not a real booking."],
];
const threats = [
  "Sample note only: heat stress watch (demo).",
  "Sample note only: crown-of-thorns watch (demo).",
  "Sample note only: runoff after rain (demo).",
];
const events = [
  ["Census dive day", 6],
  ["Beach clean-up", 13],
  ["Virtual ID night", 18],
];

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

function initials(name) {
  return name.split(" ").map((p) => p[0]).join("");
}

const communities = manifest.sites.map((s) => {
  const h = hash(s.id + s.name);
  const leader = names[h % names.length];
  const used = new Set([leader]);
  const top = [];
  for (let i = 0; i < 4; i++) {
    let n = names[(h + 3 + i * 2) % names.length];
    if (used.has(n)) n = names[(h + 7 + i) % names.length];
    used.add(n);
    top.push({ name: n, labels: 8 + ((h >> (i * 3)) % 28) });
  }
  top.sort((a, b) => b.labels - a.labels);
  return {
    siteId: s.id,
    members: 16 + (h % 150),
    about: `Demo data. A sample local group for people labelling photos from ${s.name}. These members, posts and events are not real.`,
    leader: { name: leader, initials: initials(leader), role: "Local group leader (demo)" },
    events: events.map(([title, days], i) => ({
      title,
      inDays: days + ((h + i) % 4),
      place: i === 2 ? "Online (sample)" : `${s.name} (sample)`,
    })),
    posts: posts.map(([emoji, text], i) => ({
      emoji,
      text,
      ago: ["3 hours ago", "yesterday", "2 days ago", "5 days ago"][i],
      likes: 3 + ((h >> i) % 36),
    })),
    top,
    threat: threats[h % threats.length],
    links: ["Reef health report (sample)", "Local rules (sample)"],
  };
});

const out = {
  label: "Demo data",
  note: "Sample communities for every survey site. Not real groups, people, events or threats.",
  communities,
};
writeFileSync("public/data/communities.json", JSON.stringify(out));
console.log(`Wrote ${communities.length} demo communities`);
