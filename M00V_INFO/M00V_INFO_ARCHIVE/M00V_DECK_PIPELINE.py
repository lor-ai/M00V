#!/usr/bin/env python3
"""M00V spatial pipeline: video/photos → Cards with geometry via multiple methods.

Each stage runs N independent methods on the same input. Results are written as
evidence on MYND Cards. Convergence across methods IS the confidence score —
the existing score() function handles that automatically.

Usage:
    python pipeline.py run photos/kitchen/          # run all methods on a directory of photos
    python pipeline.py run video.mp4                # run all methods on a video
    python pipeline.py run photos/ --methods vggt   # run only VGGT
    python pipeline.py status                       # show what's been run, what hasn't
    python pipeline.py cards                        # show current Cards with scores
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import subprocess
import sys
import tempfile
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Callable

# import from the MYND loop — one source of truth for primitives
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from importlib import import_module
loop = import_module("M00V-MYND_loop")
put, load, tick, score, slug = loop.put, loop.load, loop.tick, loop.score, loop.slug

MYND = Path(os.environ.get("M00V_MYND", HERE / "M00V-MYND_data.jsonl"))
SYLF = "M00V"

# ── method registry ─────────────────────────────────────────────────────────

@dataclass
class Method:
    """One tool/model that can run a pipeline stage."""
    name: str
    stage: str           # reconstruct | depth | segment | scene | blockout | investigate
    evidence_kind: str   # maps to EVIDENCE_WEIGHTS in the loop
    input_type: str      # photos | video | pointcloud | mesh | masks | cards
    output_type: str     # pointcloud | depth_maps | masks | obbs | cards | mesh
    run: Callable        # fn(input_path, output_dir, **kwargs) → dict with results
    installed: Callable[[], bool] = field(default=lambda: lambda: False)  # check if deps exist
    description: str = ""

METHODS: dict[str, Method] = {}

def method(name: str, stage: str, evidence_kind: str,
           input_type: str, output_type: str, description: str = ""):
    """Decorator to register a pipeline method."""
    def wrap(fn):
        METHODS[name] = Method(
            name=name, stage=stage, evidence_kind=evidence_kind,
            input_type=input_type, output_type=output_type,
            run=fn, description=description,
            installed=lambda: _check_installed(name),
        )
        return fn
    return wrap

def _check_installed(name: str) -> bool:
    """Check if a method's dependencies are available."""
    checks = {
        "vggt": lambda: _has_python_module("vggt"),
        "mast3r": lambda: _has_python_module("mast3r"),
        "fast3r": lambda: _has_python_module("fast3r"),
        "colmap": lambda: _has_command("colmap"),
        "depth_anything_v2": lambda: _has_python_module("depth_anything_v2"),
        "depth_pro2": lambda: _has_python_module("depth_pro"),
        "unidepth": lambda: _has_python_module("unidepth"),
        "unik3d": lambda: _has_python_module("unik3d"),
        "sam2": lambda: _has_python_module("sam2"),
        "sam2point": lambda: _has_python_module("sam2point"),
        "grounding_dino": lambda: _has_python_module("groundingdino"),
        "florence2": lambda: _has_python_module("transformers"),
        "spatial_lm": lambda: _has_python_module("spatiallm"),
        "trellis2": lambda: _has_python_module("trellis"),
        "sharp": lambda: _has_python_module("sharp"),
    }
    return checks.get(name, lambda: False)()

def _has_python_module(mod: str) -> bool:
    try:
        __import__(mod)
        return True
    except ImportError:
        return False

def _has_command(cmd: str) -> bool:
    from shutil import which
    return which(cmd) is not None


# ── stage: reconstruct ──────────────────────────────────────────────────────

@method("vggt", "reconstruct", "neural_reconstruction",
        "photos", "pointcloud", "Meta VGGT: multi-view → point cloud + cameras in seconds")
