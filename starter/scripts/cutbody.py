# Cut a generated body out of its studio backdrop (IS-Net), find the real head (the topmost skin/hair blob above the
# collar), erase it, and save the cut-out + its neck point and real head size so the cartoon head can cover it.
# usage: python scripts/cutbody.py <in.png> <out.png> [--hair] [--nohead]   (--hair: dark hair counts as head; --nohead: prop, keep everything)
# writes <out>.json: {w, h, neck:[x,y] (collar centre, png px), head:[x0,y0,x1,y1] (real head box, png px)}
import sys, json
import numpy as np, onnxruntime as ort
from PIL import Image
from scipy_free_label import label  # noqa: E402  (tiny flood-fill labeller next to this file)
src, out = sys.argv[1], sys.argv[2]
hair = "--hair" in sys.argv
im = Image.open(src).convert("RGB")
x = np.asarray(im.resize((1024, 1024), Image.BILINEAR), np.float32) / 255.0 - 0.5
import os  # model: https://github.com/xuebinqin/DIS (isnet-general-use.onnx), path in ISNET_MODEL or models/isnet-general-use.onnx
sess = ort.InferenceSession(os.environ.get("ISNET_MODEL", os.path.join(os.path.dirname(__file__), "..", "models", "isnet-general-use.onnx")), providers=["CPUExecutionProvider"])
p = sess.run(None, {"input_image": x.transpose(2, 0, 1)[None]})[0][0, 0]
p = (p - p.min()) / (p.max() - p.min() + 1e-9)
a = np.asarray(Image.fromarray((p * 255).astype(np.uint8)).resize(im.size, Image.BILINEAR)).astype(np.float32)
a = np.clip((a - 40) * 255 / 175, 0, 255)  # firm edge, drop faint halo
rgb = np.asarray(im).astype(np.float32) / 255
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
mx, mn = rgb.max(-1), rgb.min(-1); sat = (mx - mn) / (mx + 1e-6)
hue = np.zeros_like(mx); d = mx - mn + 1e-6
hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
skin = (a > 128) & (hue < 32) & (sat > 0.12) & (sat < 0.62) & (mx > 0.3) & (r > b + 0.06)
if hair:
    skin |= (a > 128) & (mx < 0.22)
H, W = skin.shape
if "--nohead" in sys.argv:  # props (a hand): just the cut-out
    ys2, xs2 = np.nonzero(a > 8)
    cx0, cy0, cx1, cy1 = xs2.min(), ys2.min(), xs2.max() + 1, ys2.max() + 1
    Image.fromarray(np.dstack([np.asarray(im), a.astype(np.uint8)])[cy0:cy1, cx0:cx1], "RGBA").save(out)
    json.dump({"w": int(cx1 - cx0), "h": int(cy1 - cy0)}, open(out.rsplit(".", 1)[0] + ".json", "w"))
    sys.exit(print(out))
nk = next((v for v in sys.argv if v.startswith("--neck=")), None)  # --neck=x,y,headW (src px): body made headless, keep it all
if nk:
    nx, ny, hw0 = map(int, nk[7:].split(","))
    ys2, xs2 = np.nonzero(a > 8); cx0, cx1, cy1 = xs2.min(), xs2.max() + 1, ys2.max() + 1
    cy0 = min(ys2.min(), int(ny - 1.3 * hw0))
    Image.fromarray(np.dstack([np.asarray(im), a.astype(np.uint8)])[cy0:cy1, cx0:cx1], "RGBA").save(out)
    info = {"w": int(cx1 - cx0), "h": int(cy1 - cy0), "neck": [nx - int(cx0), ny - int(cy0)],
            "head": [int(nx - hw0 / 2 - cx0), int(ny - 1.3 * hw0 - cy0), int(nx + hw0 / 2 - cx0), ny - int(cy0)]}
    json.dump(info, open(out.rsplit(".", 1)[0] + ".json", "w")); sys.exit(print(out, info))
box = next((v for v in sys.argv if v.startswith("--box=")), None)  # --box=x0,y0,x1,y1,collarY (png px): hand-set head, for dark clothes
if box:
    x0, y0, x1, fy1, y1 = map(int, box[6:].split(",")); neck_x = (x0 + x1) / 2
    a[:y1, x0:x1] = 0
    ys2, xs2 = np.nonzero(a > 8); cx0, cy0, cx1, cy1 = xs2.min(), min(ys2.min(), y0), xs2.max() + 1, ys2.max() + 1
    Image.fromarray(np.dstack([np.asarray(im), a.astype(np.uint8)])[cy0:cy1, cx0:cx1], "RGBA").save(out)
    info = {"w": int(cx1 - cx0), "h": int(cy1 - cy0), "neck": [round(neck_x - cx0, 1), int(y1 - cy0)], "head": [int(x0 - cx0), int(y0 - cy0), int(x1 - cx0), int(fy1 - cy0)]}
    json.dump(info, open(out.rsplit(".", 1)[0] + ".json", "w")); sys.exit(print(out, info))
