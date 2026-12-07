# 4-connected component labelling without scipy (scipy DLLs are blocked on this PC). Two-pass union-find on runs.
import numpy as np


def label(m):
    m = np.asarray(m, bool)
    H, W = m.shape
    lab = np.zeros((H, W), np.int32)
    parent = [0]

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i
    prev = []  # runs of the previous row: (x0, x1, id)
    for y in range(H):
        row = m[y]
        if not row.any():
            prev = []
            continue
        d = np.diff(np.concatenate([[0], row.view(np.int8), [0]]))
        starts, ends = np.nonzero(d == 1)[0], np.nonzero(d == -1)[0]
        cur = []
        for s, e in zip(starts, ends):
            ids = [pid for (ps, pe, pid) in prev if ps < e and pe > s]
            if ids:
                root = min(find(i) for i in ids)
                for i in ids:
                    parent[find(i)] = root
                nid = root
            else:
                nid = len(parent); parent.append(nid)
            lab[y, s:e] = nid
            cur.append((s, e, nid))
        prev = cur
    roots = {}
    lut = np.zeros(len(parent), np.int32)
    for i in range(1, len(parent)):
        r = find(i)
        roots.setdefault(r, len(roots) + 1)
        lut[i] = roots[r]
    return lut[lab], len(roots)