def run_vggt(input_path: Path, output_dir: Path, **kw) -> dict:
    """VGGT feed-forward reconstruction."""
    import torch
    from vggt.models.vggt import VGGT as VGGTModel
    from vggt.utils.load_fn import load_and_preprocess_images

    device = "cuda" if torch.cuda.is_available() else "cpu"
    model = VGGTModel.from_pretrained("facebook/VGGT-1B")
    model.to(device).eval()

    images = load_and_preprocess_images(sorted(input_path.glob("*.jpg")) + sorted(input_path.glob("*.png")))
    images = images.to(device)

    with torch.no_grad():
        preds = model(images)

    # extract point cloud
    pts = preds["world_points"].cpu().numpy().reshape(-1, 3)
    conf = preds["world_points_confidence"].cpu().numpy().reshape(-1)
    # filter low-confidence
    mask = conf > 0.5
    pts = pts[mask]

    ply_path = output_dir / "vggt_pointcloud.ply"
    _write_ply(ply_path, pts)
    return {"pointcloud": str(ply_path), "num_points": len(pts), "device": device}


@method("mast3r", "reconstruct", "neural_reconstruction",
        "photos", "pointcloud", "Naver MASt3R: pairwise dense matching + global alignment")
def run_mast3r(input_path: Path, output_dir: Path, **kw) -> dict:
    from mast3r.model import AsymmetricMASt3R
    from mast3r.fast_nn import fast_reciprocal_NNs
    from dust3r.inference import inference
    from dust3r.utils.image import load_images
    from dust3r.cloud_opt import global_aligner, GlobalAlignerMode
    import torch

    device = "cuda" if torch.cuda.is_available() else "cpu"
    model = AsymmetricMASt3R.from_pretrained("naver/MASt3R_ViTLarge_BaseDecoder_512_catmlpdpt_metric")
    model.to(device).eval()

    imgs = sorted(input_path.glob("*.jpg")) + sorted(input_path.glob("*.png"))
    images = load_images([str(p) for p in imgs], size=512)
    pairs = [(i, j) for i in range(len(images)) for j in range(i+1, len(images))]
    output = inference(pairs, model, device, batch_size=1)

    scene = global_aligner(output, device=device, mode=GlobalAlignerMode.PointCloudOptimizer)
    scene.compute_global_alignment(init="mst", niter=300)

    pts3d = scene.get_pts3d()
    all_pts = torch.cat([p.reshape(-1, 3) for p in pts3d]).cpu().numpy()

    ply_path = output_dir / "mast3r_pointcloud.ply"
    _write_ply(ply_path, all_pts)
    return {"pointcloud": str(ply_path), "num_points": len(all_pts), "device": device}


@method("colmap", "reconstruct", "photogrammetry",
        "photos", "pointcloud", "COLMAP classical SfM — gold standard baseline")
def run_colmap(input_path: Path, output_dir: Path, **kw) -> dict:
    db = output_dir / "colmap.db"
    sparse = output_dir / "sparse"
    dense = output_dir / "dense"
    sparse.mkdir(exist_ok=True)
    dense.mkdir(exist_ok=True)

    subprocess.run(["colmap", "feature_extractor", "--database_path", str(db),
                    "--image_path", str(input_path)], check=True)
    subprocess.run(["colmap", "exhaustive_matcher", "--database_path", str(db)], check=True)
    subprocess.run(["colmap", "mapper", "--database_path", str(db),
                    "--image_path", str(input_path), "--output_path", str(sparse)], check=True)
    # dense reconstruction
    subprocess.run(["colmap", "image_undistorter", "--image_path", str(input_path),
                    "--input_path", str(sparse / "0"), "--output_path", str(dense)], check=True)
    subprocess.run(["colmap", "patch_match_stereo", "--workspace_path", str(dense)], check=True)
    subprocess.run(["colmap", "stereo_fusion", "--workspace_path", str(dense),
                    "--output_path", str(output_dir / "colmap_fused.ply")], check=True)

    ply_path = output_dir / "colmap_fused.ply"
    return {"pointcloud": str(ply_path), "method": "colmap_dense"}


