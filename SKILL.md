---
name: png-animation
description: Make vertical PNG-animation Shorts (cartoon heads on real photo bodies in real places, animated by pose swaps, camera moves and layered pictures) with Remotion. Use when the user wants a PNG animation, a "paper-clip"/cut-out style Short, an explainer or story Short about a person or fictional character with a cartoon head on a photo body, or says "use the PNG animation skill".
---

# PNG Animation

A PNG animation is a 30–50 s vertical video built from still pictures: a **cartoon head** on a **headless photo body**, placed in a **real-looking place**, brought to life by **pose swaps on the beat, camera moves, sound effects and one-word captions**. No frame-by-frame drawing.

The `starter/` folder is a working Remotion project with the whole toolkit. Copy it to start a new project.

## The rules that matter most

1. **Each character gets its own recognisable head.** Never reuse one face for several characters. Design it from the character's signature features: hair or hat silhouette first, then a mark (scar, glasses, headband), then colours. The body matches too: costume, colours, build (kid-like, muscular, old). Read `references/characters.md`.
2. **Measure each pose once, approve it once, never fix it per shot.** Each body pose stores its neck point, sizes and facing in a pose library (`starter/src/poses/<lib>.json`). Shots never set head offsets or mirror flips by hand.
3. **Figures face what they act on.** A shot gives `toward={targetX}`, and every pose of a move turns to the target by itself.
4. **Something new every 0.5 s, a hook in the first 2 s.** Read `references/engagement.md` before writing the shot plan.
5. **Check before rendering.** Run `python scripts/check.py src/<Video>.tsx` and go through `references/known-failures.md`.

## Workflow (do one stage at a time and get approval before moving on)

1. **Idea and script.** About 35–50 s at roughly 4 words per second. Open with a hook line, then escalate ("First… / Even weirder… / But it gets weirder…"), and end on the last fact with no outro. Verify every fact and keep its source. Send the whole script plus a shot-by-shot plan, then wait for approval.
2. **Voice.** Use the user's own recording or a TTS take. Never time-stretch it. Transcribe it with word timestamps (e.g. faster-whisper) and key every shot to a word.
3. **Bodies.** Generate full-body photos of the character in costume on a plain grey studio backdrop, with the head removed or easy to erase. "a man with a shaved head wearing …" or "invisible man wearing …" both work. Make one picture per pose: stand, point, punch, run, sit, shrug… Cut them out with `python scripts/cutbody.py in.png public/<lib>/b/<id>.png`, which writes the neck point and real head box next to the PNG.
4. **Pose library.** Collect the JSONs into one bodies file, then run `python scripts/make_poses.py bodies.json <lib>/b <lib>`. Set `char` and `faces` (front / left / right / back / prop) for each pose.
5. **Heads.** Design each character's head in `src/project.tsx`, starting from `BASE` and adding hair, colours and `top` (hats, scars, glasses). Fill in `looks` with the features it must show.
6. **Pose sheet = cast sheet.** Run `npm run posesheet -- <lib>`. Each pose shows its own character's head. The right-hand copy must face the red dot, and the head must sit in the collar. When the user approves, run `python scripts/verify.py <lib> <date> all`. Unverified poses stop the render; pass `--props='{"draft":true}'` for drafts.
7. **Shots.** Build each shot in a React component: `<Cam>` for the push-in, snap zoom and shake, `<Bg>` for the place, `<Fig lib id hp x floor toward …/>` for each character, plus props and `<Flash>`. Swap poses on words with `pick(l, [[0,"stand"],[at(5),"punch"]])`. See `starter/src/demo/Demo.tsx`.
8. **Sound.** A music bed under the whole video (no silent gaps), one real sound per visual event, and the biggest hit in the hook. Master to −14 LUFS, true peak below −1 dBTP.
9. **Watch before sending.** Pull frames every 0.25 s into contact sheets and check the audio. Fix, re-check only the changed shots, then do one full watch on the version you send.

## Toolkit (starter/src/kit)

| File | What it does |
|---|---|
| `rig.tsx` | Flat cartoon head renderer: `HeadSpec` (hair, skin, ears, extras), expressions, mouths, front / 3/4 / side views |
| `stage.tsx` | `Cam`, `Bg`, `Flash`, `lin` (push-in), `pun` (snap zoom), `shake`, `pop` (pose-snap squash), `pick` (pose per word), `Place`/`Live` (body + head + idle breathing) |
| `poses.ts` | Pose library types, sizing maths, facing resolution |
| `Fig.tsx` | The one head-on-body figure: reads the pose library, puts on the character's own head, turns `toward` the target, redraws the collar behind the chin, refuses unverified poses and other characters' heads |
| `cast.ts` | `BASE` head, `backOf` (back of the head for back poses), and the check that no two characters share a face |
| `PoseSheet.tsx` | The approval sheet |

Scripts: `cutbody.py` (needs the IS-Net `isnet-general-use.onnx` model in `starter/models/` or `ISNET_MODEL`), `make_poses.py`, `posesheet.py`, `verify.py`, `check.py`.
