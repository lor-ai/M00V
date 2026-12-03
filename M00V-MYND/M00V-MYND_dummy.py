#!/usr/bin/env python3
"""M00V-MYND dummy cards, for testing the viewer only.

Writes M00V-MYND_data-dummy.jsonl beside this file (overwritten on every run). Nothing in it is real:
every record made here carries "dummy": true, and no tool named here has been run.
"""
import importlib.util
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("m00v_mynd_loop", HERE / "M00V-MYND_loop.py")
loop = importlib.util.module_from_spec(spec)
spec.loader.exec_module(loop)

OUT = HERE / "M00V-MYND_data-dummy.jsonl"
BASE = {"sylf": "M00V", "dummy": True}
recs: list[dict] = []


def N(id, kind, name, parent, **more):
    recs.append({"t": "NTRY", "id": id, "kind": kind, "name": name, "parent": parent, **BASE, **more})
    return id


def A(id, n, act, frm, to, parent, evidence=None):
    recs.append({"t": "ACX", "id": id, "n": n, "act": act, "from": frm, "to": to, "parent": parent, **BASE,
                 "evidence": evidence or [{"kind": "assessment", "agrees": True, "quote": "dummy"}]})
    return id


def L(id, name, acx, parent):
    recs.append({"t": "LYST", "id": id, "name": name, "acx": acx, "parent": parent, **BASE})


def E(kind, agrees, quote):
    return {"kind": kind, "agrees": agrees, "quote": quote}


# ── inside capture ──
P = "process:capture"
phone = N("dummy:capture:phone", "thing", "phone camera", P)
room = N("dummy:capture:room", "thing", "the room", P)
video = N("dummy:capture:video", "state", "walkthrough video", P)
frames = N("dummy:capture:frames", "state", "video frames", P)
a1 = A("acx:dummy:capture:1", 1, "record a walkthrough", [phone, room], [video], P)
a2 = A("acx:dummy:capture:2", 2, "pull frames from the video", [video], [frames], P)
L("lyst:dummy:capture", "video frames", [a1, a2], P)

# ── inside reconstruct: three ways from frames to a point cloud, then compared ──
P = "process:reconstruct"
fr = N("dummy:recon:frames", "state", "video frames", P)
vggt = N("dummy:recon:vggt", "process", "VGGT", P, act="frames to a point cloud in one pass")
fast = N("dummy:recon:fast3r", "process", "Fast3R", P, act="frames to a point cloud in one pass")
colm = N("dummy:recon:colmap", "process", "COLMAP", P, act="frames to a point cloud by matching and adjusting")
ca = N("dummy:recon:cloud-a", "state", "point cloud A", P)
cb = N("dummy:recon:cloud-b", "state", "point cloud B", P)
cc = N("dummy:recon:cloud-c", "state", "point cloud C", P)
agreed = N("dummy:recon:agreed", "state", "agreed point cloud", P)
r1 = A("acx:dummy:recon:1", 1, "run VGGT", [fr, vggt], [ca], P)
r2 = A("acx:dummy:recon:2", 2, "run Fast3R", [fr, fast], [cb], P)
r3 = A("acx:dummy:recon:3", 3, "run COLMAP", [fr, colm], [cc], P)
r4 = A("acx:dummy:recon:4", 4, "compare the clouds", [ca, cb, cc], [agreed], P, [
    E("neural_reconstruction", True, "cloud A: room is 132 x 156 in"),
    E("neural_reconstruction", False, "cloud B: room is 139 x 156 in"),
    E("photogrammetry", True, "cloud C: room is 132 x 155 in")])
L("lyst:dummy:recon:vggt", "by VGGT", [r1, r4], P)
L("lyst:dummy:recon:fast3r", "by Fast3R", [r2, r4], P)
L("lyst:dummy:recon:colmap", "by COLMAP", [r3, r4], P)

# ── inside VGGT (a third level) ──
P = vggt
gpu = N("dummy:vggt:gpu", "thing", "RTX 3090", P)
wts = N("dummy:vggt:weights", "thing", "model weights", P)
vfr = N("dummy:vggt:frames", "state", "video frames", P)
env = N("dummy:vggt:env", "state", "loaded model", P)
poses = N("dummy:vggt:poses", "state", "camera poses", P)
depth = N("dummy:vggt:depth", "state", "depth maps", P)
vca = N("dummy:vggt:cloud", "state", "point cloud A", P)
v1 = A("acx:dummy:vggt:1", 1, "load the model", [gpu, wts], [env], P)
v2 = A("acx:dummy:vggt:2", 2, "run the frames through it", [env, vfr], [poses, depth], P)
v3 = A("acx:dummy:vggt:3", 3, "unproject depth into points", [poses, depth], [vca], P)
L("lyst:dummy:vggt", "point cloud A", [v1, v2, v3], P)

# ── inside segment ──
P = "process:segment"
sc = N("dummy:seg:cloud", "state", "agreed point cloud", P)
sam = N("dummy:seg:sam2", "process", "SAM2", P, act="masks from frames, carried onto the cloud")
arch = N("dummy:seg:architecture", "state", "architecture", P)
furn = N("dummy:seg:furniture", "state", "furniture", P)
items = N("dummy:seg:items", "state", "items", P)
s1 = A("acx:dummy:seg:1", 1, "split the cloud by what it is", [sc, sam], [arch, furn, items], P)

# ── inside block-out ──
P = "process:block-out"
bf = N("dummy:block:furniture", "state", "furniture", P)
fridge = N("dummy:block:fridge", "state", "fridge box", P)
shelf = N("dummy:block:shelf", "state", "shelf box", P)
chair = N("dummy:block:chair", "state", "chair box", P)
b1 = A("acx:dummy:block:1", 1, "fit a box to each piece", [bf], [fridge, shelf, chair], P)

# ── inside verify: two checks, one that agrees and one that does not ──
P = "process:verify"
vf = N("dummy:verify:fridge-box", "state", "fridge box", P)
vs = N("dummy:verify:shelf-box", "state", "shelf box", P)
tape = N("dummy:verify:tape", "thing", "tape measure", P)
fcard = N("dummy:verify:fridge-card", "state", "fridge card", P)
scard = N("dummy:verify:shelf-card", "state", "shelf card", P)
A("acx:dummy:verify:1", 1, "check the fridge width", [vf, tape], [fcard], P, [
    E("neural_reconstruction", True, "26.4 in"), E("lidar_scan", True, "27.1 in"), E("manual_measurement", True, "27 in")])
A("acx:dummy:verify:2", 2, "check the shelf depth", [vs], [scard], P, [
    E("neural_reconstruction", True, "14.2 in"), E("lidar_scan", False, "17.5 in")])

if __name__ == "__main__":
    OUT.unlink(missing_ok=True)
    loop.register_process(OUT)          # the top level: the five steps of the pipeline
    for r in recs:
        loop.put(OUT, r)
    print(f"{OUT.name}: {len(loop.load(OUT))} records")
