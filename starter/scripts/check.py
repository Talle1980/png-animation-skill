# Pre-render check for a video file: every pose it uses must be in a pose library, have its facing set and be verified,
# have a character (so it wears that character's own head, src/project.tsx), and the video must use the shared kit Fig (src/kit/Fig.tsx), not its own copy. Exit code 1 = do not render.
# usage: python scripts/check.py src/<Video>.tsx
import json, re, sys, glob, os
src = open(sys.argv[1], encoding="utf-8").read(); bad = []
if re.search(r"^const Fig\b", src, re.M): bad.append("defines its own Fig: import { Fig } from src/kit/Fig instead")
libs = {os.path.basename(p)[:-5]: json.load(open(p, encoding="utf-8"))["poses"] for p in glob.glob("src/poses/*.json")}
used = set(re.findall(r'lib="(\w+)"', src)) | set(re.findall(r'\bLIB\s*=\s*"(\w+)"', src))
if not used: bad.append('no lib="..." found: figures must come from a pose library')
for lib in used:
    if lib not in libs: bad.append(f"unknown pose library {lib}"); continue
    for k in sorted(set(re.findall(r'"(\w+)"', src)) & set(libs[lib])):
        p = libs[lib][k]
        if p["faces"] == "prop": continue
        if p["faces"] is None: bad.append(f"{lib}/{k}: facing not set")
        if not p.get("char"): bad.append(f"{lib}/{k}: no character (its own head) set")
        if not p.get("verified"): bad.append(f"{lib}/{k}: not verified on the pose sheet")
print("KIT CHECK", "OK" if not bad else "FAILED"); [print("  -", b) for b in bad]
sys.exit(1 if bad else 0)