top = int(H * 0.55)
lab, n = label(skin[:top])
blobs = []
for k in range(1, n + 1):
    ys, xs = np.nonzero(lab == k)
    if len(ys) >= 0.0015 * H * W:
        blobs.append((ys.min(), len(ys), ys.max(), xs.min(), xs.max(), k))
assert blobs, "no head found"
# the head is the BIGGEST blob near the top (a raised hand can poke higher than the head but is smaller)
t = min(bl[0] for bl in blobs)
y0, _, y1, x0, x1, k = max((bl for bl in blobs if bl[0] <= t + 0.06 * H), key=lambda bl: bl[1])
m = lab == k
# stop the blob at the shoulders (dark hair can merge into a dark shirt): first row 1.45x wider than the head
rw = m.sum(1); ref = rw[y0: y0 + int(0.06 * H)].max()
wide = np.nonzero(rw[y0 + int(0.06 * H):] > 1.45 * ref)[0]
if len(wide):
    y1 = min(y1, y0 + int(0.06 * H) + int(wide[0])); m[y1 + 1:] = False
ys, xs = np.nonzero(m); x0, x1 = xs.min(), xs.max()
neck_x = float(xs[ys >= y1 - 12].mean())
pad = int((x1 - x0) * 0.12)
# collar top: first row below the face middle where costume (opaque, not skin, not dark hair/beard) fills >= 35 % of the neck band;
# erasing only down to there keeps a high collar, and the cartoon chin sits on it
hw = (x1 - x0) / 2
band = slice(int(max(0, neck_x - hw * 0.9)), int(neck_x + hw * 0.9))
cloth = (a > 128) & ~skin & ~(mx < 0.22)
if "--yellow" in sys.argv:  # yellow costumes: only the yellow costume counts (beard/shadow/skin never do)
    cloth = (a > 128) & (hue >= 34) & (hue <= 62) & (sat > 0.55) & (mx > 0.45)
fy1 = y1  # face/skin box bottom: the head SIZE reference
for yy in range((y0 + y1) // 2, min(H, y1 + int(hw * 2))):
    if cloth[yy, band].mean() >= 0.35:
        y1 = yy; break
a0 = a.copy()
a[: y1 + 2, max(0, x0 - pad): x1 + pad] = 0  # erase the real head + neck down to the collar top
if "--keepcloth" in sys.argv:  # shoulder pads / suit beside the neck were cut flat by the erase box: put them back (head + neck stay erased)
    xx = np.arange(W)[None, :]; rows = slice((y0 + fy1) // 2, y1 + 2)
    keep = (a0[rows] > 128) & (sat[rows] < 0.2) & (mx[rows] > 0.6) & (np.abs(xx - neck_x) > hw * 0.75)  # white pads only (raised suit cloth looked like a stiff high collar)
    a[rows] = np.where(keep, a0[rows], a[rows])
if "--keepglove" in sys.argv:  # a red-gloved hand beside the face (pointing pose) stays: put its pixels back
    glove = (a0 > 128) & ((hue >= 335) | (hue <= 12)) & (sat > 0.55) & (mx > 0.25)
    a[: y1 + 2] = np.where(glove[: y1 + 2], a0[: y1 + 2], a[: y1 + 2])
    gl, gn = label(glove[: y1 + 2])  # drop red specks of the face (lips) - keep only real glove blobs
    for k in range(1, gn + 1):
        if (gl == k).sum() < 400: a[: y1 + 2][gl == k] = 0
# close the collar opening: real neck/beard pixels just under the collar top take the row's costume colour
px = np.asarray(im).copy()
for yy in range(y1, min(H, max(fy1, y1) + int(hw * 0.4))):
    row = band.start + np.nonzero(cloth[yy, band])[0]
    if not len(row):
        continue
    med = np.median(px[yy, row].astype(np.float32), axis=0)
    nb = slice(int(max(0, neck_x - hw * 0.6)), int(neck_x + hw * 0.6))  # the opening only (the cartoon jaw covers this width)
    seg = px[yy, nb].astype(np.float32)
    hole = nb.start + np.nonzero((np.abs(seg - med).sum(-1) > 90) & (a[yy, nb] > 128))[0]
    px[yy, hole] = med
im = Image.fromarray(px)
ys2, xs2 = np.nonzero(a > 8)
cx0, cy0, cx1, cy1 = xs2.min(), ys2.min(), xs2.max() + 1, ys2.max() + 1
cy0 = min(cy0, y0)  # keep room above for the head box reference
rgba = np.dstack([np.asarray(im), a.astype(np.uint8)])[cy0:cy1, cx0:cx1]
Image.fromarray(rgba, "RGBA").save(out)
info = {"w": int(cx1 - cx0), "h": int(cy1 - cy0), "neck": [round(neck_x - cx0, 1), int(y1 - cy0)],
        "head": [int(x0 - cx0), int(y0 - cy0), int(x1 - cx0), int(fy1 - cy0)]}
json.dump(info, open(out.rsplit(".", 1)[0] + ".json", "w"))
print(out, info)
