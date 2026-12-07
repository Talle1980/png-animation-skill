# Known failures: check before every render

These mistakes came back again and again in real productions until they were made into rules. Go through the list before each render and before sending a cut. When someone corrects something new, add one line here the same day.

## Heads
- [ ] Every head sits on its collar: chin in the neck hole, no throat, no gap, not too high, not off to the side. Check side views separately from front views, and check frames DURING fast motion, not only at rest.
- [ ] Every new or changed pose went through the pose sheet and `verify.py`, and `python scripts/check.py <video>` passes.
- [ ] Every character has its OWN head that resembles them, on a body with their costume and build.
- [ ] Head size matches the body. No real face shows anywhere (check generated bodies that came with a head).
- [ ] The head faces the way the body faces, and the pupils look toward the action.

## Bodies and motion
- [ ] Figures use the kit's `Fig` with `toward=`, never a hand-set mirror flip. In EVERY pose of a move (wind-up, punch, run) the body faces its target.
- [ ] Collar openings show no grey backdrop. Fill them with the undershirt colour.
- [ ] Fighters face each other, hits visibly connect, and the hit body reacts.
- [ ] Runs use two real frames, arms opposite legs, one shared scale. Feet are on the floor with a contact shadow.
- [ ] Each caption line has a visible action. No still slideshow.
- [ ] Big creatures stand BEHIND the small character, facing the camera, looking down, much bigger.

## Story
- [ ] Show actions, don't label them: no word tags on screen except the captions.
- [ ] One shot per action in a sentence with several actions.
- [ ] The ending is what was asked for. By default, end on the last word.

## Sound
- [ ] Music bed the whole way, a whoosh on cuts, a strong hit on the hook and on key beats.
- [ ] −14 LUFS, true peak below −1 dBTP. The voice is never time-stretched.

## Text
- [ ] Sign and board text fits inside the sign. Certificates and cards are fully inside the frame.
