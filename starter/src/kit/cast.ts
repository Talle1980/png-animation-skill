// The cast: every character gets its OWN cartoon head, designed to be recognised at a glance
// (e.g. Luffy = straw hat with red band, scar under the left eye, boyish face).
// Each pose in a library names its character (`char`); Fig puts that character's head on it and refuses any other character's head.
import React from "react";
import type { HeadSpec } from "./rig";
import { INK } from "./rig";
import { CAST } from "../project";
export { CAST };

export type Member = {
  /** the signature features the head MUST show (hair silhouette, hat, scar, colours…), so the audience knows who it is */
  looks: string;
  head: HeadSpec; back?: HeadSpec;
  /** story variants of the same character (powered-up form, disguise, with headphones) */
  variants?: HeadSpec[];
};

/** the plain egg face every head starts from */
export const FACE = "M-160,-420 C-160,-590 -92,-648 0,-648 C92,-648 160,-590 160,-420 L160,-300 C160,-176 92,-104 0,-104 C-92,-104 -160,-176 -160,-300 Z";
/** base head: copy it and change hair, colours and `top` (hats, scars, glasses) per character */
export const BASE: HeadSpec = {
  skin: "#f6d3b3", shade: "#e2b48f", hair: "#f6d3b3", brow: "#3a2a20", neckW: 100, face: FACE, hairFront: "M0,-648 Z",
  ears: [160, -350, 26, 48], eyeY: -380, eyeX: 64, mouthY: -190, noseLen: 56, browW: 12,
};

/** back of a head: the face egg filled with hair colour; used for back poses when no back head is drawn */
export const backOf = (s: HeadSpec): HeadSpec => ({ ...s, top: { front: React.createElement("g", null,
  React.createElement("path", { d: FACE, fill: s.hair }), React.createElement("path", { d: FACE, fill: "none", stroke: INK, strokeWidth: 8 })) } });

/** every head this character may wear */
export const headsOf = (m: Member) => [m.head, ...(m.back ? [m.back] : []), ...(m.variants ?? [])];

/** the head key fields: two characters with the same values here look like the same person */
const look = (s: HeadSpec) => JSON.stringify([s.skin, s.hair, s.hairBack, s.hairFront, s.brow, s.ears]);

/** checked once at load: no two characters of a cast may share a face */
export const checkCast = (cast: Record<string, Record<string, Member>>) => {
  for (const [lib, c] of Object.entries(cast)) {
    const seen = new Map<string, string>();
    for (const [who, m] of Object.entries(c)) {
      const k = look(m.head);
      if (seen.has(k)) throw new Error(`cast ${lib}: ${who} has the same face as ${seen.get(k)}; every character needs its own head`);
      seen.set(k, who);
    }
  }
};