# ── stage: depth ────────────────────────────────────────────────────────────

@method("depth_anything_v2", "depth", "vision_model",
        "photos", "depth_maps", "Depth Anything V2: metric monocular depth, 3 model sizes")
def run_depth_anything_v2(input_path: Path, output_dir: Path, **kw) -> dict:
    import torch
    from depth_anything_v2.dpt import DepthAnythingV2

    device = "cuda" if torch.cuda.is_available() else "cpu"
    model = DepthAnythingV2.from_pretrained("depth-anything/Depth-Anything-V2-Metric-Indoor-Large")
    model.to(device).eval()

    import cv2
    import numpy as np
    imgs = sorted(input_path.glob("*.jpg")) + sorted(input_path.glob("*.png"))
    depths = []
    for img_path in imgs:
        img = cv2.imread(str(img_path))
        depth = model.infer_image(img)
        out_path = output_dir / f"{img_path.stem}_depth.npy"
        np.save(str(out_path), depth)
        depths.append(str(out_path))

    return {"depth_maps": depths, "num_frames": len(depths)}


@method("depth_pro2", "depth", "vision_model",
        "photos", "depth_maps", "Apple DepthPro2: metric depth + focal length, sharp boundaries")
def run_depth_pro2(input_path: Path, output_dir: Path, **kw) -> dict:
    import torch
    import depth_pro

    model, transform = depth_pro.create_model_and_transforms(device="cuda" if torch.cuda.is_available() else "cpu")
    model.eval()

    import numpy as np
    from PIL import Image
    imgs = sorted(input_path.glob("*.jpg")) + sorted(input_path.glob("*.png"))
    depths = []
    for img_path in imgs:
        image = Image.open(img_path)
        result = model.infer(transform(image))
        depth = result["depth"].cpu().numpy()
        out_path = output_dir / f"{img_path.stem}_depth.npy"
        np.save(str(out_path), depth)
        depths.append(str(out_path))

    return {"depth_maps": depths, "num_frames": len(depths),
            "focal_length_px": float(result.get("focallength_px", 0))}


# ── stage: segment ──────────────────────────────────────────────────────────

@method("grounding_dino", "segment", "vision_model",
        "photos", "masks", "GroundingDINO: open-vocabulary object detection")
def run_grounding_dino(input_path: Path, output_dir: Path, **kw) -> dict:
    from groundingdino.util.inference import load_model, load_image, predict
    import torch

    model = load_model("groundingdino/config/GroundingDINO_SwinT_OGC.py",
                       "weights/groundingdino_swint_ogc.pth")
    # detect common room objects
    prompt = "wall . floor . ceiling . door . window . refrigerator . oven . microwave . cabinet . counter . table . chair . sink . shelf . outlet . light switch"

    imgs = sorted(input_path.glob("*.jpg")) + sorted(input_path.glob("*.png"))
    all_detections = []
    for img_path in imgs:
        image_source, image = load_image(str(img_path))
        boxes, logits, phrases = predict(model, image, prompt, box_threshold=0.3, text_threshold=0.25)
        dets = [{"box": box.tolist(), "confidence": float(logit), "label": phrase,
                 "image": img_path.name}
                for box, logit, phrase in zip(boxes, logits, phrases)]
        all_detections.extend(dets)

    out_path = output_dir / "grounding_dino_detections.json"
    out_path.write_text(json.dumps(all_detections, indent=2))
    return {"detections": str(out_path), "num_detections": len(all_detections)}


@method("florence2", "segment", "vision_model",
        "photos", "masks", "Florence-2: Microsoft multi-task vision model")
