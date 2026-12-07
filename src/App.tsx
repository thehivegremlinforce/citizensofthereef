import { useEffect, useRef, useState } from "react";
import {
  applyAnswer,
  browserStore,
  buildRound,
  finishRound,
  locationWords,
  markBadgesSeen,
  rankOf,
  reefsByNeed,
  siteLabel,
  type AnswerOut,
  type Capture,
  type Manifest,
  type Mode,
  type Question,
  type Save,
} from "./logic";
import { loadCommunities, type Community as CommunityInfo } from "./communities";
import { FormIcon } from "./icons";
import { deletePhoto, listPhotos, savePhoto, type MyPhoto } from "./photos";
import { UploadLabel, UploadPick, type Draft } from "./upload";
import { About, Board, ChatRoom, Community, Dex, Impact, MapScreen, PointsHelp, Profile, ReefCommunityPage, Shape, Store } from "./screens";

type View = "splash" | "play" | "map" | "dex" | "community" | "profile" | "store" | "board" | "impact" | "points" | "about" | "chat" | "upload" | "upload-label" | "reef";
const TABS: View[] = ["map", "play", "dex", "community", "profile"];

function readView(): View {
  const h = location.hash.replace("#", "").split("/")[0];
  const all: View[] = ["splash", "play", "map", "dex", "community", "profile", "store", "board", "impact", "points", "about", "chat", "upload", "upload-label", "reef"];
  if (all.includes(h as View)) return h as View;
  if (!localStorage.getItem("cor-splash-seen")) return "splash";
  return "map";
}

