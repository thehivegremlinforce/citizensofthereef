export type ExifBits = { date?: string; lat?: number; lng?: number };

export type MyPhoto = {
  id: string;
  jpeg: Blob;
  reefId: string;
  reefName: string;
  note: string;
  form: string;
  x: number;
  y: number;
  createdAt: number;
  exifDate?: string;
  exifLat?: number;
  exifLng?: number;
  status: "Awaiting expert check (demo)";
};

const DB = "cor-photos";
const STORE = "photos";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function listPhotos(): Promise<MyPhoto[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE).objectStore(STORE).getAll();
    req.onsuccess = () => resolve((req.result as MyPhoto[]).sort((a, b) => b.createdAt - a.createdAt));
    req.onerror = () => reject(req.error);
  });
}

export async function savePhoto(photo: MyPhoto) {
  const db = await openDb();
  return new Promise<void>((resolve, reject) => {
    const req = db.transaction(STORE, "readwrite").objectStore(STORE).put(photo);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function deletePhoto(id: string) {
  const db = await openDb();
  return new Promise<void>((resolve, reject) => {
    const req = db.transaction(STORE, "readwrite").objectStore(STORE).delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export function downscale(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 1280;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d")?.drawImage(img, 0, 0, w, h);
      canvas.toBlob((blob) => {
        URL.revokeObjectURL(url);
        if (blob) resolve(blob);
        else reject(new Error("Could not save the photo."));
      }, "image/jpeg", 0.82);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read that image."));
    };
    img.src = url;
  });
}

function text(view: DataView, offset: number, len: number) {
  let s = "";
  for (let i = 0; i < len && offset + i < view.byteLength; i++) s += String.fromCharCode(view.getUint8(offset + i));
  return s;
}

function gps(view: DataView, offset: number, little: boolean) {
  const n = view.getUint32(offset, little);
  const d = view.getUint32(offset + 4, little) || 1;
  return n / d;
}

/** Reads the date and GPS from a JPEG EXIF block when present. Skips anything it cannot parse. */
export async function readExif(file: File): Promise<ExifBits> {
  try {
    const buf = await file.slice(0, 256 * 1024).arrayBuffer();
    const view = new DataView(buf);
    if (view.byteLength < 8 || view.getUint16(0) !== 0xffd8) return {};
    let o = 2;
    while (o + 8 < view.byteLength) {
      const marker = view.getUint16(o);
      if (marker === 0xffda) break;
      const size = view.getUint16(o + 2);
      if (marker === 0xffe1 && text(view, o + 4, 4) === "Exif") return parseTiff(view, o + 10);
      if (size < 2) break;
      o += 2 + size;
    }
  } catch {
    /* skip */
  }
  return {};
}

function parseTiff(view: DataView, start: number): ExifBits {
  const order = text(view, start, 2);
  const little = order === "II";
  if (!little && order !== "MM") return {};
  const u16 = (off: number) => view.getUint16(off, little);
  const u32 = (off: number) => view.getUint32(off, little);
  const out: ExifBits = {};
  const walk = (ifd: number, gpsIfd: boolean) => {
    if (ifd < 8 || ifd + 2 > view.byteLength) return;
    const count = u16(start + ifd);
    let lat: number | undefined;
    let lng: number | undefined;
    let latRef = 1;
    let lngRef = 1;
    for (let i = 0; i < count; i++) {
      const e = start + ifd + 2 + i * 12;
      if (e + 12 > view.byteLength) break;
      const tag = u16(e);
      const type = u16(e + 2);
      const num = u32(e + 4);
      let val = e + 8;
      const size = type === 2 ? num : type === 5 ? num * 8 : 4;
      if (size > 4) val = start + u32(e + 8);
      if (!gpsIfd && (tag === 0x0132 || tag === 0x9003)) {
        out.date = text(view, val, Math.min(num, 20)).replace(/\0/g, "").replace(/^(\d{4}):(\d{2}):(\d{2})/, "$1-$2-$3");
      }
      if (!gpsIfd && tag === 0x8769) walk(u32(e + 8), false);
      if (!gpsIfd && tag === 0x8825) walk(u32(e + 8), true);
      if (gpsIfd && tag === 1) latRef = text(view, val, 1) === "S" ? -1 : 1;
      if (gpsIfd && tag === 3) lngRef = text(view, val, 1) === "W" ? -1 : 1;
      if (gpsIfd && tag === 2 && type === 5) lat = gps(view, val, little) + gps(view, val + 8, little) / 60 + gps(view, val + 16, little) / 3600;
      if (gpsIfd && tag === 4 && type === 5) lng = gps(view, val, little) + gps(view, val + 8, little) / 60 + gps(view, val + 16, little) / 3600;
    }
    if (lat != null) out.lat = lat * latRef;
    if (lng != null) out.lng = lng * lngRef;
  };
  walk(u32(start + 4), false);
  return out;
}