def run_florence2(input_path: Path, output_dir: Path, **kw) -> dict:
    from transformers import AutoProcessor, AutoModelForCausalLM
    from PIL import Image
    import torch

    device = "cuda" if torch.cuda.is_available() else "cpu"
    model = AutoModelForCausalLM.from_pretrained("microsoft/Florence-2-large", trust_remote_code=True).to(device)
    processor = AutoProcessor.from_pretrained("microsoft/Florence-2-large", trust_remote_code=True)

    imgs = sorted(input_path.glob("*.jpg")) + sorted(input_path.glob("*.png"))
    all_detections = []
    for img_path in imgs:
        image = Image.open(img_path)
        # object detection
        inputs = processor(text="<OD>", images=image, return_tensors="pt").to(device)
        generated = model.generate(**inputs, max_new_tokens=1024)
        result = processor.batch_decode(generated, skip_special_tokens=False)[0]
        parsed = processor.post_process_generation(result, task="<OD>", image_size=(image.width, image.height))
        for label, box in zip(parsed["<OD>"]["labels"], parsed["<OD>"]["bboxes"]):
            all_detections.append({"box": box, "label": label, "image": img_path.name})

    out_path = output_dir / "florence2_detections.json"
    out_path.write_text(json.dumps(all_detections, indent=2))
    return {"detections": str(out_path), "num_detections": len(all_detections)}


@method("sam2point", "segment", "neural_reconstruction",
        "pointcloud", "masks", "SAM2Point: zero-shot 3D segmentation on point clouds")
def run_sam2point(input_path: Path, output_dir: Path, **kw) -> dict:
    # sam2point takes a point cloud + text/point/box prompts
    # input_path here is a .ply file from a reconstruction method
    import numpy as np
    # stub: actual sam2point inference goes here
    return {"masks": str(output_dir / "sam2point_masks.npz"), "status": "stub"}


# ── stage: scene understanding ──────────────────────────────────────────────

@method("spatial_lm", "scene", "neural_reconstruction",
        "pointcloud", "obbs", "SpatialLM: point cloud → walls/doors/windows/oriented boxes")
def run_spatial_lm(input_path: Path, output_dir: Path, **kw) -> dict:
    # input_path is a .ply point cloud
    # SpatialLM outputs structured scene with walls, doors, windows, and OBBs
    import torch
    # stub: actual spatiallm inference
    return {"obbs": str(output_dir / "spatiallm_obbs.json"), "status": "stub"}


# ── stage: block out (segments → Cards) ─────────────────────────────────────

def detections_to_cards(detections_path: Path, method_name: str,
                        depth_maps: list[Path] | None = None,
                        pointcloud: Path | None = None) -> list[dict]:
    """Convert 2D detections + depth (or 3D reconstruction) into Card-shaped dicts.

    Each card: {name, kind, x, y, z, rot, w, d, h} — matching M00V editor format.
    """
    dets = json.loads(detections_path.read_text())
    cards = []
    # group detections by label across images
    by_label: dict[str, list[dict]] = {}
    for d in dets:
        by_label.setdefault(d["label"].strip().lower(), []).append(d)

    for label, group in by_label.items():
        # take the detection with highest confidence (or first if no confidence)
        best = max(group, key=lambda d: d.get("confidence", 0.5))
        box = best["box"]  # [x1, y1, x2, y2] normalized or pixel
        kind = _classify_kind(label)

        card = {
            "name": label,
            "kind": kind,
            "method": method_name,
            "confidence": best.get("confidence", 0.5),
            "num_detections": len(group),
            # geometry placeholder — filled by depth back-projection or 3D alignment
            "x": 0, "y": 0, "z": 0, "rot": 0,
            "w": 0, "d": 0, "h": 0,
            "box_2d": box,
        }

        # if we have depth maps, back-project the detection center to 3D
        if depth_maps:
            pos, dims = _backproject_box(box, best["image"], depth_maps)
            if pos:
                card.update({"x": pos[0], "y": pos[1], "z": pos[2]})
            if dims:
                card.update({"w": dims[0], "d": dims[1], "h": dims[2]})

        cards.append(card)
    return cards


