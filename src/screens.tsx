import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { formatInDays, type Community } from "./communities";
import { FormIcon } from "./icons";
import {
  DEMO_PLEDGE,
  DEMOS,
  GROUP_GOAL,
  MENTORS,
  PERSONAL_GOAL,
  REGION_LABEL,
  SITE_TARGET,
  FORMS,
  balance,
  coverage,
  exportPack,
  featuredSite,
  labelsAt,
  reefsByNeed,
  mastery,
  mentorReply,
  rarestCatch,
  rankOf,
  siteLabel,
  siteMultiplier,
  slotList,
  topConfusion,
  tracks,
  trust,
  weakestBroad,
  type Booking,
  type Manifest,
  type Save,
  type Site,
} from "./logic";

export function Shape({ kind, locked }: { kind: string; locked?: boolean }) {
  return <span className={`shape ${kind}${locked ? " locked" : ""}`} aria-hidden="true" />;
}

export function MapScreen({
  data,
  save,
  onSite,
  onCommunity,
  onToggleJoin,
  communities,
  mine = [],
}: {
  data: Manifest;
  save: Save;
  onSite: (id: string) => void;
  onCommunity: (id: string) => void;
  onToggleJoin: (id: string) => void;
  communities: Record<string, Community>;
  mine?: { id: string; lat: number; lng: number }[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pin, setPin] = useState<Site | null>(null);
  const feat = featuredSite(data);
  const caughtRare = new Set(
    Object.values(save.caught)
      .filter((c) => c.tier !== "common")
      .map((c) => data.points.find((p) => p.id === c.pointId)?.siteId)
      .filter(Boolean),
  );

  const onSiteRef = useRef(onSite);
  onSiteRef.current = onSite;
  const caughtKey = [...caughtRare].join(",");

  useEffect(() => {
    if (!ref.current) return;
    const geo = {
      type: "FeatureCollection",
      features: data.sites.map((s) => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: [s.lng, s.lat] },
        properties: {
          id: s.id,
          name: s.name,
          labels: labelsAt(save, s.id),
          playable: s.playable ? 1 : 0,
          rare: caughtRare.has(s.id) ? 1 : 0,
          joined: (save.joined || []).includes(s.id) ? 1 : 0,
        },
      })),
    };
    const map = new maplibregl.Map({
      container: ref.current,
      style: save.mapTheme === "shallow"
        ? "https://tiles.openfreemap.org/styles/liberty"
        : "https://tiles.openfreemap.org/styles/dark",
      center: [148.5, -18.2],
      zoom: 4.4,
      attributionControl: true,
    });
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
      map.on("load", () => {
        const bounds = new maplibregl.LngLatBounds();
        for (const s of data.sites) bounds.extend([s.lng, s.lat]);
        map.fitBounds(bounds, { padding: 28, maxZoom: 5.2, duration: 0 });
      map.addSource("sites", { type: "geojson", data: geo });
      map.addLayer({
        id: "heat",
        type: "heatmap",
        source: "sites",
        filter: [">", ["get", "labels"], 0],
        paint: {
          "heatmap-weight": ["interpolate", ["linear"], ["get", "labels"], 0, 0, 1, 0.55, 3, 0.8, 6, 1],
          "heatmap-intensity": 1.6,
          "heatmap-radius": 48,
          "heatmap-opacity": 0.92,
          "heatmap-color": [
            "interpolate",
            ["linear"],
            ["heatmap-density"],
            0, "rgba(46,204,113,0)",
            0.15, "#2ECC71",
            0.4, "#F1C40F",
            0.7, "#E67E22",
            1, "#E74C3C",
          ],
        },
      });
      map.addLayer({
        id: "fog",
        type: "circle",
        source: "sites",
        filter: ["all", ["==", ["get", "labels"], 0], ["==", ["get", "playable"], 0]],
        paint: {
          "circle-radius": ["case", ["==", ["get", "playable"], 1], 6, 3],
          "circle-color": "#8e8e93",
          "circle-opacity": ["case", ["==", ["get", "playable"], 1], 0.9, 0.35],
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
        },
      });
      map.addLayer({
        id: "rarepin",
        type: "circle",
        source: "sites",
        filter: ["==", ["get", "rare"], 1],
        paint: {
          "circle-radius": 7,
          "circle-color": "#fde725",
          "circle-stroke-width": 2,
          "circle-stroke-color": "#000000",
        },
      });
      map.addSource("mine", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: mine.map((p) => ({
            type: "Feature",
            geometry: { type: "Point", coordinates: [p.lng, p.lat] },
            properties: { id: p.id },
          })),
        },
      });
      map.addLayer({
        id: "mine",
        type: "circle",
        source: "mine",
        paint: {
          "circle-radius": 8,
          "circle-color": "#43b8df",
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
        },
      });
      map.addLayer({
        id: "pins",
        type: "circle",
        source: "sites",
        paint: {
          "circle-radius": 7,
          "circle-color": "rgba(0,0,0,0)",
          "circle-opacity": 0,
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
        },
      });
      map.addLayer({
        id: "joined",
        type: "circle",
        source: "sites",
        filter: ["==", ["get", "joined"], 1],
        paint: {
          "circle-radius": 14,
          "circle-color": "rgba(67,184,223,0.2)",
          "circle-stroke-width": 2,
          "circle-stroke-color": "#43b8df",
        },
      });
      map.addLayer({
        id: "help",
        type: "circle",
        source: "sites",
        filter: ["==", ["get", "playable"], 1],
        paint: {
          "circle-radius": 8,
          "circle-color": "#ffffff",
          "circle-stroke-width": 3,
          "circle-stroke-color": "#103553",
        },
      });
      const openPin = (ev: maplibregl.MapMouseEvent & { features?: maplibregl.MapGeoJSONFeature[] }) => {
        const id = ev.features?.[0]?.properties?.id;
        const site = data.sites.find((s) => s.id === id);
        if (site) setPin(site);
      };
      map.on("click", "pins", openPin);
      map.on("click", "fog", openPin);
      map.on("click", "rarepin", openPin);
      map.on("click", "help", openPin);
      map.on("click", "joined", openPin);
      for (const layer of ["pins", "fog", "rarepin", "help", "joined"]) {
        map.on("mouseenter", layer, () => { map.getCanvas().style.cursor = "pointer"; });
        map.on("mouseleave", layer, () => { map.getCanvas().style.cursor = ""; });
      }
    });
    return () => map.remove();
    // Recreate when labels, theme or rare pins change. onSite is read from a ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, save.votes.length, save.mapTheme, caughtKey, mine.map((p) => p.id).join(","), (save.joined || []).join(",")]);

  const ranked = reefsByNeed(data, save);

  const pinNeed = pin ? ranked.find((r) => r.site.id === pin.id) : undefined;
  const pinLabels = pin ? labelsAt(save, pin.id) : 0;
  const pinLeft = Math.max(0, SITE_TARGET - pinLabels);
  return (
    <div className="page map-page">
      <div className="map-scroll">
      <h1>Map</h1>
      <p className="map-prompt">Tap a reef to start labelling</p>
      <p className="legend muted">
        <span className="heat-scale"><span>Fewer labels</span><span className="heat-bar" /><span>More labels</span></span>
        <i className="fog" /> Grey ring: not labelled yet. White pin: a reef you can label. <i className="joined-key" /> Blue ring: a community you joined. <i className="rare" /> Diamond: your rare catch. Blue dot with a white ring: a photo you added.
      </p>
      <div className="mapbox" ref={ref} role="region" aria-label="Map of Great Barrier Reef survey sites" />
      <h2>Reefs needing help</h2>
      <p className="muted">
        {feat.name} is the starter focus. Hard coral on that transect was {(feat.hardCoral * 100).toFixed(1)}% on {feat.date}. {feat.conditionSource}
      </p>
      <ul className="help-list">
        {ranked.slice(0, 8).map(({ site: s, left, mult }) => (
          <li key={s.id} className="help-row">
            <div>
              <strong>{s.name}</strong>
              <p className="muted">{REGION_LABEL[s.region]} · {left === 0 ? "Started" : `${left} more`}{mult > 1 ? ` · x${mult} points` : ""} · {(s.hardCoral * 100).toFixed(0)}% coral</p>
            </div>
            <button type="button" className="ghost" onClick={() => onSite(s.id)}>Label</button>
          </li>
        ))}
      </ul>
      </div>
      {pin && (
        <div className="sheet" role="dialog" aria-labelledby="pin-title">
          <div className="grab" />
          <h2 id="pin-title">{pin.name}</h2>
          <JoinCard
            name={pin.name}
            members={communities[pin.id]?.members}
            joined={(save.joined || []).includes(pin.id)}
            onToggle={() => onToggleJoin(pin.id)}
            onOpen={() => { setPin(null); onCommunity(pin.id); }}
          />
          <p>{pin.named ? `Near the reef centroid (${pin.distanceKm} km). ` : ""}Hard coral on this transect was {(pin.hardCoral * 100).toFixed(1)}% on {pin.date}.</p>
          <p className="muted">{pin.conditionSource}</p>
          <p>{pin.playable ? `${pinLeft} more labels would help. ${pinNeed && pinNeed.mult > 1 ? `x${pinNeed.mult} points here.` : ""}` : "No photos in the starter set for this survey."}</p>
          {pin.playable ? (
            <button type="button" className="primary" onClick={() => { setPin(null); onSite(pin.id); }}>Label here</button>
          ) : (
            <p><strong>No photos yet</strong></p>
          )}
          <button type="button" className="ghost" onClick={() => setPin(null)}>Close</button>
        </div>
      )}
    </div>
  );
}

