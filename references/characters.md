# Characters people recognise

The face and body together must tell the audience who it is at a glance, with the captions off.
Example: a video about Monkey D. Luffy needs the classic straw hat with the red band, the scar under his left eye, a boyish face, and a slim kid-like body in a red vest, blue shorts and sandals.

## Design the head
1. **Silhouette first:** the hair or hat outline is what reads at phone size (spiky, bun, straw hat, headband, horns).
2. **One mark:** a scar, glasses, stitches, a blindfold, a beard.
3. **Colours:** skin, hair, eyes and accessories in the character's own colours.
4. **Age and mood:** a kid-like round face or an adult jaw, the default expression (deadpan, grin).

Write these features in the character's `looks` in `src/project.tsx`. The head must show every one of them.

## Match the body
- Generate the body in the character's costume, colours and build, never a generic outfit.
- Make one generated "actor" per character and use the same costume in every pose, so the character doesn't change between shots.
- Head size matches the body: smaller on big muscular bodies.
- A body that came with a real face must have it fully erased. No real face ever shows.

## Rules the kit enforces
- Every pose names its character (`char`), and `Fig` puts that character's own head on it.
- `Fig` refuses a head that belongs to another character. Story variants (a powered-up form, a disguise) go under the same character's `variants`.
- The cast refuses two characters with the same face.
- Back poses automatically get the back of that character's hair.

## Approve before building
Run the pose sheet (`npm run posesheet -- <lib>`) and show it to whoever approves the video. Check that every character is recognisable, every head sits in its collar, and every side pose faces the red dot. Only then animate shots.
