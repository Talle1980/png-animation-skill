// YOUR project: pose libraries (one per video or character set) and the cast (one head per character).
// Add a character: generate headless bodies -> scripts/cutbody.py -> scripts/make_poses.py -> design its head here -> npm run posesheet.
import React from "react";
import type { Lib } from "./kit/poses";
import type { Member } from "./kit/cast";
import { checkCast, BASE } from "./kit/cast";
import { INK } from "./kit/rig";
import demo from "./poses/demo.json";

export const LIBS: Record<string, Lib> = { demo: demo as unknown as Lib };

/** Kai, the demo hero. Signature features: messy black hair + a red headband with tails, so he reads at phone size. */
const KAI_HAIR = "M-176,-410 C-200,-560 -130,-676 0,-680 C130,-676 200,-560 176,-410 L156,-476 L128,-436 L104,-530 L52,-494 L10,-552 L-30,-496 L-92,-534 L-120,-440 L-152,-480 Z";
const HEADBAND = <g>
  <path d="M-172,-480 Q0,-512 172,-480 L170,-430 Q0,-462 -170,-430 Z" fill="#e0261d" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
  <path d="M168,-470 L250,-440 L236,-404 Z M168,-452 L232,-382 L206,-360 Z" fill="#e0261d" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
</g>;
const KAI = { ...BASE, skin: "#f1c7a0", shade: "#d9a77e", hair: "#16110e", brow: "#16110e", browW: 18, hairFront: KAI_HAIR, top: { front: HEADBAND } };

export const CAST: Record<string, Record<string, Member>> = {
  demo: {
    kai: { looks: "messy black hair, red headband with tails, red hoodie", head: KAI },
  },
};
checkCast(CAST);
