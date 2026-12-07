# Pose sheet for a pose library: renders every figure pose (one per frame) and tiles them up to 8 x 4 per sheet.
# Approve a pose ONCE here (its own character's head sits in the collar, the right copy faces the red dot), then:
#   python scripts/verify.py LIB DATE all|id1 id2 ...
# usage (from starter/): python scripts/posesheet.py LIB   -> out/LIB_sheet_N.png   (needs Pillow)
import json, os, shutil, subprocess, sys
from PIL import Image
lib = sys.argv[1]; tmp = f"out/{lib}_frames"; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
subprocess.run(f'npx remotion render src/index.ts PoseSheet {tmp} --sequence --image-format=png --scale=0.25 --props={json.dumps(json.dumps({"lib": lib}))} --log=error', shell=True, check=True)
ims = [Image.open(os.path.join(tmp, f)).convert("RGB") for f in sorted(os.listdir(tmp))]; w, h = ims[0].size
for s in range(0, len(ims), 32):
    part = ims[s:s + 32]; cols = min(8, len(part)); rows = (len(part) + 7) // 8
    S = Image.new("RGB", (w * cols, h * rows), (60, 60, 60))
    for i, im in enumerate(part): S.paste(im, ((i % 8) * w, (i // 8) * h))
    p = f"out/{lib}_sheet_{s // 32 + 1}.png"; S.save(p); print("POSE SHEET:", p)
