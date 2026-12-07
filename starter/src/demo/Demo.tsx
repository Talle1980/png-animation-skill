// 3.5 s demo of the method. Shot 1 (hook): the hero does his signature move at the camera side: pose snap, impact flash,
// shake, snap zoom. A whip with motion blur. Shot 2: the camera is on the other side and a rival walks in from the left;
// the SAME punch pose turns to face the new target by itself (toward=), no hand-set flip. One-word captions throughout.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Cam, Bg, Flash, lin, pun, shake, pop, pick } from "../kit/stage";
import { Fig } from "../kit/Fig";

export const DEMO_FRAMES = 105;
const WORDS: [number, string][] = [[0, "KAI"], [8, "IS"], [13, "WEIRDER"], [26, "THAN"], [33, "YOU"], [39, "THOUGHT"], [52, "HE"], [60, "PUNCHES"], [74, "WHOEVER"], [88, "SHOWS UP"]];

/** one word at a time, bold red with a white outline, centre-low, popping in */
const OneWord: React.FC<{ f: number }> = ({ f }) => { const w = pick(f, WORDS), s = pick(f, WORDS.map(([a]) => [a, a] as [number, number]));
  const k = f - s < 3 ? 1.25 - 0.25 * ((f - s) / 3) : 1;
  return <div style={{ position: "absolute", left: 0, right: 0, top: 1330, textAlign: "center", fontFamily: "'Arial Black', sans-serif", fontSize: 96, color: "#e0261d",
    WebkitTextStroke: "14px #fff", paintOrder: "stroke fill", transform: `scale(${k})` }}>{w}</div>; };

const CUT = 50, HIT = 18, HIT2 = 76;
export const Demo: React.FC = () => {
  const f = useCurrentFrame(), l = f - CUT;
  const whip = f > CUT - 5 && f < CUT + 4 ? 26 - Math.abs(f - CUT) * 6 : 0;
  const target = 60 + 260 * Math.min(1, Math.max(0, l / 14)); // the target slides in from the left edge
  return <AbsoluteFill style={{ background: "#000" }}>
    {f < CUT ? (
      // HOOK: he stands, snaps into the punch toward the camera side; impact flash, shake, snap zoom on his face
      <Cam z={lin(f, 0, CUT, 1, 1.08) * pun(f, HIT, 1, 1.22)} o={[470, 760]} dx={shake(f, HIT, 30)} dy={shake(f, HIT + 1, 16)} blur={whip}>
        <Bg src="demo/s/street.jpg" filter="brightness(0.85)" />
        <Fig f={f} lib="demo" id={f < 14 ? "kai_stand" : "kai_punch"} hp={190} x={430} floor={1760} uid="h" toward={1000}
          expr={f < 14 ? "neutral" : "evil"} mouth={f < 14 ? "closed" : "teeth"} rig={pop(f, 14)} />
        <Flash a={f - HIT} />
      </Cam>
    ) : (
      // SHOT 2: reverse angle; a red target dot (stand-in for a rival) slides in from the left, Kai turns and punches it
      <Cam z={lin(l, 0, 55, 1.04, 1.1) * pun(f, HIT2, 1, 1.12)} o={[620, 900]} dx={shake(f, HIT2, 24)} blur={whip}>
        <Bg src="demo/s/street.jpg" filter="brightness(0.8) hue-rotate(-12deg)" />
        <div style={{ position: "absolute", left: target - 60, top: 900, width: 120, height: 120, borderRadius: 60, background: "#e0261d", border: "10px solid #fff", boxShadow: "0 0 40px #e0261d" }} />
        <Fig f={f} lib="demo" id={f < HIT2 - 4 ? "kai_stand" : "kai_punch"} hp={200} x={700} floor={1800} uid="s2" toward={target}
          expr={f < HIT2 - 4 ? "deadpan" : "evil"} mouth={f < HIT2 - 4 ? "neutral" : "teeth"} rig={pop(f, HIT2 - 4)} />
        <Flash a={f - HIT2} />
      </Cam>
    )}
    <OneWord f={f} />
  </AbsoluteFill>;
};