def _classify_kind(label: str) -> str:
    """Classify a detection label into M00V categories."""
    architecture = {"wall", "floor", "ceiling", "door", "window", "trim", "molding", "baseboard"}
    appliances = {"refrigerator", "fridge", "oven", "stove", "microwave", "dishwasher", "washer", "dryer"}
    furniture = {"table", "chair", "desk", "couch", "sofa", "bed", "shelf", "cabinet", "counter", "dresser", "bookshelf"}
    l = label.strip().lower()
    if l in architecture:
        return "architecture"
    if l in appliances:
        return "appliance"
    if l in furniture:
        return "furniture"
    return "item"


def _backproject_box(box, image_name: str, depth_maps: list[Path]) -> tuple:
    """Back-project a 2D bounding box to 3D using a depth map. Returns (position, dimensions) or (None, None)."""
    import numpy as np
    # find the matching depth map
    stem = Path(image_name).stem
    depth_path = None
    for dp in depth_maps:
        if stem in dp.stem:
            depth_path = dp
            break
    if not depth_path or not depth_path.exists():
        return None, None

    depth = np.load(str(depth_path))
    h, w = depth.shape[:2]
    x1, y1, x2, y2 = box
    # handle both normalized [0,1] and pixel coords
    if max(x1, y1, x2, y2) <= 1.0:
        x1, y1, x2, y2 = int(x1*w), int(y1*h), int(x2*w), int(y2*h)
    else:
        x1, y1, x2, y2 = int(x1), int(y1), int(x2), int(y2)

    cx, cy = (x1 + x2) // 2, (y1 + y2) // 2
    cx, cy = max(0, min(w-1, cx)), max(0, min(h-1, cy))
    z = float(depth[cy, cx])

    # rough 3D position (assumes simple pinhole, no intrinsics yet)
    # ponytail: placeholder projection, real intrinsics from EXIF or depth model when available
    fx = w  # ~focal length in pixels as rough default
    x_3d = (cx - w/2) * z / fx
    y_3d = (cy - h/2) * z / fx

    # rough dimensions from box extent at that depth
    bw = abs(x2 - x1) * z / fx
    bh = abs(y2 - y1) * z / fx
    bd = min(bw, bh) * 0.5  # depth guess: half the smaller dimension

    return (round(x_3d, 3), round(y_3d, 3), round(z, 3)), (round(bw, 3), round(bd, 3), round(bh, 3))


# ── write Cards into the MYND ───────────────────────────────────────────────

def write_cards_to_mynd(cards: list[dict], method_name: str, source_id: str) -> int:
    """Write a set of Cards as MYND NTRYs with evidence from the method that produced them."""
    recs = load(MYND)
    written = 0
    for card in cards:
        card_id = f"card:{slug(card['name'])}:{method_name}"
        # the base NTRY for this card (or update existing)
        ntry = {
            "t": "NTRY", "id": card_id, "kind": card["kind"],
            "name": card["name"], "sylf": SYLF,
            "parent": source_id,
            "geometry": {k: card[k] for k in ("x", "y", "z", "rot", "w", "d", "h")},
            "method": method_name,
        }
        put(MYND, ntry)
        written += 1

        # also write an ACX linking the source to this card, carrying evidence
        acx_id = f"acx:{slug(card['name'])}:{method_name}"
        evidence = [{
            "kind": METHODS[method_name].evidence_kind if method_name in METHODS else "vision_model",
            "agrees": True,
            "quote": f"{method_name} detected {card['name']} with confidence {card.get('confidence', '?')}",
            "confidence": card.get("confidence", 0.5),
        }]
        # merge with existing evidence from other methods
        existing = recs.get(acx_id, {}).get("evidence", [])
        kept = [e for e in existing if e.get("quote", "").split()[0] != method_name]
        acx = {
            "t": "ACX", "id": acx_id, "act": f"detect {card['name']}",
            "from": [source_id], "to": [card_id], "sylf": SYLF,
            "evidence": evidence + kept,
        }
        put(MYND, acx)
        written += 1

    return written


