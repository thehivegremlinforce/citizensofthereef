export type Community = {
  siteId: string;
  members: number;
  about: string;
  leader: { name: string; initials: string; role: string };
  events: { title: string; inDays: number; place: string }[];
  posts: { emoji: string; text: string; ago: string; likes: number }[];
  top: { name: string; labels: number }[];
  threat: string;
  links: string[];
};

export type CommunityFile = {
  label: string;
  note: string;
  communities: Community[];
};

export function formatInDays(days: number) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

export async function loadCommunities(): Promise<Record<string, Community>> {
  const file = (await fetch("/data/communities.json").then((r) => r.json())) as CommunityFile;
  const out: Record<string, Community> = {};
  for (const c of file.communities) out[c.siteId] = c;
  return out;
}
