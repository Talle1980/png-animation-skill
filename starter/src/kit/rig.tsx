// Face rig: a flat cartoon head (flat fills, dark outline, big white eyes, small pupils) on a photo body.
// One `HeadSpec` per subject (hair, ears, moustache, skin); expressions and mouths are shared by every subject.
// Head coordinates: pivot (0,0) = top of the neck; the face reaches up to about y -640. Scale with `s`.
import React from "react";

export const INK = "#211915";
export type Expr = "neutral" | "amused" | "concerned" | "surprised" | "deadpan" | "evil";
export type Mouth = "neutral" | "closed" | "open" | "wide" | "round" | "teeth";

export type HeadSpec = {
  skin: string; shade: string; hair: string; brow: string;
  /** face outline */ face: string;
  hairBack?: string; /** front hair shape */ hairFront: string; hairLines?: string;
  ears: [number, number, number, number]; // x, y, rx, ry of the right ear (mirrored)
  moustache?: string; neckW: number;
  /** likeness extras (front view): cheekbone/age lines, brows lower (deep-set eyes) and thicker, nose length */
  faceLines?: string; browDrop?: number; browW?: number; noseLen?: number;
  eyeY: number; eyeX: number; mouthY: number;
  /** turned views, drawn facing +x (viewer's right); `face={-1}` mirrors them */
  three?: { face: string; ear: [number, number]; eyes: [[number, number], [number, number]]; nose: string; mouthX: number; hairDx: number; lines?: string };
  side?: { face: string; hair: string; ear: [number, number]; eyeX: number; mouthX: number; moustache: string };
  /** drawn last, over hair and face, per view (a hat, a scar); turned views are in their own +x-facing coords */
  top?: { front?: React.ReactNode; three?: React.ReactNode; side?: React.ReactNode };
  /** wide-eye face style: wide white eyes with a small grey iris, thin straight brows, two-line nose,
   *  flat mouth / black open mouth, no ears. Turned views reuse the front face with features slid sideways. */
  sv?: { iris?: string; bags?: boolean; noBrow?: boolean; /** face width factor (their faces are wide: ~1.2) */ wide?: number };
};
export type View = "front" | "three" | "side";

const EXPR: Record<Expr, { lid: number; brow: [number, number, number]; pupil: number; mouth: Mouth }> = {
  // lid 0 open .. 1 closed; brow = [inner y offset, outer y offset, extra lift of the right brow]
  neutral: { lid: 0.18, brow: [0, 0, 0], pupil: 10, mouth: "closed" },
  amused: { lid: 0.42, brow: [-6, 6, -14], pupil: 10, mouth: "teeth" },
  concerned: { lid: 0.12, brow: [-24, 10, 0], pupil: 9, mouth: "open" },
  surprised: { lid: 0.0, brow: [-34, -30, 0], pupil: 7, mouth: "round" },
  deadpan: { lid: 0.5, brow: [4, 4, 0], pupil: 10, mouth: "neutral" },
  evil: { lid: 0.34, brow: [28, -24, 0], pupil: 8, mouth: "teeth" }, // angry V brows + grin
};

export type HeadProps = {
  spec: HeadSpec; expr?: Expr; mouth?: Mouth; /** -1..1 pupils left/right */ look?: number; lookY?: number;
  blink?: number; /** degrees */ tilt?: number; /** -1..1 fake 3/4 turn: features slide sideways */ turn?: number;
  /** no throat by default (the chin sits in front of the collar); true only to debug */ neck?: boolean;
  /** head angle; match it to the body angle */ view?: View; /** which way a turned view faces: 1 right, -1 left */ face?: 1 | -1;
  id: string;
  /** frames since crying started (unset or < 0 = dry): water pools in the lower eyes, tears roll from the lower lids */ cry?: number;
};