# ── cross-method card merging ───────────────────────────────────────────────

def merge_cards() -> list[dict]:
    """Find Cards for the same physical object produced by different methods and merge evidence.

    Two cards match if they have the same label and overlapping geometry (or no
    geometry yet). Returns merged cards with combined evidence and scores.
    """
    recs = load(MYND)
    cards = [r for r in recs.values() if r["t"] == "NTRY" and r.get("geometry")]

    # group by normalized name
    by_name: dict[str, list[dict]] = {}
    for c in cards:
        by_name.setdefault(c["name"].strip().lower(), []).append(c)

    merged = []
    for name, group in by_name.items():
        if len(group) < 2:
            merged.append(group[0])
            continue
        # multiple methods found this object — create/update a merged card
        merged_id = f"card:{slug(name)}:merged"
        # average geometry across methods
        geo_keys = ("x", "y", "z", "w", "d", "h")
        avg_geo = {}
        for k in geo_keys:
            vals = [c["geometry"][k] for c in group if c["geometry"].get(k)]
            avg_geo[k] = round(sum(vals) / len(vals), 3) if vals else 0
        avg_geo["rot"] = 0

        # collect all evidence
        all_evidence = []
        for c in group:
            acx_id = f"acx:{slug(name)}:{c['method']}"
            acx = recs.get(acx_id)
            if acx:
                all_evidence.extend(acx.get("evidence", []))

        # the merged card
        merged_card = {
            "t": "NTRY", "id": merged_id, "kind": group[0]["kind"],
            "name": name, "sylf": SYLF,
            "geometry": avg_geo,
            "methods": [c["method"] for c in group],
            "evidence": all_evidence,
            "score": score(all_evidence),
        }
        put(MYND, merged_card)

        # write a spatial_check ACX for the cross-method agreement
        agreement_acx = {
            "t": "ACX", "id": f"acx:{slug(name)}:convergence",
            "act": f"cross-method convergence for {name}",
            "from": [c["id"] for c in group], "to": [merged_id], "sylf": SYLF,
            "evidence": [{
                "kind": "spatial_check",
                "agrees": _geometry_agrees(group),
                "quote": f"{len(group)} methods: {', '.join(c['method'] for c in group)}",
                "confidence": 0.9 if _geometry_agrees(group) else 0.3,
            }],
        }
        put(MYND, agreement_acx)
        merged.append(merged_card)

    return merged


def _geometry_agrees(cards: list[dict], tolerance_m: float = 0.1) -> bool:
    """Do multiple cards' geometries agree within tolerance?"""
    if len(cards) < 2:
        return True
    geos = [c["geometry"] for c in cards if any(c["geometry"].get(k) for k in ("x", "y", "z"))]
    if len(geos) < 2:
        return True  # can't disagree without geometry
    import math
    # check position spread
    for k in ("x", "y", "z"):
        vals = [g[k] for g in geos if g.get(k)]
        if vals and (max(vals) - min(vals)) > tolerance_m:
            return False
    # check dimension spread (more tolerant — 20%)
    for k in ("w", "d", "h"):
        vals = [g[k] for g in geos if g.get(k)]
        if vals and max(vals) > 0:
            spread = (max(vals) - min(vals)) / max(vals)
            if spread > 0.2:
                return False
    return True


# ── pipeline orchestrator ───────────────────────────────────────────────────

def extract_frames(video_path: Path, output_dir: Path, fps: int = 2) -> Path:
    """Extract frames from video at given fps."""
    frames_dir = output_dir / "frames"
    frames_dir.mkdir(parents=True, exist_ok=True)
    subprocess.run([
        "ffmpeg", "-i", str(video_path), "-vf", f"fps={fps}",
        "-q:v", "2", str(frames_dir / "frame_%04d.jpg"),
    ], check=True, capture_output=True)
    return frames_dir