export function App() {
  const [data, setData] = useState<Manifest | null>(null);
  const [save, setSave] = useState<Save>(() => browserStore.load());
  const [view, setView] = useState<View>(readView);
  const [chatId, setChatId] = useState("");
  const [mode, setMode] = useState<Mode>("play");
  const [siteId, setSiteId] = useState<string | undefined>();
  const [round, setRound] = useState<Question[] | null>(null);
  const [qi, setQi] = useState(0);
  const [feedback, setFeedback] = useState<AnswerOut | null>(null);
  const [capture, setCapture] = useState<Capture | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [summary, setSummary] = useState<{ notes: string[]; correct: number; gold: number; labels: number } | null>(null);
  const [toasts, setToasts] = useState<string[]>([]);
  const [reefPick, setReefPick] = useState(() => localStorage.getItem("cor-reef-pick") || "need");
  const [reefSheet, setReefSheet] = useState(false);
  const [mine, setMine] = useState<MyPhoto[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [communities, setCommunities] = useState<Record<string, CommunityInfo>>({});
  const [reefId, setReefId] = useState(() => {
    const [head, extra] = location.hash.replace("#", "").split("/");
    return head === "reef" ? extra || "" : "";
  });
  const [full, setFull] = useState(false);
  const [zoom, setZoom] = useState(3.4);
  const shown = useRef(Date.now());
  const stats = useRef({ correct: 0, gold: 0, labels: 0 });
  const saveRef = useRef(save);
  saveRef.current = save;

  useEffect(() => {
    fetch("/data/manifest.json").then((r) => r.json()).then(setData).catch(() => undefined);
    loadCommunities().then(setCommunities).catch(() => undefined);
    const onHash = () => {
      const [head, extra] = location.hash.replace("#", "").split("/");
      setView(readView());
      if (head === "reef") setReefId(extra || "");
      if (head === "chat" && extra) setChatId(extra);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    if (!toasts.length) return;
    const t = window.setTimeout(() => setToasts([]), save.settings.reduced ? 5000 : 2600);
    return () => window.clearTimeout(t);
  }, [toasts, save.settings.reduced]);
  useEffect(() => browserStore.save(save), [save]);
  useEffect(() => localStorage.setItem("cor-reef-pick", reefPick), [reefPick]);
  useEffect(() => {
    listPhotos().then(setMine).catch(() => setMine([]));
  }, [view]);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("large", save.settings.large);
    root.classList.toggle("contrast", save.settings.contrast);
    root.classList.toggle("reduce", save.settings.reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [save.settings]);

  function go(next: string, extra?: string) {
    location.hash = next === "reef" && extra ? `reef/${extra}` : next;
    setView(next as View);
    if (extra && next === "reef") setReefId(extra);
    else if (extra) setChatId(extra);
  }

  function toggleJoin(id: string) {
    const joined = save.joined || [];
    const has = joined.includes(id);
    const next = has ? joined.filter((x) => x !== id) : [...joined, id];
    setSave({ ...save, joined: next });
    if (!has && joined.length === 0) setToasts(["Reef Local"]);
  }

  function start(nextMode: Mode, nextSite?: string) {
    if (!data) return;
    stats.current = { correct: 0, gold: 0, labels: 0 };
    setMode(nextMode);
    setSiteId(nextSite);
    setRound(buildRound(data, saveRef.current, { mode: nextMode, siteId: nextSite }));
    setQi(0);
    setFeedback(null);
    setCapture(null);
    setCelebrate(false);
    setSummary(null);
    setFull(false);
    shown.current = Date.now();
    go("play");
  }

  function siteForPick(pick: string) {
    if (!data) return undefined;
    if (pick === "surprise") return undefined;
    if (pick === "need") return reefsByNeed(data, saveRef.current)[0]?.site.id;
    return pick;
  }

  useEffect(() => {
    if (!data || round) return;
    const site = siteForPick(reefPick);
    stats.current = { correct: 0, gold: 0, labels: 0 };
    setMode(site ? "site" : "play");
    setSiteId(site);
    setRound(buildRound(data, saveRef.current, { mode: site ? "site" : "play", siteId: site }));
    setQi(0);
    shown.current = Date.now();
  }, [data, round]);

  function choose(id: string) {
    if (!data || !round || feedback) return;
    const q = round[qi];
    const out = applyAnswer(saveRef.current, data, q, id, Date.now() - shown.current, mode);
    setSave(out.save);
    setFeedback(out);
    stats.current.labels += 1;
    if (out.gold) stats.current.gold += 1;
    if (out.correct) stats.current.correct += 1;
    if (out.firstMatch) setCelebrate(true);
    else if (out.capture) setCapture(out.capture);
    const notes = out.newBadges.filter((b) => b.id !== "first-match").map((b) => `${b.tierLabel}: ${b.name}`);
    if (notes.length) setToasts(notes);
    if (out.newBadges.length) setSave(markBadgesSeen(out.save, out.newBadges.map((b) => b.id)));
  }

  function advance() {
    if (!data || !round) return;
    setFeedback(null);
    setCapture(null);
    setCelebrate(false);
    if (qi + 1 >= round.length) {
      const done = finishRound(saveRef.current, mode, data, stats.current);
      setSave(done.save);
      if (done.newBadges.length) {
        setToasts(done.newBadges.map((b) => `${b.tierLabel}: ${b.name}`));
        setSave(markBadgesSeen(done.save, done.newBadges.map((b) => b.id)));
      }
      setSummary({ notes: done.notes, ...stats.current });
      return;
    }
    setQi(qi + 1);
    setFull(false);
    shown.current = Date.now();
  }

  useEffect(() => {
    if (!feedback || celebrate || capture) return;
    if (feedback.correct === false) return;
    const idk = feedback.lines.some((l) => l.label === "I don't know");
    if (save.settings.reduced && !idk) return;
    const t = window.setTimeout(advance, 700);
    return () => window.clearTimeout(t);
    // advance closes over the latest question index on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedback, celebrate, capture]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (view !== "play" || !round || summary) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 4) choose(round[qi].options[n - 1]?.id);
      if (e.key === "5") choose("unsure");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const q = round?.[qi];
  const site = data && q ? data.sites.find((s) => s.id === q.point.siteId) : undefined;
  const rank = rankOf(save.earned);

  return (
    <div className="stage">
      <aside className="pitch">
        <img className="logo-h" src="/brand/logo-horizontal.png" alt="Citizens of the Reef" />
        <p>Make every citizen a conservationist.</p>
        <p>People-powered reef conservation. Label a real survey photo and add to the science.</p>
      </aside>
      <div className="device">
        <div className="screen">
          <a className="skip" href="#main">Skip to content</a>
          <div className="content" id="main">
            {view !== "play" && view !== "splash" && !TABS.includes(view) && (
              <p className="back-row"><button type="button" className="ghost" onClick={() => go(view === "chat" ? "community" : view === "upload-label" ? "upload" : view === "reef" ? "map" : "profile")}>Back</button></p>
            )}
            {view === "splash" && (
              <section className="splash" aria-label="Welcome">
                <img className="logo-s" src="/brand/logo-stacked.png" alt="Citizens of the Reef" />
                <h1>Make every citizen a conservationist</h1>
                <p>Accessible. Impact. Future. Global. Community.</p>
                <p>Label real Great Barrier Reef photos. Your accurate labels help the science.</p>
                <button type="button" className="primary" onClick={() => { localStorage.setItem("cor-splash-seen", "1"); go("map"); }}>See the reef</button>
                <p className="credit-line">Survey photos inside the game are from the Seaview Survey, CC BY 3.0.</p>
              </section>
            )}
            {!data && view !== "splash" && <p className="page">{view === "map" ? "Loading the reef map…" : "Loading a reef photo…"}</p>}
            {data && view === "play" && (
              <div className="play">
                <div className="brandbar">
                  <img className="logo-h" src="/brand/logo-horizontal.png" alt="Citizens of the Reef" />
                  <button type="button" className="add-photo" aria-label="Add your photo" onClick={() => go("upload")}>+</button>
                </div>
                <div className="reef-row">
                  <button type="button" className="ghost reef-chip" onClick={() => setReefSheet(true)}>
                    Labelling at: {reefPick === "surprise" ? "Surprise me" : reefPick === "need" ? (reefsByNeed(data, save)[0]?.site.name || "Reef that needs help most") : (data.sites.find((s) => s.id === reefPick)?.name || "Choose a reef")}
                  </button>
                  <button type="button" className="ghost change-reef" onClick={() => go("map")}>Change reef</button>
                </div>
                <div className="topbar">
                  <span>Combo <strong>{save.combo}</strong></span>
                  <span><strong>{save.earned}</strong> pts</span>
                  <span>{rank.name}</span>
                </div>
                {!summary && round && q && (
                  <>
                    <div className="dots" aria-hidden="true">
                      {round.map((_, n) => <i key={n} className={n < qi ? "done" : n === qi ? "on" : ""} />)}
                    </div>
                    {save.tutorialLeft > 0 && mode === "play" && (
                      <p className="credit">{["What's in the highlighted area?", "A miss still teaches you.", "I don't know is allowed. No penalty."][3 - save.tutorialLeft] || "What's in the highlighted area?"}
                        <button type="button" className="ghost" onClick={() => setSave({ ...save, tutorialLeft: 0 })}>Skip tips</button>
                      </p>
                    )}
                    <Viewer src={q.point.image} x={q.point.x} y={q.point.y} full={full} zoom={zoom} alt={`Reef photo, ${site ? siteLabel(site) : "Great Barrier Reef"}. Seaview Survey, CC BY 3.0.`} words={locationWords(q.point.x, q.point.y)} pointId={q.point.id} />
                    <div className="tools">
                      <button type="button" onClick={() => setFull((v) => !v)}>{full ? "Back to the point" : "Full photo"}</button>
                      <button type="button" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(6, z + 0.4))}>+</button>
                      <button type="button" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(1.4, z - 0.4))}>−</button>
                    </div>
                    <p className="ask">What's in the highlighted area?</p>
                    <p className="credit">{q.demo ? "Demo repeat of a real expert point. " : ""}{site ? siteLabel(site) : ""}{site ? ` · ${site.date}` : ""} · Seaview, CC BY 3.0</p>
                    {feedback && (
                      <div className="tip" role="status">
                        <p>{feedback.lines.some((l) => l.label === "I don't know") ? "I don't know. No penalty." : feedback.correct ? "Correct." : feedback.correct === false ? `It was ${feedback.actualName}.` : feedback.consensus ? "Your label matches the demo consensus." : "Logged. No expert label yet."}</p>
                        <p>{feedback.tip}</p>
                        <div className="lines">{feedback.lines.map((l) => <span key={l.label}>{l.label} {l.value}</span>)}</div>
                        {(feedback.correct === false || save.settings.reduced) && <button type="button" className="primary" onClick={advance}>Next</button>}
                      </div>
                    )}
                    <div className="answers" role="group" aria-label="Choose a class">
                      {q.options.map((opt, idx) => (
                        <button key={opt.id} type="button" className="answer" disabled={!!feedback} onClick={() => choose(opt.id)} aria-label={`Answer ${idx + 1}, ${opt.name}`}>
                          <FormIcon id={opt.id} />
                          <span>{opt.name}</span>
                          <kbd>{idx + 1}</kbd>
                        </button>
                      ))}
                    </div>
                    <button type="button" className="wide idk" disabled={!!feedback} onClick={() => choose("unsure")} aria-label="I don't know. No penalty. Shortcut 5">
                      <span aria-hidden="true">?</span> I don't know <kbd>5</kbd>
                    </button>
                  </>
                )}
                {summary && (
                  <div className="page">
                    <h1>Round done</h1>
                    <p>{summary.correct} correct of {summary.gold} gold labels. {save.earned} points earned in total.</p>
                    <p>Your labels are on the map. See the area you helped light up.</p>
                    {summary.notes.map((n) => <p key={n}>{n}</p>)}
                    <button type="button" className="primary" onClick={() => go("map")}>Back to map</button>
                    <button type="button" className="ghost" onClick={() => start(mode === "cert" || mode === "practice" || mode === "daily" ? "play" : mode, siteId)}>One more round?</button>
                  </div>
                )}
                {!round && <p className="page">No photos in this round.</p>}
              </div>
            )}
            {data && view === "map" && (
              <MapScreen
                data={data}
                save={save}
                mine={mine.flatMap((p) => {
                  const site = data.sites.find((s) => s.id === p.reefId);
                  return site ? [{ id: p.id, lat: site.lat, lng: site.lng }] : [];
                })}
                onSite={(id) => { setReefPick(id); start("site", id); }}
                onCommunity={(id) => go("reef", id)}
                onToggleJoin={toggleJoin}
                communities={communities}
              />
            )}
            {data && view === "dex" && <Dex data={data} save={save} />}
            {data && view === "community" && <Community data={data} save={save} setSave={setSave} go={go} />}
            {data && view === "profile" && (
              <Profile
                data={data}
                save={save}
                setSave={setSave}
                onMode={(m) => start(m)}
                go={go}
                photos={mine}
                onDelete={async (id) => {
                  await deletePhoto(id);
                  setMine(await listPhotos());
                }}
              />
            )}
            {data && view === "upload" && (
              <UploadPick data={data} onReady={(next) => { setDraft(next); go("upload-label"); }} />
            )}
            {data && view === "upload-label" && draft && (
              <UploadLabel
                draft={draft}
                onChange={setDraft}
                onSave={async (form) => {
                  const site = data.sites.find((s) => s.id === draft.reefId);
                  await savePhoto({
                    id: draft.id,
                    jpeg: draft.jpeg,
                    reefId: draft.reefId,
                    reefName: site?.name || "Other / I'm not sure",
                    note: draft.note,
                    form,
                    x: draft.x,
                    y: draft.y,
                    createdAt: Date.now(),
                    exifDate: draft.exif.date,
                    exifLat: draft.exif.lat,
                    exifLng: draft.exif.lng,
                    status: "Awaiting expert check (demo)",
                  });
                  const first = (save.uploadCount || 0) < 1;
                  setSave({
                    ...save,
                    uploadCount: (save.uploadCount || 0) + 1,
                    earned: save.earned + 25,
                    ledger: [...save.ledger, { at: Date.now(), amount: 25, reason: "contributor" }],
                  });
                  setMine(await listPhotos());
                  if (first) setToasts(["First Upload: Contributor"]);
                  setDraft(null);
                  go("profile");
                }}
              />
            )}
            {data && view === "store" && <Store save={save} setSave={setSave} />}
            {data && view === "board" && <Board save={save} data={data} />}
            {data && view === "impact" && <Impact save={save} data={data} />}
            {data && view === "points" && <PointsHelp />}
            {data && view === "about" && <About data={data} />}
            {data && view === "chat" && <ChatRoom data={data} save={save} setSave={setSave} id={chatId} />}
            {data && view === "reef" && (
              <ReefCommunityPage
                site={data.sites.find((s) => s.id === reefId)}
                community={communities[reefId]}
                joined={(save.joined || []).includes(reefId)}
                onToggle={() => toggleJoin(reefId)}
              />
            )}
          </div>
          <nav className="tabs" aria-label="Sections">
            {TABS.map((id) => (
              <button key={id} type="button" aria-current={view === id ? "page" : undefined} onClick={() => go(id)}>
                <TabIcon name={id} />
                {id === "dex" ? "Reefdex" : id[0].toUpperCase() + id.slice(1)}
              </button>
            ))}
          </nav>
          {toasts.length > 0 && (
            <div className="toast" role="status">
              {toasts.map((t) => <p key={t}>{t}</p>)}
              <button type="button" className="ghost" onClick={() => setToasts([])}>Close</button>
            </div>
          )}
          {reefSheet && data && (
            <div className="sheet" role="dialog" aria-labelledby="reef-pick-title">
              <div className="grab" />
              <h2 id="reef-pick-title">Choose a reef</h2>
              <button type="button" className="row" onClick={() => { setReefPick("need"); setReefSheet(false); const id = reefsByNeed(data, save)[0]?.site.id; start("site", id); }}>
                <span>Reef that needs help most</span>
                <span>{reefsByNeed(data, save)[0]?.site.name}</span>
              </button>
              <button type="button" className="row" onClick={() => { setReefPick("surprise"); setReefSheet(false); start("play"); }}>
                <span>Surprise me</span>
                <span>Any reef</span>
              </button>
              {reefsByNeed(data, save).map(({ site: s, left, mult }) => (
                <div key={s.id} className="row chooser-row">
                  <button type="button" className="ghost" onClick={() => { setReefPick(s.id); setReefSheet(false); start("site", s.id); }}>
                    <span>{s.name}<br /><span className="muted">{left === 0 ? "Started" : `${left} more labels`}</span></span>
                    <span>{mult > 1 ? `x${mult}` : "x1"}</span>
                  </button>
                  <button type="button" className="ghost" onClick={() => { setReefSheet(false); go("reef", s.id); }}>Community</button>
                </div>
              ))}
              <button type="button" className="ghost" onClick={() => setReefSheet(false)}>Close</button>
            </div>
          )}
          {celebrate && (
            <div className="sheet" role="dialog" aria-labelledby="first-match">
              <div className="grab" />
              <Shape kind="star" />
              <h2 id="first-match">First Match</h2>
              <p>You matched an expert label.</p>
              <button type="button" className="primary" onClick={() => { setCelebrate(false); if (feedback?.capture) setCapture(feedback.capture); else advance(); }}>Keep going</button>
            </div>
          )}
          {capture && !celebrate && (
            <div className="sheet" role="dialog" aria-labelledby="catch-title">
              <div className="grab" />
              <p>{capture.tier} catch</p>
              <div className="capture-card">
                <img src={capture.image} alt="" style={{ objectFit: "none", objectPosition: `${capture.x * 100}% ${capture.y * 100}%` }} />
                <div>
                  <h2 id="catch-title">{capture.name}</h2>
                  <p>{capture.tier} · {capture.site}</p>
                  <p className="muted">{capture.date} · {capture.region}</p>
                </div>
              </div>
              <p>{capture.more}</p>
              <p className="muted">{capture.count.toLocaleString("en-AU")} of 186,420 expert points ({(capture.share * 100).toFixed(2)}%). Surveys were swum at about 10 m, plus or minus 2 m. That is the method, not a depth for this photo.</p>
              <button type="button" className="primary" onClick={advance}>Add to Reefdex</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Viewer({
  src, x, y, full, zoom, alt, words, pointId,
}: { src: string; x: number; y: number; full: boolean; zoom: number; alt: string; words: string; pointId: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState({ w: 1, h: 1, dw: 1, dh: 1, left: 0, top: 0 });
  const place = () => {
    const el = box.current;
    const img = el?.querySelector("img");
    if (!el || !img || !img.naturalWidth) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (w < 2 || h < 2) return;
    const natW = img.naturalWidth;
    const natH = img.naturalHeight;
    const contain = Math.min(w / natW, h / natH);
    const cover = Math.max(w / natW, h / natH);
    const scale = full ? contain : Math.max(cover, (w * zoom) / natW);
    const dw = natW * scale;
    const dh = natH * scale;
    let left = w / 2 - x * dw;
    let top = h / 2 - y * dh;
    if (!full) {
      left = Math.min(0, Math.max(w - dw, left));
      top = Math.min(0, Math.max(h - dh, top));
    }
    setFrame({ w, h, dw, dh, left, top });
  };
  useEffect(() => {
    place();
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  }, [src, x, y, full, zoom]);
  return (
    <div className="viewer" ref={box} data-point={pointId}>
      <img src={src} alt={alt} style={{ width: frame.dw, height: frame.dh, left: frame.left, top: frame.top }} onLoad={place} />
      {!full && frame.dw > 2 && frame.w > 2 && (
        <RegionOverlay
          w={frame.w}
          h={frame.h}
          cx={frame.left + x * frame.dw}
          cy={frame.top + y * frame.dh}
          rx={Math.max(28, frame.dw * 0.075)}
          ry={Math.max(24, frame.dw * 0.065)}
        />
      )}
      <p className="sr">{words}</p>
    </div>
  );
}

function RegionOverlay({ w, h, cx, cy, rx, ry }: { w: number; h: number; cx: number; cy: number; rx: number; ry: number }) {
  const d = `M ${cx} ${cy - ry}
    C ${cx + rx * 0.55} ${cy - ry * 1.05}, ${cx + rx} ${cy - ry * 0.35}, ${cx + rx * 0.92} ${cy + ry * 0.05}
    C ${cx + rx * 1.02} ${cy + ry * 0.55}, ${cx + rx * 0.35} ${cy + ry * 1.02}, ${cx - rx * 0.05} ${cy + ry * 0.9}
    C ${cx - rx * 0.55} ${cy + ry * 1.05}, ${cx - rx * 1.02} ${cy + ry * 0.25}, ${cx - rx * 0.9} ${cy - ry * 0.08}
    C ${cx - rx} ${cy - ry * 0.6}, ${cx - rx * 0.4} ${cy - ry * 1.05}, ${cx} ${cy - ry} Z`;
  return (
    <svg className="region-overlay" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <defs>
        <mask id="region-hole">
          <rect width={w} height={h} fill="#fff" />
          <path d={d} fill="#000" />
        </mask>
      </defs>
      <rect width={w} height={h} fill="rgba(2,37,59,0.5)" mask="url(#region-hole)" />
      <path d={d} fill="none" stroke="#ffffff" strokeWidth="6" />
      <path d={d} fill="none" stroke="#43b8df" strokeWidth="3" />
    </svg>
  );
}

function TabIcon({ name }: { name: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (name === "map") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path {...common} d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z" />
        <circle {...common} cx="12" cy="10" r="2.2" />
      </svg>
    );
  }
  if (name === "dex") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect {...common} x="3" y="3" width="7.5" height="7.5" rx="1.5" />
        <rect {...common} x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
        <rect {...common} x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
        <rect {...common} x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
      </svg>
    );
  }
  if (name === "community") return <svg viewBox="0 0 24 24" aria-hidden="true"><circle {...common} cx="9" cy="9" r="3" /><path {...common} d="M4 19c1-3 2.6-4.5 5-4.5S13 16 14 19" /></svg>;
  if (name === "profile") return <svg viewBox="0 0 24 24" aria-hidden="true"><circle {...common} cx="12" cy="9" r="3" /><path {...common} d="M5 19c1.2-3 3.4-4.5 7-4.5S17.8 16 19 19" /></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle {...common} cx="12" cy="12" r="7" /><path {...common} d="M12 5v14M5 12h14" /></svg>;
}