/** crying, drawn in eye coords at (ex, ey): a little sea in the lower part of the eye, a wet rim on the lower lid, drops leaving the eye */
const Weep: React.FC<{ id: string; ex: number; ey: number; rx: number; a: number; side: -1 | 1; lid: number }> = ({ id, ex, ey, rx, a, side, lid }) => {
  const ry = 33, w = Math.sin(a * 0.35 + side) * 3, top = ry * 0.15 + w, x0 = side * rx * 0.5, y0 = ry * 0.85;
  const surf = `M${-rx - 4},${top} Q${-rx / 2},${top - 7} 0,${top} T${rx + 4},${top}`;
  return (
    <g transform={`translate(${ex},${ey})`}>
      {lid < 0.6 && <><clipPath id={id}><ellipse rx={rx} ry={ry} /></clipPath>
        <g clipPath={`url(#${id})`}>
          <path d={`${surf} V${ry + 4} H${-rx - 4} Z`} fill="#7fd0ff" opacity={0.85} />
          <path d={surf} fill="none" stroke="#2b6fa3" strokeWidth={3} />
          <ellipse cx={-rx * 0.35} cy={top + 9} rx={rx * 0.2} ry={3.5} fill="#fff" opacity={0.9} />
        </g>
        <ellipse rx={rx} ry={ry} fill="none" {...LINE} strokeWidth={7} /></>}
      <path d={`M${-rx * 0.85},${ry * 0.6} Q0,${ry + 10} ${rx * 0.85},${ry * 0.6}`} fill="none" stroke="#7fd0ff" strokeWidth={7} strokeLinecap="round" />
      <path d={`M${x0},${y0} Q${x0 + side * 8},${y0 + 80} ${x0 + side * 14},${y0 + 170}`} fill="none" stroke="#7fd0ff" strokeWidth={9} strokeLinecap="round" opacity={0.55} />
      {[0, 1, 2].map((k) => { const t = ((a + k * 7 + (side > 0 ? 3 : 0)) % 21) / 21;
        return <path key={k} transform={`translate(${x0 + side * t * 14},${y0 + 14 + t * 190}) scale(${0.7 + 0.3 * t})`} d="M0,-18 Q12,0 0,10 Q-12,0 0,-18 Z" fill="#7fd0ff" stroke="#2b6fa3" strokeWidth={3} opacity={1 - t * 0.7} />; })}
    </g>
  );
};

export const Head: React.FC<HeadProps> = (p) => {
  const v = p.view ?? "front";
  if (p.spec.sv) return v === "front" ? <SvFront {...p} /> : <SvFront {...p} turn={0.55 * (p.face ?? 1)} look={(p.look ?? 0) + 0.4 * (p.face ?? 1)} />;
  if (v === "three" && p.spec.three) return <g transform={`scale(${p.face ?? 1},1)`}><HeadThree {...p} look={(p.face ?? 1) * (p.look ?? 0)} /></g>;
  if (v === "side" && p.spec.side) return <g transform={`scale(${p.face ?? 1},1)`}><HeadSide {...p} /></g>;
  return <HeadFront {...p} />;
};