export function Dex({ data, save }: { data: Manifest; save: Save }) {
  const got = FORMS.filter((f) => save.caught[f.id]).length;
  return (
    <div className="page">
      <h1>Reefdex</h1>
      <p>{got} of {FORMS.length} growth forms. {Math.round((got / FORMS.length) * 100) || 0}% complete.</p>
      <p className="muted">Catches are the four coral shapes. {String(data.provenance.noBleach)}</p>
      <div className="grid">
        {FORMS.map((f) => {
          const caught = save.caught[f.id];
          return (
            <div key={f.id} className={caught ? "sil got" : "sil"}>
              <FormIcon id={f.id} />
              <strong>{caught ? f.name : "Not caught"}</strong>
              <p className="muted">{caught ? caught.tier : "Locked silhouette"}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MyPhotoRow({ photo, onDelete }: { photo: { id: string; jpeg: Blob; reefName: string; form: string; status: string }; onDelete: (id: string) => void }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const next = URL.createObjectURL(photo.jpeg);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [photo]);
  return (
    <div className="row">
      {url && <img className="my-photo" src={url} alt="" />}
      <div>
        <strong>{photo.reefName}</strong>
        <p className="muted">{FORMS.find((f) => f.id === photo.form)?.name || "I don't know"}</p>
        <p>{photo.status}</p>
      </div>
      <button type="button" className="ghost" aria-label={`Delete photo at ${photo.reefName}`} onClick={() => onDelete(photo.id)}>Delete</button>
    </div>
  );
}

export function Profile({
  data,
  save,
  setSave,
  onMode,
  go,
  photos,
  onDelete,
}: {
  data: Manifest;
  save: Save;
  setSave: (s: Save) => void;
  onMode: (mode: "practice" | "cert" | "daily") => void;
  go: (view: string, extra?: string) => void;
  photos: { id: string; jpeg: Blob; reefName: string; form: string; status: string }[];
  onDelete: (id: string) => void;
}) {
  const rank = rankOf(save.earned);
  const confusion = topConfusion(save, data);
  const rare = rarestCatch(save, data);
  const badgeTracks = tracks(save, data);
  return (
    <div className="page">
      <h1>Profile</h1>
      <label>Nickname
        <input className="field" value={save.nickname} onChange={(e) => setSave({ ...save, nickname: e.target.value.slice(0, 24) })} />
      </label>
      <p>{rank.name} · {save.earned} earned · {balance(save)} to spend</p>
      <p className="muted">{rank.next ? `${Math.max(0, rank.nextAt - save.earned)} points to ${rank.next}` : "Top rank"} · Trust {trust(save)}{save.certified ? " · Certified" : ""}</p>
      {rare && <p>Rarest catch: {rare.name} ({rare.tier})</p>}
      <div className="row">
        <button type="button" className="ghost" onClick={() => onMode("practice")}>Practice</button>
        <button type="button" className="ghost" onClick={() => onMode("daily")}>Daily</button>
        <button type="button" className="ghost" onClick={() => onMode("cert")}>Cert test</button>
      </div>
      <h2>Badges</h2>
      <div className="badge-row card">
        <Shape kind="star" locked={save.goldCorrect < 1} />
        <div>
          <strong>First Match</strong>
          <p className="muted">{save.goldCorrect < 1 ? "Locked until your first correct label." : "Earned"}</p>
        </div>
      </div>
      {badgeTracks.map((t) => (
        <div key={t.id} className="card">
          <div className="badge-row">
            <Shape kind={t.locked ? "circle" : t.shape} locked={t.locked} />
            <div style={{ flex: 1 }}>
              <strong>{t.name}</strong>
              <p className="muted">{t.locked ? "Locked" : `${t.tierLabel} · ${t.reef}`}</p>
              <progress value={t.value} max={t.next || t.value || 1} aria-label={`${t.name} progress`} />
              <p className="muted">{t.next ? `${t.value} of ${t.next}` : `${t.value} and complete`}</p>
            </div>
          </div>
        </div>
      ))}
      <div className="badge-row card">
        <Shape kind="star" locked={(save.uploadCount || 0) < 1} />
        <div>
          <strong>First Upload</strong>
          <p className="muted">{(save.uploadCount || 0) < 1 ? "Locked until you add a photo." : "Earned"}</p>
        </div>
      </div>
      <div className="badge-row card">
        <Shape kind="circle" locked={(save.joined || []).length < 1} />
        <div>
          <strong>Reef Local</strong>
          <p className="muted">{(save.joined || []).length < 1 ? "Locked until you join a reef community." : "Earned"}</p>
        </div>
      </div>
      <h2>My communities</h2>
      <p className="muted">Demo data. Joining is saved on this device.</p>
      {(save.joined || []).length === 0 && <p className="muted">You have not joined a reef community yet.</p>}
      {(save.joined || []).map((id) => {
        const site = data.sites.find((s) => s.id === id);
        return (
          <button key={id} type="button" className="row" onClick={() => go("reef", id)}>{site?.name || id}</button>
        );
      })}
      <h2>My photos</h2>
      <button type="button" className="row" onClick={() => go("upload")}>Add your photo</button>
      <p className="muted">Photos stay on this device. Nothing is sent to a server. Only upload photos you took.</p>
      {photos.length === 0 && <p className="muted">No photos yet.</p>}
      {photos.map((p) => (
        <MyPhotoRow key={p.id} photo={p} onDelete={onDelete} />
      ))}
      <h2>Mastery</h2>
      {FORMS.map((b) => {
        const st = save.byClass[b.id] || { ok: 0, n: 0 };
        const level = mastery(st.ok, st.n);
        return <div key={b.id} className="row"><span><FormIcon id={b.id} /> {b.name}</span><span>{level} · {st.n ? Math.round((st.ok / st.n) * 100) : 0}%</span></div>;
      })}
      <h2>Accuracy</h2>
      {confusion ? (
        <div className="card">
          <p>You often chose {confusion.chosen} when the expert label was {confusion.actual}.</p>
          <div className="grid">
            {confusion.chosenCrop && <img src={confusion.chosenCrop} alt="" />}
            {confusion.actualCrop && <img src={confusion.actualCrop} alt="" />}
          </div>
        </div>
      ) : <p className="muted">A pattern shows here after a couple of misses.</p>}
      <table>
        <caption>Recent rounds</caption>
        <thead><tr><th>Day</th><th>Labels</th><th>Correct</th></tr></thead>
        <tbody>
          {save.sessions.slice(-6).map((s, i) => (
            <tr key={i}><td>{s.day}</td><td>{s.labels}</td><td>{s.correct}/{s.gold || 0}</td></tr>
          ))}
          {save.sessions.length === 0 && <tr><td colSpan={3}>No rounds yet.</td></tr>}
        </tbody>
      </table>
      <h2>More</h2>
      <button type="button" className="row" onClick={() => go("store")}>Reward store</button>
      <button type="button" className="row" onClick={() => go("points")}>How points work</button>
      <button type="button" className="row" onClick={() => go("impact")}>Impact and stats</button>
      <button type="button" className="row" onClick={() => go("about")}>About the photos</button>
      <h2>Settings</h2>
      {(["large", "contrast", "reduced", "sound", "haptics"] as const).map((key) => (
        <label key={key} className="row">
          <span>{key === "reduced" ? "Reduce motion" : key === "large" ? "Large text" : key === "contrast" ? "High contrast" : key === "sound" ? "Sound" : "Haptics"}</span>
          <input type="checkbox" checked={save.settings[key]} onChange={() => setSave({ ...save, settings: { ...save.settings, [key]: !save.settings[key] } })} />
        </label>
      ))}
    </div>
  );
}

export function Community({
  data,
  save,
  setSave,
  go,
}: {
  data: Manifest;
  save: Save;
  setSave: (s: Save) => void;
  go: (view: string, extra?: string) => void;
}) {
  const weak = weakestBroad(save, data);
  const yourRank = rankOf(save.earned).name;
  const mentors = MENTORS.filter((m) => !save.blocks.includes(m.id)).map((m) => ({
    ...m,
    why: m.strong === weak.id
      ? `${m.name} is stronger on ${m.strongName}, which you miss more often.`
      : `${m.name} is a ${m.rank}. You are a ${yourRank}.`,
  }));
  return (
    <div className="page">
      <h1>Community</h1>
      <p className="muted">Mentors below are demo people. They are not real.</p>
      <button type="button" className="row" onClick={() => go("board")}>Leaderboard</button>
      <button type="button" className="row" onClick={() => go("impact")}>Impact</button>
      <h2>Find a reef buddy</h2>
      {mentors.map((m) => (
        <div key={m.id} className="card">
          <strong>{m.name} · Demo</strong>
          <p>{m.why}</p>
          <p className="muted">{m.topics}. {m.bio}</p>
          <div className="row">
            {slotList().slice(0, 2).map((slot) => (
              <button key={slot.label} type="button" className="ghost" onClick={() => {
                const id = `${m.id}-${slot.opensAt}`;
                const greeting = mentorReply("help", data, weak.id);
                const booking: Booking = {
                  id,
                  mentorId: m.id,
                  slot: slot.label,
                  opensAt: slot.opensAt,
                  messages: [{ from: "mentor", text: `G'day. ${greeting}` }],
                };
                const chats = save.chatsOpened.includes(id) ? save.chatsOpened : [...save.chatsOpened, id];
                setSave({ ...save, bookings: [...save.bookings.filter((b) => b.id !== id), booking], chatsOpened: chats });
                go("chat", id);
              }}>{slot.label}</button>
            ))}
          </div>
          <div className="row">
            <button type="button" className="ghost" onClick={() => setSave({ ...save, blocks: [...save.blocks, m.id] })}>Block</button>
            <button type="button" className="ghost" onClick={() => setSave({ ...save, reports: [...save.reports, { mentorId: m.id, at: Date.now(), note: "demo report" }] })}>Report</button>
          </div>
        </div>
      ))}
      <h2>Upcoming chats</h2>
      {save.bookings.length === 0 && <p className="muted">None yet.</p>}
      {save.bookings.map((b) => (
        <button key={b.id} type="button" className="row" onClick={() => go("chat", b.id)}>{MENTORS.find((m) => m.id === b.mentorId)?.name} · {b.slot}</button>
      ))}
    </div>
  );
}

export function ChatRoom({
  data,
  save,
  setSave,
  id,
}: {
  data: Manifest;
  save: Save;
  setSave: (s: Save) => void;
  id: string;
}) {
  const booking = save.bookings.find((b) => b.id === id);
  const weak = weakestBroad(save, data);
  if (!booking) return <div className="page"><p>That chat is not on this device.</p></div>;
  const open = Date.now() >= booking.opensAt;
  const mentor = MENTORS.find((m) => m.id === booking.mentorId);
  return (
    <div className="page">
      <h1>{mentor?.name || "Chat"} <span className="muted">Demo</span></h1>
      <p className="muted">{booking.slot}. No contact details are shared.</p>
      {!open && <p>This room opens at the booked time.</p>}
      {open && (
        <div className="chat">
          {booking.messages.map((msg, i) => (
            <p key={i} className={msg.from === "you" ? "bubble you" : "bubble"}>{msg.text}</p>
          ))}
          <button type="button" className="ghost" onClick={() => {
            const text = "How do I tell them apart?";
            const reply = mentorReply(weak.name, data, weak.id);
            const messages = [...booking.messages, { from: "you" as const, text }, { from: "mentor" as const, text: reply }];
            setSave({ ...save, bookings: save.bookings.map((b) => b.id === id ? { ...b, messages } : b) });
          }}>Ask for a tip</button>
        </div>
      )}
    </div>
  );
}

export function Store({ save, setSave }: { save: Save; setSave: (s: Save) => void }) {
  const tours = [
    { id: "tour-boat", name: "Glass-bottom boat tour", price: 2000, photo: "/brand/photos/drone-swains.jpg", credit: "Drone boat, Swains. Dell Tech / Johnny Gaskell." },
    { id: "tour-snorkel", name: "Reef snorkel day trip", price: 3000, photo: "/brand/photos/lizard-island.jpg", credit: "Reef at Lizard Island. Nicole McLachlan for Citizens of the GBR." },
    { id: "tour-census", name: "Join a Great Reef Census dive", price: 5000, photo: "/brand/photos/census-moore-reef.jpg", credit: "In-water census, Moore Reef. Nicole McLachlan Photography." },
  ];
  const items = [
    { id: "thongs", name: "Reef thongs", price: 400, stock: true },
    { id: "float", name: "Pool floatie", price: 700, stock: true },
    { id: "hat", name: "Reef hat", price: 500, stock: true },
    { id: "donate", name: "Pledge to reef research", price: 100, stock: false },
    { id: "frame-lagoon", name: "Lagoon frame", price: 250, stock: false },
    { id: "theme-shallow", name: "Shallow map", price: 350, stock: false },
  ];
  const total = save.pledge + DEMO_PLEDGE;
  function redeem(id: string, price: number) {
    if (balance(save) < price) return;
    if (id === "thongs" || id === "float" || id === "hat") {
      if (save.stock[id] <= 0) return;
      setSave({
        ...save,
        spent: save.spent + price,
        stock: { ...save.stock, [id]: save.stock[id] - 1 },
        redemptions: [...save.redemptions, { item: id, at: Date.now() }],
        ledger: [...save.ledger, { at: Date.now(), amount: -price, reason: "store" }],
      });
      return;
    }
    if (id.startsWith("tour-")) {
      setSave({
        ...save,
        spent: save.spent + price,
        owned: [...save.owned, id],
        redemptions: [...save.redemptions, { item: id, at: Date.now() }],
        ledger: [...save.ledger, { at: Date.now(), amount: -price, reason: "tour" }],
      });
      return;
    }
    if (id === "donate") {
      setSave({
        ...save,
        spent: save.spent + price,
        pledge: save.pledge + price,
        ledger: [...save.ledger, { at: Date.now(), amount: -price, reason: "pledge" }],
      });
      return;
    }
    setSave({
      ...save,
      spent: save.spent + price,
      owned: [...save.owned, id],
      frame: id.startsWith("frame") ? id : save.frame,
      mapTheme: id === "theme-shallow" ? "shallow" : save.mapTheme,
      ledger: [...save.ledger, { at: Date.now(), amount: -price, reason: "cosmetic" }],
    });
  }
  return (
    <div className="page">
      <h1>Store</h1>
      <p>{balance(save)} points to spend. Spending does not change your rank.</p>
      <p className="muted">Simulated. Nothing will be shipped, booked, or paid.</p>
      <h2>Reef tours</h2>
      <p className="muted">Demo rewards. Redeeming does not reserve a real trip.</p>
      {tours.map((tour) => {
        const owned = save.owned.includes(tour.id);
        return (
          <div key={tour.id} className="card">
            <img className="hero-photo" src={tour.photo} alt="" />
            <p className="credit-line">{tour.credit}</p>
            <strong>{tour.name}</strong>
            <p>{tour.price.toLocaleString("en-AU")} points · Demo</p>
            <button type="button" className="primary" disabled={owned || balance(save) < tour.price} onClick={() => redeem(tour.id, tour.price)}>
              {owned ? "Redeemed" : "Redeem"}
            </button>
          </div>
        );
      })}
      <div className="card pledge-card">
        <h2>Research pledge</h2>
        <p>Community pledged {total.toLocaleString("en-AU")} points. Includes {DEMO_PLEDGE} demo points. This is a simulated pledge, not a payment.</p>
        <progress value={Math.min(total, 5000)} max={5000} aria-label="Pledge progress toward 5000 points" />
        <p>Donate your focus today at <a href="https://citizensgbr.org" target="_blank" rel="noreferrer">citizensgbr.org</a>. Points in this app are not converted into dollars.</p>
      </div>
      {items.map((item) => {
        const owned = save.owned.includes(item.id) || save.redemptions.some((r) => r.item === item.id);
        const left = item.id === "thongs" || item.id === "float" || item.id === "hat" ? save.stock[item.id] : null;
        return (
          <div key={item.id} className="card">
            <strong>{item.name}</strong>
            <p>{item.price} points{left != null ? ` · ${left} left on this device` : ""}</p>
            <button type="button" className="primary" disabled={owned && item.id !== "donate" || balance(save) < item.price} onClick={() => redeem(item.id, item.price)}>
              {owned && item.id !== "donate" ? "Redeemed" : "Redeem"}
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function Board({ save, data }: { save: Save; data: Manifest }) {
  const youRare = rarestCatch(save, data);
  const youAcc = save.goldTotal ? save.goldCorrect / save.goldTotal : 0;
  const rows = [
    ...DEMOS.map((d) => ({ ...d, demo: true, you: false })),
    { name: save.nickname, earned: save.earned, week: save.ledger.filter((l) => l.amount > 0).reduce((a, l) => a + l.amount, 0), acc: youAcc, rare: youRare?.tier || "None", gold: save.goldTotal, demo: false, you: true },
  ].sort((a, b) => b.earned - a.earned);
  return (
    <div className="page">
      <h1>Leaderboard</h1>
      <p className="muted">Rows marked demo are not real players. Rank uses points earned, not the store balance.</p>
      <table>
        <thead><tr><th>Player</th><th>Points</th><th>Accuracy</th><th>Rarest</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <td>{r.name}{r.demo ? " · Demo data" : ""}</td>
              <td>{r.earned}</td>
              <td>{r.gold < 8 && !r.demo ? "Need 8" : `${Math.round(r.acc * 100)}%`}</td>
              <td>{r.rare}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">Personal goal {Math.min(save.weekCorrect, PERSONAL_GOAL)}/{PERSONAL_GOAL} correct this week. Group goal is {GROUP_GOAL} labels on {featuredSite(data).name}.</p>
    </div>
  );
}

export function Impact({ save, data }: { save: Save; data: Manifest }) {
  const cov = coverage(save, data);
  const pack = () => {
    const body = JSON.stringify(exportPack(save, data), null, 2);
    const blob = new Blob([body], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "reef-consensus.json";
    a.click();
  };
  return (
    <div className="page">
      <h1>Impact</h1>
      <img className="hero-photo" src="/brand/photos/census-moore-reef.jpg" alt="People in the water during a coral census at Moore Reef" />
      <p className="credit-line">In-water census, Moore Reef. Nicole McLachlan Photography.</p>
      <p>People-powered reef conservation. Your labels: {save.votes.length}. Consensus hits: {save.consensusHits}. Sites opened: {save.explored.length}.</p>
      <p className="muted">D1 and D7 need a return on a later Melbourne day. Not enough days yet. Counts are from this device only.</p>
      <h2>Coverage balance</h2>
      <table>
        <caption>Labels by region, raw and down-weighted</caption>
        <thead><tr><th>Region</th><th>Raw</th><th>Weighted</th></tr></thead>
        <tbody>
          {Object.keys(cov.raw).map((r) => (
            <tr key={r}><td>{REGION_LABEL[r]}</td><td>{cov.raw[r]}</td><td>{cov.weighted[r]}</td></tr>
          ))}
        </tbody>
      </table>
      <p className="muted">Sites above the median label count are down-weighted so one busy reef does not dominate.</p>
      <button type="button" className="primary" onClick={pack}>Download consensus JSON</button>
      <h2>Ledger</h2>
      {save.ledger.slice(-8).map((l, i) => <div key={i} className="row"><span>{l.reason}</span><span>{l.amount}</span></div>)}
      <h2>Redemptions</h2>
      {save.redemptions.length === 0 && <p className="muted">None yet.</p>}
      {save.redemptions.map((r, i) => <p key={i}>{r.item}</p>)}
    </div>
  );
}

export function PointsHelp() {
  return (
    <div className="page">
      <h1>How points work</h1>
      <ul>
        <li>Base +10 for a label.</li>
        <li>Correct on a gold point: x2.</li>
        <li>A miss scores 0, plus a tip. Never negative.</li>
        <li>Combo x1.1 up to x1.5 for correct answers in a row. A miss resets it. Time does not.</li>
        <li>Catch bonus: uncommon +10, rare +25, epic +50, legendary +100.</li>
        <li>A site that still needs labels: x1.5 or x2.</li>
        <li>Demo consensus match: +15.</li>
        <li>Answers under 0.7 seconds, or accuracy under half, earn half points. Accuracy and catches stay.</li>
        <li>I don't know scores 0. It does not break a streak.</li>
        <li>Daily bonus +40, personal goal +80, group goal +60, certification +150, first Expert on a class +40.</li>
        <li>Rank uses points earned. The store spends the balance and cannot buy a place on the board.</li>
      </ul>
    </div>
  );
}

export function About({ data }: { data: Manifest }) {
  const p = data.provenance;
  return (
    <div className="page">
      <h1>About</h1>
      <p>{String(p.paper)}</p>
      <p>Licence: {String(p.licence)}. <a href={String(p.licenceUrl)}>CC BY 3.0</a>. Data: <a href={String(p.dataUrl)}>UQ Seaview release</a>.</p>
      <p>{String(p.reefNames)}</p>
      <p>{String(p.depth)}</p>
      <p>{String(p.rarity)}</p>
      <p>{String(p.noBleach)}</p>
      <p>{String(p.regions)}</p>
      <p>{String(p.unlabelled)}</p>
      <p>Please cite González-Rivero et al. 2020 and the Great Barrier Reef Marine Park Authority reef features if you reuse the names.</p>
    </div>
  );
}

export function JoinCard({
  name,
  members,
  joined,
  onToggle,
  onOpen,
}: {
  name: string;
  members?: number;
  joined: boolean;
  onToggle: () => void;
  onOpen?: () => void;
}) {
  return (
    <div className="card join-card">
      <p className="demo-flag">Demo data</p>
      <h3>Join the {name} community</h3>
      {members != null && <p className="muted">{members.toLocaleString("en-AU")} sample members</p>}
      <button type="button" className="primary" aria-pressed={joined} onClick={onToggle}>
        {joined ? "Joined ✓" : `Join the ${name} community`}
      </button>
      {onOpen && <button type="button" className="ghost" onClick={onOpen}>See the community</button>}
    </div>
  );
}

export function ReefCommunityPage({
  site,
  community,
  joined,
  onToggle,
}: {
  site: Site | undefined;
  community: Community | undefined;
  joined: boolean;
  onToggle: () => void;
}) {
  if (!site) {
    return (
      <div className="page">
        <h1>Reef community</h1>
        <p>That survey site is not in this set.</p>
      </div>
    );
  }
  return (
    <div className="page">
      <p className="demo-flag">Demo data</p>
      <h1>{site.name}</h1>
      <JoinCard name={site.name} members={community?.members} joined={joined} onToggle={onToggle} />
      {!community && <p>Loading the sample community…</p>}
      {community && (
        <>
          <p>{community.about}</p>
          <h2>Local group leader</h2>
          <div className="leader card">
            <span className="avatar" aria-hidden="true">{community.leader.initials}</span>
            <div>
              <strong>{community.leader.name}</strong>
              <p className="muted">{community.leader.role}</p>
            </div>
          </div>
          <h2>Next meetups</h2>
          <ul className="plain">
            {community.events.map((ev) => (
              <li key={ev.title} className="card">
                <strong>{ev.title}</strong>
                <p className="muted">{formatInDays(ev.inDays)} · {ev.place}</p>
              </li>
            ))}
          </ul>
          <h2>Recent posts</h2>
          <ul className="plain">
            {community.posts.map((p) => (
              <li key={p.text} className="card post">
                <span className="post-emoji" aria-hidden="true">{p.emoji}</span>
                <div>
                  <p>{p.text}</p>
                  <p className="muted">{p.ago} · {p.likes} likes</p>
                </div>
              </li>
            ))}
          </ul>
          <h2>Top labellers this week</h2>
          <ol className="board">
            {community.top.map((t) => (
              <li key={t.name}><span>{t.name}</span><span>{t.labels} labels</span></li>
            ))}
          </ol>
          <h2>Reef facts</h2>
          <ul>
            <li>Region: {REGION_LABEL[site.region] || site.region}</li>
            <li>Latest hard coral cover: {(site.hardCoral * 100).toFixed(1)}% on {site.date}. {site.conditionSource}</li>
            <li>{community.threat}</li>
          </ul>
          <h2>More info</h2>
          <ul>
            {community.links.map((link) => <li key={link}>{link}</li>)}
          </ul>
        </>
      )}
    </div>
  );
}
