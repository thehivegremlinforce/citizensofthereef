import { useEffect, useRef, useState } from "react";
import { FORMS, type Manifest } from "./logic";
import { downscale, readExif, type ExifBits } from "./photos";

export type Draft = {
  id: string;
  jpeg: Blob;
  url: string;
  reefId: string;
  note: string;
  exif: ExifBits;
  x: number;
  y: number;
};

export function UploadPick({
  data,
  onReady,
}: {
  data: Manifest;
  onReady: (draft: Draft) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string>("");
  const [jpeg, setJpeg] = useState<Blob | null>(null);
  const [reefId, setReefId] = useState(data.sites.find((s) => s.playable)?.id || "other");
  const [note, setNote] = useState("");
  const [exif, setExif] = useState<ExifBits>({});
  const [error, setError] = useState("");

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError("");
    try {
      const [small, bits] = await Promise.all([downscale(file), readExif(file)]);
      if (preview) URL.revokeObjectURL(preview);
      setJpeg(small);
      setPreview(URL.createObjectURL(small));
      setExif(bits);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read that image.");
    }
  }

  return (
    <div className="page">
      <h1>Add your photo</h1>
      <p>Photos stay on this device in this demo. Nothing is uploaded to a server.</p>
      <p className="muted">Only upload photos you took.</p>
      <label className="card">
        Choose a photo
        <input
          ref={input}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      {preview && (
        <>
          <img className="hero-photo" src={preview} alt="Preview of your reef photo" />
          <label>
            Reef
            <select className="field" value={reefId} onChange={(e) => setReefId(e.target.value)}>
              {data.sites.filter((s) => s.playable).map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
              <option value="other">Other / I'm not sure</option>
            </select>
          </label>
          <label>
            Note, optional
            <input className="field" value={note} onChange={(e) => setNote(e.target.value.slice(0, 140))} />
          </label>
          {(exif.date || exif.lat != null) && (
            <p className="muted">
              From the photo{exif.date ? `: ${exif.date}` : ""}
              {exif.lat != null && exif.lng != null ? `. GPS ${exif.lat.toFixed(3)}, ${exif.lng.toFixed(3)}` : ""}.
            </p>
          )}
          <button
            type="button"
            className="primary"
            onClick={() => {
              if (!jpeg) return;
              onReady({
                id: Math.random().toString(36).slice(2, 10),
                jpeg,
                url: preview,
                reefId,
                note,
                exif,
                x: 0.5,
                y: 0.5,
              });
            }}
          >
            Choose the spot
          </button>
        </>
      )}
    </div>
  );
}

export function UploadLabel({
  draft,
  onChange,
  onSave,
}: {
  draft: Draft;
  onChange: (draft: Draft) => void;
  onSave: (form: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState("branching");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target;
      if (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement) return;
      if (e.key === "5") setForm("unsure");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function place(clientX: number, clientY: number) {
    const img = box.current?.querySelector("img");
    if (!img) return;
    const r = img.getBoundingClientRect();
    const scale = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    const ox = r.left + (r.width - dw) / 2;
    const oy = r.top + (r.height - dh) / 2;
    const x = (clientX - ox) / dw;
    const y = (clientY - oy) / dh;
    if (x < 0 || y < 0 || x > 1 || y > 1) return;
    onChange({ ...draft, x, y });
  }

  const rx = 0.075;
  const ry = 0.065;

  return (
    <div className="page">
      <h1>Label your photo</h1>
      <p id="spot-help">Tap the spot, or use the arrow keys. What's in the highlighted area?</p>
      <div
        className="spot"
        ref={box}
        tabIndex={0}
        role="application"
        aria-describedby="spot-help"
        onClick={(e) => place(e.clientX, e.clientY)}
        onKeyDown={(e) => {
          const step = 0.03;
          if (e.key === "ArrowLeft") onChange({ ...draft, x: Math.max(0.05, draft.x - step) });
          if (e.key === "ArrowRight") onChange({ ...draft, x: Math.min(0.95, draft.x + step) });
          if (e.key === "ArrowUp") onChange({ ...draft, y: Math.max(0.05, draft.y - step) });
          if (e.key === "ArrowDown") onChange({ ...draft, y: Math.min(0.95, draft.y + step) });
        }}
      >
        <img src={draft.url} alt="Your reef photo" />
        <svg className="region-overlay" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <mask id="upload-hole">
              <rect width="100" height="100" fill="#fff" />
              <ellipse cx={draft.x * 100} cy={draft.y * 100} rx={rx * 100} ry={ry * 100} fill="#000" />
            </mask>
          </defs>
          <rect width="100" height="100" fill="rgba(11,15,19,0.5)" mask="url(#upload-hole)" />
          <ellipse cx={draft.x * 100} cy={draft.y * 100} rx={rx * 100} ry={ry * 100} fill="none" stroke="#ffffff" strokeWidth="1.2" />
          <ellipse cx={draft.x * 100} cy={draft.y * 100} rx={rx * 100} ry={ry * 100} fill="none" stroke="#43b8df" strokeWidth="0.8" />
        </svg>
      </div>
      <div className="answers" role="group" aria-label="Growth form">
        {FORMS.map((f, i) => (
          <button key={f.id} type="button" className="answer" aria-pressed={form === f.id} onClick={() => setForm(f.id)}>
            <span>{f.name}</span>
            <kbd>{i + 1}</kbd>
          </button>
        ))}
      </div>
      <button type="button" className="wide idk" aria-pressed={form === "unsure"} onClick={() => setForm("unsure")} aria-label="I don't know. No penalty. Shortcut 5">
        <span aria-hidden="true">?</span> I don't know <kbd>5</kbd>
      </button>
      <button type="button" className="primary" onClick={() => onSave(form)}>Save on this device</button>
    </div>
  );
}
