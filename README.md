<div align="center">

# 🎬 PNG Animation Skill

**Make PNG-animation Shorts with Claude: cartoon heads on real photo bodies, in real places.**

A Claude Code skill plus a ready-to-render Remotion starter. Tell Claude what your video is about, and it scripts it, plans it shot by shot, builds the characters and animates them.

[![Subscribe on YouTube](https://img.shields.io/badge/YouTube-Subscribe-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://www.youtube.com/channel/UCgDMLAv68Iww6yEO2TroZfA?sub_confirmation=1)

<table>
<tr>
<td align="center"><img src="assets/honey-badger.gif" width="250" alt="Honey Badger Short: a masked intruder runs from a growling honey badger" /><br/><b>Honey Badger</b></td>
<td align="center"><img src="assets/one-punch-man.gif" width="250" alt="One Punch Man Short: Saitama faces a monster on a ruined street" /><br/><b>One Punch Man</b></td>
</tr>
</table>

<sub>Made with this skill, from my channel.</sub>

</div>

---

## ✨ What you get

- **A skill (`SKILL.md`)** that teaches Claude the whole workflow: script → voice → bodies → heads → pose sheet → shots → sound → final check.
- **A Remotion starter (`starter/`)** with a working demo you can render in two commands.
- **Characters people recognise:** every character gets its own cartoon head, built from its signature features (hat, hair, scars, colours).
- **No more "head fell off the collar":** each pose's neck point is measured once and approved once on a pose sheet, then used everywhere.
- **No more characters facing the wrong way:** you say what a figure acts on (`toward={x}`), and every pose turns to it by itself.
- **Guard rails:** a render stops if it uses an unapproved pose, a side pose with no target, or the wrong character's face.
- **Engagement rules** from studying top cut-out Shorts frame by frame: hooks, pacing, reveal transitions, humour types and sound.

## 🚀 Install the skill

Clone it into your Claude Code skills folder:

```bash
git clone https://github.com/Talle1980/png-animation-skill ~/.claude/skills/png-animation
```

Then ask Claude something like:

> Use the PNG animation skill: make a 40-second Short "Sherlock Holmes Is Weirder Than You Thought".

## 🎞️ Render the demo

You need Node 18+ and Python 3 with Pillow.

```bash
cd starter
npm install
npm run studio      # preview in the browser
npm run demo        # renders out/demo.mp4
```

## 🧩 How a character is made

| Step | Command |
|---|---|
| 1. Generate full-body costume photos on a grey backdrop, one per pose | any image model (FLUX, Gemini…) |
| 2. Cut each body out, erase the head, measure the neck | `python scripts/cutbody.py in.png public/<lib>/b/<id>.png` |
| 3. Build the pose library | `python scripts/make_poses.py bodies.json <lib>/b <lib>` |
| 4. Design the character's head | edit `src/project.tsx` |
| 5. Approve every pose on the pose sheet | `npm run posesheet -- <lib>` then `python scripts/verify.py <lib> <date> all` |
| 6. Animate | `<Fig lib="<lib>" id="punch" toward={enemyX} … />` |

<img src="assets/posesheet.png" width="400" alt="Pose sheet: Kai standing, and Kai's punch turned toward the red target dot" />

`cutbody.py` uses the IS-Net model (`isnet-general-use.onnx` from [DIS](https://github.com/xuebinqin/DIS)). Put it in `starter/models/` or point the `ISNET_MODEL` environment variable to it.

## 📚 Inside

```
SKILL.md                    the skill Claude reads
references/
  engagement.md             hooks, pacing, transitions, humour, captions, sound
  characters.md             how to design recognisable characters
  known-failures.md         the checklist to run before every render
starter/
  src/kit/                  head rig, camera helpers, Fig, pose library, cast, pose sheet
  src/project.tsx           your pose libraries and character heads
  src/demo/Demo.tsx         the demo video
  scripts/                  cutbody, make_poses, posesheet, verify, check
```

---

<div align="center">

## ❤️ Subscribe

**This skill is shown and used in my videos.** If it helps you, subscribe to the channel to see what it can make and to get new tips:

[![Subscribe on YouTube](https://img.shields.io/badge/YouTube-Subscribe%20to%20the%20channel-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://www.youtube.com/channel/UCgDMLAv68Iww6yEO2TroZfA?sub_confirmation=1)

https://www.youtube.com/channel/UCgDMLAv68Iww6yEO2TroZfA

</div>

---

MIT License. The demo character and pictures are AI-generated. If you make videos about existing characters, you're responsible for how you use them.
