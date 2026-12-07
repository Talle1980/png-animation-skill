// Pose sheet: one figure pose per frame, to approve a pose library once (python scripts/posesheet.py LIB).
// Left: the png as it is, labelled with its recorded facing. Right: the same pose told to face the red target dot.
// Each figure wears its own character's head (src/project.tsx): check it is recognisably that character.
// If the right figure turns AWAY from the dot, the recorded facing is wrong. Check the head sits in the collar in both.
import React from "react";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";
import { LIBS } from "./poses";
import { Fig } from "./Fig";

export const sheetLib = () => ((getInputProps() as { lib?: string }).lib ?? Object.keys(LIBS)[0]);
export const figures = (lib: string) => Object.keys(LIBS[lib].poses).filter((k) => LIBS[lib].poses[k].faces !== "prop");

export const PoseSheet: React.FC = () => {
  const lib = sheetLib(), k = useCurrentFrame(), id = figures(lib)[k], p = LIBS[lib].poses[id];
  const side = p.faces === "left" || p.faces === "right";
  return <AbsoluteFill style={{ background: "#9a9a9a" }}>
    <Fig f={0} lib={lib} id={id} hp={190} x={270} floor={1820} uid={`ps${k}a`} expr="neutral" mouth="closed" shadow={false} fit facing={side ? (p.faces as "left" | "right") : undefined} />
    {side && <><Fig f={0} lib={lib} id={id} hp={190} x={790} floor={1820} uid={`ps${k}b`} expr="neutral" mouth="closed" shadow={false} fit toward={1060} />
      <div style={{ position: "absolute", left: 1030, top: 1000, width: 40, height: 40, borderRadius: 20, background: "#e00" }} /></>}
    <div style={{ position: "absolute", left: 20, top: 16, fontSize: 64, fontWeight: 700, color: "#ff0", textShadow: "0 0 8px #000" }}>{id} · {p.char ?? "NO CHARACTER"}</div>
    <div style={{ position: "absolute", left: 20, top: 96, fontSize: 52, fontWeight: 700, color: p.faces ? "#fff" : "#f33", textShadow: "0 0 8px #000" }}>faces: {p.faces ?? "NOT SET"} · {p.verified ? `ok ${p.verified}` : "unverified"}</div>
  </AbsoluteFill>;
};
