// Pose libraries: every body pose's neck point, sizes and facing, measured ONCE (scripts/make_poses.py) and approved
// on the pose sheet (scripts/posesheet.sh). Shots never set head offsets or flips by hand; they read them from here.
import { getInputProps } from "remotion";

export type Faces = "front" | "left" | "right" | "back" | "prop" | null;
export type Pose = { char?: string | null; w: number; h: number; neck: [number, number]; head: [number, number, number, number]; faces: Faces;
  bodyScale: number; headScale: number; fit: "height" | "head"; collar: boolean; tone: string | null; verified: string | null; tip?: [number, number] };
export type Lib = { dir: string; poses: Record<string, Pose> };

import { LIBS } from "../project";
export { LIBS };

/** draft renders (inputProps {"draft": true}) show unverified poses with a red tag instead of stopping the render */
export const isDraft = () => !!(getInputProps() as { draft?: boolean }).draft;

export const pose = (lib: string, id: string): Pose => {
  const p = LIBS[lib]?.poses[id];
  if (!p) throw new Error(`pose ${lib}/${id} does not exist`);
  return p;
};

/** place pose `id` so its real head is `hp` px tall, neck x at `x`, feet (png bottom) at `floor` */
export const geo = (p: Pose, hp: number, x: number, floor: number) => {
  const hh = p.head[3] - p.head[1], k = p.fit === "head" ? hp / hh : hp * 5.47 * p.bodyScale / p.h;
  const bw = p.head[2] - p.head[0];
  const hs = (bw > 0.9 * hh ? 1.15 * hp / 544 * 1.1 : Math.max(1.15 * hp / 544, 1.12 * bw * k / 320)) * p.headScale;
  const neck: [number, number] = [x, floor - (p.h - p.neck[1]) * k];
  return { k, bh: p.h * k, neck, hs, top: neck[1] + 140 * hs - 648 * hs };
};

/** which way the figure must face on screen: an explicit `facing`, else toward the target x */
export const wantDir = (x: number, toward?: number, facing?: "left" | "right"): 1 | -1 | 0 =>
  facing ? (facing === "right" ? 1 : -1) : toward === undefined ? 0 : toward >= x ? 1 : -1;

/** mirror the png? Only side poses flip; the result always faces `want`. Throws when a side pose has no direction given. */
export const resolveFlip = (lib: string, id: string, p: Pose, want: 1 | -1 | 0) => {
  if (p.faces !== "left" && p.faces !== "right") return false;
  if (!want) throw new Error(`pose ${lib}/${id} faces ${p.faces}: give Fig a 'toward' x (its target) or 'facing'`);
  return (p.faces === "right" ? 1 : -1) !== want;
};
