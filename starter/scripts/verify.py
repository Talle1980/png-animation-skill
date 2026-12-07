# Mark poses as approved on the pose sheet. usage: python scripts/verify.py LIB DATE all|id1 id2 ...
# Refuses figure poses whose facing is not set: set "faces" in src/poses/LIB.json first.
import json, sys
lib, date, ids = sys.argv[1], sys.argv[2], sys.argv[3:]
p = f"src/poses/{lib}.json"; L = json.load(open(p, encoding="utf-8"))
todo = [k for k, v in L["poses"].items() if v["faces"] != "prop"] if ids == ["all"] else ids
for k in todo:
    v = L["poses"][k]
    if v["faces"] is None: print("SKIPPED (no facing):", k); continue
    v["verified"] = date
json.dump(L, open(p, "w", encoding="utf-8"), indent=1)
print(sum(1 for v in L["poses"].values() if v.get("verified")), "verified poses in", lib)
