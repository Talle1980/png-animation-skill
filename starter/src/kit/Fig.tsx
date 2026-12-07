// The ONE head-on-body figure for every video.
// Neck point, sizes and facing come from the pose library (poses.ts); a shot only says where the figure stands and what it looks at.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import type { HeadSpec, Expr, View, Mouth } from "./rig";
import { Live } from "./stage";
import { pose, geo, wantDir, resolveFlip, isDraft, LIBS } from "./poses";
import { CAST, headsOf, backOf } from "./cast";

export type FigProps = { f: number; lib: string; id: string; hp: number; x: number; floor: number; uid: string;
  /** a story variant of THIS character's head (e.g. powered-up form); default: the character's own head from the cast */ spec?: HeadSpec;
  /** screen x of what the figure acts on (opponent, mic, camera side); side poses turn to face it */
  toward?: number; facing?: "left" | "right";
  expr?: Expr; mouth?: Mouth; view?: View; rig?: string; tone?: string; look?: number; lookY?: number; tilt?: number; glow?: string;
  shadow?: boolean; held?: React.ReactNode; op?: number; walk?: boolean; seed?: number;
  /** pose sheet only: allow unverified poses */ fit?: boolean };

export const Fig: React.FC<FigProps> = ({ f, lib, id, hp, x, floor, uid, spec, toward, facing, expr = "neutral", mouth, view, glow, tone: tone0, shadow = true, held, op = 1, fit, look, ...h }) => {
  const p = pose(lib, id);
  if (!p.verified && !fit && !isDraft()) throw new Error(`pose ${lib}/${id} is not verified: check it on the pose sheet (npm run posesheet) first`);
  // the face must belong to the body's character (cast.ts): never a shared or another character's head
  const m = p.char ? CAST[lib]?.[p.char] : undefined;
  if (!m) throw new Error(`pose ${lib}/${id} has no character with a head in the cast (set "char" in the pose library, add the head in cast.ts)`);
  if (spec && !headsOf(m).includes(spec)) throw new Error(`pose ${lib}/${id} is ${p.char}: that head belongs to someone else (add it to ${p.char}'s variants if it is ${p.char})`);
  spec = spec ?? (p.faces === "back" ? m.back ?? backOf(m.head) : m.head);
  const want = wantDir(x, toward, facing), flip = resolveFlip(lib, id, p, want);
  const sidePose = p.faces === "left" || p.faces === "right";
  // side poses: 3/4 head turned the way the body faces (full profiles look odd); `face` is pre-mirror, so it is the png's own direction
  const n = (p.faces === "right" ? 1 : -1) as 1 | -1;
  const sideHead = sidePose && view !== "front";
  const head = sideHead ? { view: "three" as View, face: n, look: look ?? 0.6 * n } : { view, face: view === "three" ? ((want || 1) as 1 | -1) : undefined, look: look ?? 0 };
  const tone = tone0 ?? p.tone ?? undefined;
  const g = geo(p, hp, x, floor);
  const body = { src: `${LIBS[lib].dir}/${id}.png`, w: p.w, h: p.h, neckX: p.neck[0], neckY: p.neck[1], hs: g.hs / g.k };
  const gl = glow ? ` drop-shadow(0 0 12px ${glow}) drop-shadow(0 0 40px ${glow})` : "";
  // the real collar drawn again round the back/sides of the neck, below the chin, so the head sits IN the collar
  const [nx, ny] = g.neck, hs = g.hs, U = Array.from({ length: 13 }, (_, i) => { const u = -1 + i / 6; return `${nx + u * 190 * hs}px ${ny - 40 * hs + 105 * hs * (1 - u * u)}px`; });
  const collar = p.collar && p.faces !== "back" && !sideHead && <div style={{ position: "absolute", inset: 0, clipPath: `polygon(${U.join(",")},${nx + 190 * hs}px ${ny + 420 * hs}px,${nx - 190 * hs}px ${ny + 420 * hs}px)` }}>
    <Img src={staticFile(body.src)} style={{ position: "absolute", left: nx - p.neck[0] * g.k, top: ny - p.neck[1] * g.k, width: p.w * g.k, height: g.bh, filter: `${tone ?? "brightness(1)"}${gl}` }} /></div>;
  return <AbsoluteFill style={{ ...(flip ? { transform: "scaleX(-1)", transformOrigin: `${x}px 0` } : {}), opacity: op }}>
    <Live f={f} body={body} neck={g.neck} bh={g.bh} spec={spec} expr={expr} id={uid} shadow={shadow} pivot={[0, -140]} tone={`${tone ?? "brightness(1)"}${gl}`}
      headTone={glow ? `drop-shadow(0 0 12px ${glow})` : tone} {...(mouth ? ({ mouth } as object) : {})} {...head} {...h} held={<>{collar}{held}</>} />
    {!p.verified && !fit && <div style={{ position: "absolute", left: x - 200, top: g.top - 60, width: 400, textAlign: "center", background: "#e00", color: "#fff", fontSize: 36, fontWeight: 700, transform: flip ? "scaleX(-1)" : undefined }}>UNVERIFIED {id}</div>}
  </AbsoluteFill>;
};

/** plain cut-out (prop) from a library: `h` px tall, bottom centre at (x, floor) */
export const Cut: React.FC<{ lib: string; id: string; h: number; x: number; floor: number; tf?: string; flip?: boolean; filter?: string; op?: number }> = ({ lib, id, h, x, floor, tf = "", flip, filter, op = 1 }) => {
  const b = pose(lib, id), w = b.w * h / b.h;
  return <Img src={staticFile(`${LIBS[lib].dir}/${id}.png`)} style={{ position: "absolute", left: x - w / 2, top: floor - h, width: w, height: h, filter, opacity: op, transform: `${tf}${flip ? " scaleX(-1)" : ""}`, transformOrigin: "50% 100%" }} />; };
