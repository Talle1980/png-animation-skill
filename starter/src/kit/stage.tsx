// Frame, camera and timing helpers, plus Place: one photo body with a cartoon head on its neck.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Head } from "./rig";
import type { HeadSpec, Expr, View } from "./rig";

export const W = 1080, H = 1920;
export const cl = (v: number) => Math.max(0, Math.min(1, v));
export const ease = (t: number) => { const k = cl(t); return k * k * (3 - 2 * k); };
export const outCubic = (t: number) => 1 - Math.pow(1 - cl(t), 3);
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** slow move from z0 to z1 between frames a and b (use it for the constant push-in) */
export const lin = (f: number, a: number, b: number, z0: number, z1: number) => z0 + (z1 - z0) * ease((f - a) / (b - a));
/** snap zoom on a punchline: z0 -> z1 in n frames from f0 */
export const pun = (f: number, f0: number, z0: number, z1: number, n = 5) => (f < f0 ? z0 : z0 + (z1 - z0) * outCubic((f - f0) / n));
/** camera shake on an impact at t0 */
export const shake = (f: number, t0: number, amp: number, d = 12) => (f < t0 || f > t0 + d ? 0 : amp * (1 - (f - t0) / d) * Math.sin((f - t0) * 2.7));
/** squash-and-stretch pop when a pose snaps in at `at` */
export const pop = (l: number, at = 0) => { const a = l - at; if (a < 0 || a > 12) return ""; const s = Math.sin((a / 12) * Math.PI * 2) * (1 - a / 12); return `scale(${1 - 0.07 * s},${1 + 0.11 * s})`; };
/** the pose (or any value) for local frame l: the last [startFrame, value] whose start has passed */
export const pick = <T,>(l: number, seq: [number, T][]) => { let r = seq[0][1]; for (const [s, v] of seq) if (l >= s) r = v; return r; };

/** camera: zoom z around point o, offset (dx, dy), optional motion blur */
export const Cam: React.FC<{ z: number; o: [number, number]; dx?: number; dy?: number; blur?: number; children: React.ReactNode }> = ({ z, o, dx = 0, dy = 0, blur = 0, children }) => (
  <AbsoluteFill style={{ transform: `translate(${dx}px,${dy}px) scale(${z})`, transformOrigin: `${o[0]}px ${o[1]}px`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>
);
/** full-frame background photo */
export const Bg: React.FC<{ src: string; filter?: string }> = ({ src, filter }) => <Img src={staticFile(src)} style={{ position: "absolute", width: W, height: H, objectFit: "cover", filter }} />;
/** white flash on an impact */
export const Flash: React.FC<{ a: number; n?: number }> = ({ a, n = 5 }) => a >= 0 && a < n ? <AbsoluteFill style={{ background: "#fff", opacity: 0.75 * (1 - a / n) }} /> : null;

export type Body = { src: string; w: number; h: number; neckX: number; neckY?: number; hs?: number };

/** a photo body (bh px tall) with its neck at `neck`, and the cartoon head on top */
export const Place: React.FC<{ neck: [number, number]; bh: number; body: Body; spec: HeadSpec; id: string; expr: Expr; view?: View; face?: 1 | -1; look?: number; lookY?: number;
  hs?: number; tone?: string; headTone?: string; tilt?: number; pivot?: [number, number]; shadow?: boolean; blink?: number; mouth?: string;
  /** CSS transform for body + head + held props together (breathing, bob), origin = the feet */ rig?: string; held?: React.ReactNode }> =
  ({ neck, bh, body, spec, hs: hsIn, tone = "brightness(1)", tilt = 0, pivot, headTone, shadow = true, rig, held, ...h }) => {
  const k = bh / body.h, hs = hsIn ?? (body.hs ?? 0.64) * k, left = neck[0] - body.neckX * k, top = neck[1] - (body.neckY ?? 0) * k, bw = body.w * k;
  const R: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: W, height: H, transform: rig, transformOrigin: `${neck[0]}px ${top + bh}px` };
  return <AbsoluteFill>
    {shadow && <div style={{ position: "absolute", left: left - bw * 0.05, top: top + bh - bw * 0.09, width: bw * 1.1, height: bw * 0.18, borderRadius: "50%", background: "rgba(10,6,2,0.75)", filter: `blur(${bw * 0.04}px)` }} />}
    <div style={R}><Img src={staticFile(body.src)} style={{ position: "absolute", left, top, width: bw, height: bh, filter: tone }} /></div>
    <div style={R}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `rotate(${tilt}deg)`, transformOrigin: `${neck[0]}px ${neck[1]}px`, filter: headTone }}>
        <svg style={{ position: "absolute", left: neck[0] - (400 + (pivot?.[0] ?? 0)) * hs, top: neck[1] + (hsIn ? 10 + 96 * hs : -(pivot?.[1] ?? -117) * hs) - 720 * hs, overflow: "visible" }} width={800 * hs} height={800 * hs} viewBox="-400 -720 800 800">
          <Head spec={spec} neck={false} {...(h as object)} id={h.id} />
        </svg>
      </div>
      {held}
    </div>
  </AbsoluteFill>;
};

/** idle life: breathing, a little sway, head tilt and eye darts, so a held pose never looks frozen */
const life = (f: number, seed: number, walk = false) => {
  const br = Math.sin(f * 0.084 + seed), sw = Math.sin(f * 0.05 + seed * 2), st = walk ? (Math.floor(f / 6) % 2 ? 1 : -1) : 0;
  const rig = `translateY(${walk ? -Math.abs(Math.sin((f * Math.PI) / 6)) * 18 : br * 2}px) rotate(${sw * 0.7 + st * 2.5}deg) scale(${1 + br * 0.004},${1 + br * 0.009})`;
  const tilt = Math.sin(f * 0.33 + seed) * 2.2 + Math.sin(f * 0.21 + seed * 3) * 1.5;
  const k = Math.floor((f + seed * 7) / 13), dart = rnd(k + 3 + seed) > 0.35 ? (rnd(k + seed * 17) - 0.5) * 0.5 : 0;
  return { rig, tilt, dart };
};
export const Live: React.FC<React.ComponentProps<typeof Place> & { f: number; seed?: number; walk?: boolean }> = ({ f, seed = 1, walk, rig = "", tilt = 0, look = 0, ...p }) => {
  const L = life(f, seed, walk);
  return <Place {...p} rig={`${rig} ${L.rig}`} tilt={tilt + L.tilt} look={Math.max(-1, Math.min(1, look + L.dart))} />;
};
