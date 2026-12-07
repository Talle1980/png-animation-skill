# Build a pose library (src/poses/<lib>.json) from a measured bodies.json, so every pose's neck point,
# sizes and facing live in ONE place. Existing entries keep their hand-set fields; new poses start unverified.
# usage: python scripts/make_poses.py BODIES.json PUBLIC_DIR LIB [EXTRA.json]
#   BODIES.json: {id: cutbody.py json}; PUBLIC_DIR: folder under public/ holding the pngs (e.g. demo/b); EXTRA: {id: {field: value}} merged on top
# Fields per pose: char (cast member in src/project.tsx) | w h neck[x,y] head[x0,y0,x1,y1] (png px) | faces: front|left|right|back|prop|null (null = not checked yet)
#   bodyScale (crouch/leap height fix) | headScale | fit: height|head (head = waist-up/lying, sized by head box)
#   collar (redraw collar behind the chin) | tone (css filter) | verified: date the pose sheet was approved, or null
import json, os, sys
bodies, pub, lib = sys.argv[1:4]
extra = json.load(open(sys.argv[4], encoding="utf-8")) if len(sys.argv) > 4 else {}
out = f"src/poses/{lib}.json"
old = json.load(open(out, encoding="utf-8"))["poses"] if os.path.exists(out) else {}
B = json.load(open(bodies, encoding="utf-8")); P = {}
for k, b in B.items():
    if "neck" not in b: P[k] = {**b, "faces": "prop"}; continue  # props (hands, cars, rocks): size only
    p = {"w": b["w"], "h": b["h"], "neck": b["neck"], "head": b["head"], "char": None, "faces": None, "bodyScale": 1, "headScale": 1,
         "fit": "height", "collar": True, "tone": None, "verified": None}
    p.update(old.get(k, {})); p.update(extra.get(k, {})); P[k] = p
json.dump({"dir": pub, "poses": P}, open(out, "w", encoding="utf-8"), indent=1)
print(f"{out}: {len(P)} poses, {sum(p['faces'] is None for p in P.values())} without facing, {sum(not p.get('verified') for p in P.values() if p['faces'] != 'prop')} figures unverified")