def run_pipeline(input_path: Path, methods_filter: list[str] | None = None,
                 stages_filter: list[str] | None = None) -> dict:
    """Run the multi-method pipeline on a directory of photos or a video file."""
    input_path = Path(input_path).resolve()

    # if input is a video, extract frames first
    if input_path.suffix.lower() in (".mp4", ".mov", ".avi", ".mkv", ".webm"):
        work_dir = Path(tempfile.mkdtemp(prefix="m00v_"))
        photos_dir = extract_frames(input_path, work_dir)
    elif input_path.is_dir():
        photos_dir = input_path
        work_dir = photos_dir.parent / f".m00v_pipeline_{photos_dir.name}"
        work_dir.mkdir(exist_ok=True)
    else:
        raise ValueError(f"input must be a directory of photos or a video file: {input_path}")

    # register as a source in the MYND
    source_id = f"source:pipeline:{slug(input_path.name)}"
    source_hash = hashlib.sha256(str(input_path).encode()).hexdigest()[:16]
    put(MYND, {
        "t": "NTRY", "id": source_id, "kind": "source", "name": input_path.name,
        "sylf": SYLF, "path": str(input_path), "sha": source_hash,
    })

    results = {}
    available = {n: m for n, m in METHODS.items() if m.installed()}
    if not available:
        print("No methods installed. Install at least one model to run the pipeline.")
        print(f"Registered methods: {', '.join(METHODS.keys())}")
        return {"error": "no methods installed", "registered": list(METHODS.keys())}

    # filter to requested methods/stages
    to_run = available
    if methods_filter:
        to_run = {n: m for n, m in to_run.items() if n in methods_filter}
    if stages_filter:
        to_run = {n: m for n, m in to_run.items() if m.stage in stages_filter}

    # run methods by stage order
    stage_order = ["reconstruct", "depth", "segment", "scene", "blockout", "investigate"]
    stage_outputs: dict[str, dict[str, Any]] = {}

    for stage in stage_order:
        stage_methods = {n: m for n, m in to_run.items() if m.stage == stage}
        if not stage_methods:
            continue

        for name, m in stage_methods.items():
            out_dir = work_dir / name
            out_dir.mkdir(exist_ok=True)

            # resolve input: use photos_dir for photo-input methods,
            # or previous stage output for downstream methods
            if m.input_type == "photos":
                method_input = photos_dir
            elif m.input_type == "video":
                method_input = input_path
            elif m.input_type == "pointcloud":
                # find a pointcloud from reconstruct stage
                pc = _find_output(stage_outputs, "reconstruct", "pointcloud")
                if not pc:
                    print(f"  skip {name}: needs pointcloud but no reconstruction ran yet")
                    continue
                method_input = Path(pc)
            elif m.input_type == "masks":
                method_input = _find_output(stage_outputs, "segment", "masks") or photos_dir
            else:
                method_input = photos_dir

            print(f"  [{stage}] {name}: {m.description}")
            try:
                result = m.run(method_input, out_dir)
                results[name] = result
                stage_outputs.setdefault(stage, {})[name] = result
                print(f"    → {_summary(result)}")

                # if this produced detections, convert to cards and write to MYND
                if "detections" in result:
                    depth_maps = _collect_depth_maps(stage_outputs)
                    pc = _find_output(stage_outputs, "reconstruct", "pointcloud")
                    cards = detections_to_cards(
                        Path(result["detections"]), name,
                        depth_maps=[Path(d) for d in depth_maps] if depth_maps else None,
                        pointcloud=Path(pc) if pc else None,
                    )
                    n = write_cards_to_mynd(cards, name, source_id)
                    print(f"    → wrote {n} MYND records ({len(cards)} cards)")

            except Exception as e:
                results[name] = {"error": str(e)}
                print(f"    ✗ {e}")

    # cross-method merge
    merged = merge_cards()
    scored = [c for c in merged if c.get("score") is not None]
    results["_merge"] = {
        "total_cards": len(merged),
        "scored": len(scored),
        "avg_score": round(sum(c["score"] for c in scored) / len(scored)) if scored else None,
    }

    return results