const LINE = { stroke: INK, strokeWidth: 8, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
/** one eye + brow at (ex, eyeY); rx narrows for the far eye of a turned head; bt = extra brow lift */
const Eye: React.FC<{ id: string; ex: number; ey: number; rx: number; lid: number; pupil: number; px: number; py: number; brow: [number, number, number]; side: -1 | 1; browCol: string; shade: string; bd?: number; bw?: number }> = ({ id, ex, ey, rx, lid, pupil, px, py, brow, side, browCol, shade, bd = 0, bw = 17 }) => {
  const ry = 33, ly = -ry - 2 + (2 * ry + 4) * lid, [bi, bo, bt] = brow, k = rx / 40;
  const browIn = ey - 56 + bd + bi, browOut = ey - 52 + bd + bo + (side === 1 ? bt : 0);
  return (
    <g>
      <g transform={`translate(${ex},${ey})`}>
        <clipPath id={id}><ellipse rx={rx} ry={ry} /></clipPath>
        <ellipse rx={rx} ry={ry} fill="#fff" />
        <circle cx={Math.max(-rx + pupil, Math.min(rx - pupil, px))} cy={py} r={pupil} fill={INK} />
        <g clipPath={`url(#${id})`}>
          <path d={`M${-rx - 4},${-ry - 6} H${rx + 4} V${ly} Q0,${ly + 7} ${-rx - 4},${ly} Z`} fill={shade} />
          {lid > 0.02 && <path d={`M${-rx - 4},${ly} Q0,${ly + 7} ${rx + 4},${ly}`} fill="none" stroke={INK} strokeWidth={6} />}
        </g>
        <ellipse rx={rx} ry={ry} fill="none" {...LINE} strokeWidth={7} />
      </g>
      <path d={`M${ex - side * 38 * k},${browIn} Q${ex},${(browIn + browOut) / 2 - 12} ${ex + side * 42 * k},${browOut}`} fill="none" stroke={browCol} strokeWidth={bw} strokeLinecap="round" />
    </g>
  );
};
/** the shared mouth set at (mx, my), squeezed sideways by k for turned heads */
const MouthShape: React.FC<{ m: Mouth; mx: number; my: number; k?: number }> = ({ m, mx, my, k = 1 }) => {
  const L = LINE, el: Record<Mouth, React.ReactNode> = {
    neutral: <path d={`M-30,${my} H30`} fill="none" {...L} />,
    closed: <path d={`M-34,${my - 4} Q0,${my + 12} 34,${my - 4}`} fill="none" {...L} />,
    open: <path d={`M-30,${my - 2} Q0,${my - 10} 30,${my - 2} Q0,${my + 26} -30,${my - 2}Z`} fill="#6b2a22" {...L} />,
    wide: <path d={`M-46,${my - 8} Q0,${my - 14} 46,${my - 8} Q0,${my + 52} -46,${my - 8}Z`} fill="#6b2a22" {...L} />,
    round: <ellipse cx={0} cy={my + 10} rx={20} ry={27} fill="#6b2a22" {...L} />,
    teeth: <g><path d={`M-44,${my - 8} Q0,${my - 4} 44,${my - 8} Q0,${my + 44} -44,${my - 8}Z`} fill="#6b2a22" {...L} />
      <path d={`M-38,${my - 6} Q0,${my - 2} 38,${my - 6} L30,${my + 6} Q0,${my + 10} -30,${my + 6}Z`} fill="#fff" /></g>,
  };
  return <g transform={`translate(${mx},0) scale(${k},1)`}>{el[m]}</g>;
};
const Neck: React.FC<{ S: HeadSpec; dx?: number }> = ({ S, dx = 0 }) => (
  <g transform={`translate(${dx},0)`}>
    <path d={`M${-S.neckW},90 L${-S.neckW + 4},-150 L${S.neckW - 4},-150 L${S.neckW},90Z`} fill={S.skin} {...LINE} />
    <path d={`M${-S.neckW + 6},-60 Q0,-20 ${S.neckW - 6},-60 L${S.neckW - 6},-150 L${-S.neckW + 6},-150Z`} fill={S.shade} />
  </g>
);

/** 3/4 view facing +x: near eye full, far eye narrowed, nose breaks the far cheek line, one ear */
const HeadThree: React.FC<HeadProps> = ({ spec: S, expr = "neutral", mouth, look = 0, lookY = 0, blink = 0, tilt = 0, neck = false, id, cry }) => {
  const T = S.three!, E = EXPR[expr], lid = Math.max(E.lid, blink), m = mouth ?? E.mouth;
  const [[x1, r1], [x2, r2]] = T.eyes;
  return (
    <g transform={`rotate(${tilt},0,-60)`}>
      {neck && <Neck S={S} dx={-12} />}
      {S.hairBack && <path d={S.hairBack} transform={`translate(${T.hairDx - 22},0)`} fill={S.hair} {...LINE} />}
      <ellipse cx={T.ear[0]} cy={T.ear[1]} rx={S.ears[2]} ry={S.ears[3]} fill={S.skin} {...LINE} />
      <path d={T.face} fill={S.skin} {...LINE} />
      <path d={T.face} fill="none" {...LINE} />
      {T.lines && <path d={T.lines} fill="none" stroke={S.shade} strokeWidth={6} strokeLinecap="round" />}
      <path d={S.hairFront} transform={`translate(${T.hairDx},0) scale(0.94,1)`} fill={S.hair} {...LINE} />
      {S.hairLines && <path d={S.hairLines} transform={`translate(${T.hairDx},0) scale(0.94,1)`} fill="none" stroke="#5a4a44" strokeWidth={5} strokeLinecap="round" opacity={0.8} />}
      <Eye id={`${id}e0`} ex={x1} ey={S.eyeY} rx={r1} lid={lid} pupil={E.pupil} px={8 + look * 16} py={lookY * 12 + 2} brow={E.brow} side={-1} browCol={S.brow} shade={S.shade} bd={S.browDrop} bw={S.browW} />
      <Eye id={`${id}e1`} ex={x2} ey={S.eyeY} rx={r2} lid={lid} pupil={E.pupil * 0.85} px={10 + look * 12} py={lookY * 12 + 2} brow={E.brow} side={1} browCol={S.brow} shade={S.shade} bd={S.browDrop} bw={S.browW} />
      {cry !== undefined && cry >= 0 && <><Weep id={`${id}w0`} ex={x1} ey={S.eyeY} rx={r1} a={cry} side={-1} lid={lid} /><Weep id={`${id}w1`} ex={x2} ey={S.eyeY} rx={r2} a={cry} side={1} lid={lid} /></>}
      <path d={T.nose} fill="none" {...LINE} strokeWidth={7} />
      <MouthShape m={m} mx={T.mouthX} my={S.mouthY} k={0.85} />
      {S.moustache && <path d={S.moustache} transform={`translate(${T.mouthX},0) scale(0.88,1)`} fill={S.hair} {...LINE} strokeWidth={7} />}
      {S.top?.three}
    </g>
  );
};

/** profile facing +x: one eye at the front, ear mid-head, hair over the back, half-width mouth */
const HeadSide: React.FC<HeadProps> = ({ spec: S, expr = "neutral", mouth, lookY = 0, blink = 0, tilt = 0, neck = false, id }) => {
  const P = S.side!, E = EXPR[expr], lid = Math.max(E.lid, blink), m = mouth ?? E.mouth;
  return (
    <g transform={`rotate(${tilt},0,-60)`}>
      {/* FG profile neck: wide, under the back half of the head; nape continues the skull, throat slants from under the chin to the collar */}
      {neck && <path d="M-104,90 L-122,-250 L34,-140 C50,-80 58,-10 62,90 Z" fill={S.skin} {...LINE} />}
      {neck && <path d="M-70,-150 L34,-140 C40,-118 44,-100 47,-86 Q-10,-80 -70,-118 Z" fill={S.shade} opacity={0.5} />}
      <path d={P.face} fill={S.skin} {...LINE} />
      <path d={P.hair} fill={S.hair} {...LINE} />
      <ellipse cx={P.ear[0]} cy={P.ear[1]} rx={S.ears[2] - 4} ry={S.ears[3] - 12} fill={S.skin} {...LINE} />
      <path d={`M${P.ear[0] - 8},${P.ear[1] - 26} q14,10 4,36`} fill="none" {...LINE} strokeWidth={5} />
      <Eye id={`${id}e1`} ex={P.eyeX} ey={S.eyeY} rx={34} lid={lid} pupil={E.pupil} px={20} py={lookY * 12 + 2} brow={E.brow} side={1} browCol={S.brow} shade={S.shade} bd={S.browDrop} bw={S.browW} />
      <MouthShape m={m} mx={P.mouthX} my={S.mouthY} k={0.5} />
      <path d={P.moustache} fill={S.hair} {...LINE} strokeWidth={7} />
      {S.top?.side}
    </g>
  );
};

/** wide-eye face style:
 *  eyes ~0.3 face width each, half as tall, heavy black top lid, grey iris ~1/4 eye width with a dot pupil; two long thin
 *  nose lines with outward hooks; a short flat mouth with down-turned ends or a black oval when talking; no ears. */
const SvFront: React.FC<HeadProps> = ({ spec: S, expr = "neutral", mouth, look = 0, lookY = 0, blink = 0, tilt = 0, turn = 0, id }) => {
  const E = EXPR[expr], m = mouth ?? E.mouth, fx = turn * 34, ink = "#141414", sv = S.sv!;
  const lid = Math.max(expr === "deadpan" ? 0.28 : expr === "surprised" ? 0 : 0.1, blink);
  const eye = (side: -1 | 1) => {
    const ex = side * (S.eyeX + 10) * (1 - Math.abs(turn) * 0.12) + fx, rx = 50 * (side === Math.sign(turn) ? 1 : 1 - Math.abs(turn) * 0.35), ry = 30, cid = `${id}sv${side}`;
    const ly = -ry - 2 + (2 * ry + 4) * lid, [bi, bo] = E.brow;
    return <g key={side}>
      <g transform={`translate(${ex},${S.eyeY})`}>
        <clipPath id={cid}><ellipse rx={rx} ry={ry} /></clipPath>
        <ellipse rx={rx} ry={ry} fill="#fff" />
        <g clipPath={`url(#${cid})`}>
          <circle cx={look * 22 + turn * 10} cy={lookY * 10 + 1} r={13} fill={sv.iris ?? "#9ba3a7"} stroke="#3a3f42" strokeWidth={3} />
          <circle cx={look * 22 + turn * 10} cy={lookY * 10 + 1} r={5} fill={ink} />
          {lid > 0.02 && <path d={`M${-rx - 4},${-ry - 6} H${rx + 4} V${ly} Q0,${ly + 6} ${-rx - 4},${ly} Z`} fill={S.skin} />}
          {lid > 0.02 && <path d={`M${-rx - 4},${ly} Q0,${ly + 6} ${rx + 4},${ly}`} fill="none" stroke={ink} strokeWidth={8} />}
        </g>
        <ellipse rx={rx} ry={ry} fill="none" stroke={ink} strokeWidth={6} />
        <path d={`M${-rx - 2},${-2} Q${-rx + 6},${-ry - 3} 0,${-ry - 2} Q${rx - 6},${-ry - 3} ${rx + 2},${-2}`} fill="none" stroke={ink} strokeWidth={10} strokeLinecap="round" />
        {sv.bags && <path d={`M${-rx * 0.8},${ry + 12} Q0,${ry + 20} ${rx * 0.8},${ry + 12}`} fill="none" stroke={S.shade} strokeWidth={5} strokeLinecap="round" />}
      </g>
      {!sv.noBrow && <path d={`M${ex - side * 44},${S.eyeY - 50 + bi * 0.6} L${ex + side * 46},${S.eyeY - 54 + bo * 0.6}`} fill="none" stroke={S.brow} strokeWidth={S.browW ?? 9} strokeLinecap="round" />}
    </g>;
  };
  const nx = fx * 1.2, y0 = S.eyeY + 8, y1 = S.eyeY + (S.noseLen ?? 104);
  const nose = <g fill="none" stroke={ink} strokeWidth={4.5} strokeLinecap="round">
    <path d={`M${nx - 12},${y0} L${nx - 14},${y1} Q${nx - 16},${y1 + 12} ${nx - 30},${y1 + 8}`} />
    <path d={`M${nx + 12},${y0} L${nx + 14},${y1} Q${nx + 16},${y1 + 12} ${nx + 30},${y1 + 8}`} />
    <path d={`M${nx - 8},${y1 + 20} l3,0 M${nx + 8},${y1 + 20} l-3,0`} strokeWidth={5} /></g>;
  const my = S.mouthY, mx = fx * 1.1;
  const mouths: Record<Mouth, React.ReactNode> = {
    neutral: <path d={`M${mx - 38},${my + 6} Q${mx - 32},${my} ${mx - 22},${my} H${mx + 22} Q${mx + 32},${my} ${mx + 38},${my + 6}`} fill="none" stroke={ink} strokeWidth={6} strokeLinecap="round" />,
    closed: <path d={`M${mx - 36},${my + 5} Q${mx - 30},${my} ${mx - 20},${my} H${mx + 20} Q${mx + 30},${my} ${mx + 36},${my + 5}`} fill="none" stroke={ink} strokeWidth={6} strokeLinecap="round" />,
    open: <ellipse cx={mx} cy={my + 6} rx={28} ry={22} fill={ink} />,
    wide: <ellipse cx={mx} cy={my + 14} rx={40} ry={40} fill={ink} />,
    round: <ellipse cx={mx} cy={my + 10} rx={22} ry={30} fill={ink} />,
    teeth: <g><path d={`M${mx - 44},${my - 8} Q${mx},${my - 4} ${mx + 44},${my - 8} Q${mx},${my + 44} ${mx - 44},${my - 8}Z`} fill={ink} />
      <path d={`M${mx - 38},${my - 6} Q${mx},${my - 2} ${mx + 38},${my - 6} L${mx + 30},${my + 6} Q${mx},${my + 10} ${mx - 30},${my + 6}Z`} fill="#fff" /></g>,
  };
  return <g transform={`rotate(${tilt},0,-60) scale(${sv.wide ?? 1.22},1)`}>
    {S.hairBack && <path d={S.hairBack} fill={S.hair} stroke={ink} strokeWidth={9} strokeLinejoin="round" />}
    <path d={S.face} fill={S.skin} stroke={ink} strokeWidth={11} strokeLinejoin="round" />
    {S.faceLines && <path d={S.faceLines} transform={`translate(${fx * 0.6},0)`} fill="none" stroke={S.shade} strokeWidth={5} strokeLinecap="round" />}
    {eye(-1)}{eye(1)}{nose}{mouths[m]}
    <path d={S.hairFront} transform={`translate(${fx * 0.25},0)`} fill={S.hair} stroke={ink} strokeWidth={9} strokeLinejoin="round" />
    {S.top?.front && <g transform={`translate(${fx * 0.5},0)`}>{S.top.front}</g>}
  </g>;
};

const HeadFront: React.FC<HeadProps> = ({ spec: S, expr = "neutral", mouth, look = 0, lookY = 0, blink = 0, tilt = 0, turn = 0, neck = false, id, cry }) => {
  const E = EXPR[expr], m = mouth ?? E.mouth, L = { stroke: INK, strokeWidth: 8, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const fx = turn * 26; // feature shift for the fake 3/4 turn
  const lid = Math.max(E.lid, blink);
  const eye = (side: -1 | 1) => {
    const ex = side * S.eyeX + fx * (side === Math.sign(turn) ? 0.8 : 1.2), rx = 40, ry = 33, cid = `${id}e${side}`;
    const ly = -ry - 2 + (2 * ry + 4) * lid;
    const [bi, bo, bt] = E.brow;
    const bd = S.browDrop ?? 0, browIn = S.eyeY - 56 + bd + bi, browOut = S.eyeY - 52 + bd + bo + (side === 1 ? bt : 0);
    return (
      <g key={side}>
        <g transform={`translate(${ex},${S.eyeY})`}>
          <clipPath id={cid}><ellipse rx={rx} ry={ry} /></clipPath>
          <ellipse rx={rx} ry={ry} fill="#fff" />
          <circle cx={look * 18 + turn * 8} cy={lookY * 12 + 2} r={E.pupil} fill={INK} />
          <g clipPath={`url(#${cid})`}>
            <path d={`M${-rx - 4},${-ry - 6} H${rx + 4} V${ly} Q0,${ly + 7} ${-rx - 4},${ly} Z`} fill={S.shade} />
            {lid > 0.02 && <path d={`M${-rx - 4},${ly} Q0,${ly + 7} ${rx + 4},${ly}`} fill="none" stroke={INK} strokeWidth={6} />}
          </g>
          <ellipse rx={rx} ry={ry} fill="none" {...L} strokeWidth={7} />
        </g>
        <path d={`M${ex - side * 38},${browIn} Q${ex},${(browIn + browOut) / 2 - 12} ${ex + side * 42},${browOut}`} fill="none" stroke={S.brow} strokeWidth={S.browW ?? 17} strokeLinecap="round" />
      </g>
    );
  };
  const my = S.mouthY, mx = fx * 1.1;
  const mouths: Record<Mouth, React.ReactNode> = {
    neutral: <path d={`M${mx - 30},${my} H${mx + 30}`} fill="none" {...L} />,
    closed: <path d={`M${mx - 34},${my - 4} Q${mx},${my + 12} ${mx + 34},${my - 4}`} fill="none" {...L} />,
    open: <path d={`M${mx - 30},${my - 2} Q${mx},${my - 10} ${mx + 30},${my - 2} Q${mx},${my + 26} ${mx - 30},${my - 2}Z`} fill="#6b2a22" {...L} />,
    wide: <path d={`M${mx - 46},${my - 8} Q${mx},${my - 14} ${mx + 46},${my - 8} Q${mx},${my + 52} ${mx - 46},${my - 8}Z`} fill="#6b2a22" {...L} />,
    round: <ellipse cx={mx} cy={my + 10} rx={20} ry={27} fill="#6b2a22" {...L} />,
    teeth: <g><path d={`M${mx - 44},${my - 8} Q${mx},${my - 4} ${mx + 44},${my - 8} Q${mx},${my + 44} ${mx - 44},${my - 8}Z`} fill="#6b2a22" {...L} />
      <path d={`M${mx - 38},${my - 6} Q${mx},${my - 2} ${mx + 38},${my - 6} L${mx + 30},${my + 6} Q${mx},${my + 10} ${mx - 30},${my + 6}Z`} fill="#fff" /></g>,
  };
  const [ex_, ey_, erx, ery] = S.ears;
  return (
    <g transform={`rotate(${tilt},0,-60)`}>
      {/* neck: drawn long so it always reaches under the collar */}
      {neck && <path d={`M${-S.neckW},90 L${-S.neckW + 4},-150 L${S.neckW - 4},-150 L${S.neckW},90Z`} fill={S.skin} {...L} />}
      {neck && <path d={`M${-S.neckW + 6},-60 Q0,-20 ${S.neckW - 6},-60 L${S.neckW - 6},-150 L${-S.neckW + 6},-150Z`} fill={S.shade} />}
      {S.hairBack && <path d={S.hairBack} fill={S.hair} {...L} />}
      <ellipse cx={-ex_ + fx * 0.3} cy={ey_} rx={erx} ry={ery} fill={S.skin} {...L} />
      <ellipse cx={ex_ + fx * 0.3} cy={ey_} rx={erx} ry={ery} fill={S.skin} {...L} />
      <path d={S.face} fill={S.skin} {...L} />
      {/* one flat shade on the side away from the key light (key from the left) */}
      <path d={S.face} fill="none" {...L} />
      {S.faceLines && <path d={S.faceLines} transform={`translate(${fx * 0.6},0)`} fill="none" stroke={S.shade} strokeWidth={6} strokeLinecap="round" />}
      <path d={S.hairFront} fill={S.hair} {...L} />
      {S.hairLines && <path d={S.hairLines} fill="none" stroke="#5a4a44" strokeWidth={5} strokeLinecap="round" opacity={0.8} />}
      {eye(-1)}{eye(1)}
      {cry !== undefined && cry >= 0 && ([-1, 1] as const).map((sd) => <Weep key={sd} id={`${id}w${sd}`} ex={sd * S.eyeX + fx * (sd === Math.sign(turn) ? 0.8 : 1.2)} ey={S.eyeY} rx={40} a={cry} side={sd} lid={lid} />)}
      {(() => { const n = S.noseLen ?? 92; return <path d={`M${fx * 1.3 - 4},${S.eyeY + 18} Q${fx * 1.3 + 20},${S.eyeY + n - 10} ${fx * 1.3 - 10},${S.eyeY + n}`} fill="none" {...L} strokeWidth={7} />; })()}
      {mouths[m]}
      {S.moustache && <path d={S.moustache} transform={`translate(${fx * 1.2},0)`} fill={S.hair} {...L} strokeWidth={7} />}
      {S.top?.front}
    </g>
  );
};