def _find_output(stage_outputs: dict, stage: str, key: str):
    """Find the first available output of a type from a stage."""
    for name, result in stage_outputs.get(stage, {}).items():
        if key in result:
            return result[key]
    return None


def _collect_depth_maps(stage_outputs: dict) -> list[str]:
    maps = []
    for name, result in stage_outputs.get("depth", {}).items():
        maps.extend(result.get("depth_maps", []))
    return maps


def _summary(result: dict) -> str:
    parts = []
    for k, v in result.items():
        if k == "error":
            parts.append(f"error: {v}")
        elif isinstance(v, (int, float)):
            parts.append(f"{k}={v}")
        elif isinstance(v, str) and "/" in v:
            parts.append(f"{k}={Path(v).name}")
        elif isinstance(v, list):
            parts.append(f"{k}: {len(v)} items")
    return ", ".join(parts) or "done"


# ── PLY writer ──────────────────────────────────────────────────────────────

def _write_ply(path: Path, points) -> None:
    """Write a minimal PLY point cloud."""
    import numpy as np
    pts = np.asarray(points, dtype=np.float32)
    with open(path, "wb") as f:
        header = f"ply\nformat binary_little_endian 1.0\nelement vertex {len(pts)}\nproperty float x\nproperty float y\nproperty float z\nend_header\n"
        f.write(header.encode())
        f.write(pts.tobytes())


# ── CLI ─────────────────────────────────────────────────────────────────────

def cmd_status():
    """Show what methods are installed and what's been run."""
    print("Methods:")
    for name, m in sorted(METHODS.items()):
        installed = "✓" if m.installed() else "✗"
        print(f"  {installed} {name:25s} [{m.stage:12s}] {m.description}")

    recs = load(MYND)
    cards = [r for r in recs.values() if r["t"] == "NTRY" and r.get("geometry")]
    if cards:
        print(f"\nCards in MYND: {len(cards)}")
        by_method = {}
        for c in cards:
            by_method.setdefault(c.get("method", "?"), []).append(c)
        for m, cs in sorted(by_method.items()):
            print(f"  {m}: {len(cs)} cards")


def cmd_cards():
    """Show current Cards with scores."""
    recs = load(MYND)
    cards = [r for r in recs.values() if r["t"] == "NTRY" and r.get("geometry")]
    if not cards:
        print("No cards yet. Run the pipeline first.")
        return
    for c in sorted(cards, key=lambda c: c.get("name", "")):
        g = c["geometry"]
        s = c.get("score")
        methods = c.get("methods", [c.get("method", "?")])
        print(f"  {c['name']:30s} [{c['kind']:12s}] "
              f"pos=({g['x']:.2f}, {g['y']:.2f}, {g['z']:.2f}) "
              f"dim=({g['w']:.2f}×{g['d']:.2f}×{g['h']:.2f}) "
              f"score={s or '-':>3} methods={','.join(methods)}")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)

    run_p = sub.add_parser("run", help="run the pipeline on photos or video")
    run_p.add_argument("input", type=Path, help="directory of photos or a video file")
    run_p.add_argument("--methods", nargs="+", help="run only these methods")
    run_p.add_argument("--stages", nargs="+", help="run only these stages")

    sub.add_parser("status", help="show installed methods and pipeline state")
    sub.add_parser("cards", help="show current Cards with geometry and scores")
    sub.add_parser("merge", help="merge Cards across methods and score convergence")

    a = ap.parse_args()
    if a.cmd == "run":
        results = run_pipeline(a.input, methods_filter=a.methods, stages_filter=a.stages)
        print(json.dumps(results, indent=2, default=str))
    elif a.cmd == "status":
        cmd_status()
    elif a.cmd == "cards":
        cmd_cards()
    elif a.cmd == "merge":
        merged = merge_cards()
        for c in merged:
            print(json.dumps(c, indent=2, default=str))
    return 0


if __name__ == "__main__":
    sys.exit(main())
