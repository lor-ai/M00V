#!/usr/bin/env python3
"""
Unified Spatial-to-MYND Pipeline (run_real_video_pipeline-v4.py)

Supports both full GPU video inference (`--video walkthrough.mp4`) and zero-dependency
local verification (`--dry-run`) to validate dual output:
  1. WebGPU 3D Scene Manifest (`scene_manifest.json`) for `index.html` / `viewer.js`
  2. Native M00V-MYND Records (`NTRY` / `ACX` / `LYST`) appended to `M00V-MYND_data.jsonl`
"""
from __future__ import annotations

import os
import re
import json
import argparse
import unicodedata
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Dict, Tuple, Any

import numpy as np

# Optional runtime dependencies (not required for --dry-run)
try:
    import cv2
    CV2_AVAILABLE = True
except ImportError:
    CV2_AVAILABLE = False

try:
    import torch
    from PIL import Image
    from transformers import AutoProcessor, AutoModelForZeroShotObjectDetection, AutoModelForCausalLM
    TRANSFORMERS_AVAILABLE = True
except ImportError:
    TRANSFORMERS_AVAILABLE = False

try:
    from mast3r.model import AsymmetricMASt3R
    from dust3r.inference import inference
    from dust3r.utils.image import load_images
    from dust3r.cloud_opt import global_aligner, GlobalAlignerMode
    MAST3R_AVAILABLE = True
except ImportError:
    MAST3R_AVAILABLE = False

try:
    from sam2.build_sam import build_sam2_video_predictor
    SAM2_AVAILABLE = True
except ImportError:
    SAM2_AVAILABLE = False


# ── M00V-MYND Native Primitives & Evidence Convergence Scorer ────────────────
EVIDENCE_WEIGHTS = {
    "assessment":            0.1,
    "vision_model":          0.3,
    "neural_reconstruction": 0.5,
    "photogrammetry":        0.7,
    "lidar_scan":            0.8,
    "spatial_check":         0.9,
    "source":                1.0,
    "manual_measurement":    2.0,
}


def tick() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def slug(s: str) -> str:
    out = re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFKC", s).lower()).strip("-")
    if not out:
        raise ValueError(f"nothing to name this by: {s!r}")
    return out


def m00v_score(evidence: list[dict]) -> int | None:
    """Weighted agreement score (0-100) from M00V-MYND_loop.py."""
    scoreable = [
        e for e in evidence
        if e.get("kind") in EVIDENCE_WEIGHTS and e.get("agrees") is not None
    ]
    if sum(1 for e in scoreable if e["kind"] != "assessment") < 2:
        return None
    seen_assessment = False
    filtered = []
    for e in reversed(scoreable):
        if e["kind"] == "assessment":
            if seen_assessment:
                continue
            seen_assessment = True
        filtered.append(e)
    num = sum(EVIDENCE_WEIGHTS[e["kind"]] * (1 if e["agrees"] else 0) for e in filtered)
    den = sum(EVIDENCE_WEIGHTS[e["kind"]] for e in filtered)
    return round(100 * num / den) if den > 0 else None


def put_mynd_record(mynd_path: Path, rec: dict[str, Any]) -> dict[str, Any]:
    if rec.get("t") not in ("NTRY", "ACX", "LYST") or not rec.get("id"):
        raise ValueError(f"Invalid M00V record: {rec!r}")
    stamped = {**rec, "tick": tick()}
    mynd_path.parent.mkdir(parents=True, exist_ok=True)
    with open(mynd_path, "a", encoding="utf-8") as f:
        f.write(json.dumps(stamped, ensure_ascii=False) + "\n")
    return stamped


# ── Synthetic Dry-Run Generator ──────────────────────────────────────────────
def generate_synthetic_scene_data() -> Tuple[dict, dict, Dict[int, str], Dict[int, float]]:
    """Generates realistic synthetic MASt3R pointmaps + SAM 2 masks for local CPU verification."""
    h, w = 240, 320
    focal = 280.0
    cx, cy = w * 0.5, h * 0.5
    pose_c2w = np.eye(4, dtype=np.float32)

    # Three synthetic objects:
    # 1. Victorian Oak Bookshelf (high confidence, clean IoU)
    # 2. Hardcover Book Cluster (high confidence, clean IoU)
    # 3. Partially Occluded Brass Lamp (low confidence / partial occlusion -> triggers ACX rescan)
    objects = {
        1: ("Victorian Oak Bookshelf", 0.94, np.array([-0.45, 0.0, 2.2]), np.array([0.85, 1.40, 0.35])),
        2: ("Hardcover Reference Stack", 0.91, np.array([-0.40, 0.25, 2.05]), np.array([0.28, 0.24, 0.18])),
        3: ("Occluded Brass Reading Lamp", 0.62, np.array([0.55, -0.10, 2.5]), np.array([0.25, 0.50, 0.25])),
    }

    pts_map = np.zeros((h, w, 3), dtype=np.float32)
    conf_map = np.ones((h, w), dtype=np.float32) * 2.5
    masks: Dict[int, np.ndarray] = {}
    labels: Dict[int, str] = {}
    det_scores: Dict[int, float] = {}

    rng = np.random.default_rng(42)

    for obj_id, (label, score, center, dims) in objects.items():
        labels[obj_id] = label
        det_scores[obj_id] = score
        hx, hy, hz = dims * 0.5

        corners = np.array([
            [center[0] + sx * hx, center[1] + sy * hy, center[2] + sz * hz]
            for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)
        ])
        u = focal * (corners[:, 0] / corners[:, 2]) + cx
        v = focal * (corners[:, 1] / corners[:, 2]) + cy
        x1, y1 = int(np.clip(np.min(u), 0, w - 1)), int(np.clip(np.min(v), 0, h - 1))
        x2, y2 = int(np.clip(np.max(u), 0, w - 1)), int(np.clip(np.max(v), 0, h - 1))

        mask = np.zeros((h, w), dtype=bool)
        # Simulate occlusion on object 3 by only masking upper 40% of its projected box
        if obj_id == 3:
            mask[y1:y1 + max(4, int((y2 - y1) * 0.40)), x1:x2] = True
        else:
            mask[y1:y2, x1:x2] = True
        masks[obj_id] = mask

        ys, xs = np.where(mask)
        n_pts = len(ys)
        if n_pts > 0:
            pts_map[ys, xs, 0] = rng.uniform(center[0] - hx, center[0] + hx, size=n_pts)
            pts_map[ys, xs, 1] = rng.uniform(center[1] - hy, center[1] + hy, size=n_pts)
            pts_map[ys, xs, 2] = rng.uniform(center[2] - hz, center[2] + hz, size=n_pts)

    recon = {
        "pts3d": [pts_map, pts_map],
        "confs": [conf_map, conf_map],
        "poses": np.stack([pose_c2w, pose_c2w]),
        "focals": np.array([focal, focal]),
    }
    video_segments = {0: masks, 1: masks}
    print("[Dry-Run] Synthesized 2 camera views and 3 tracked 3D object masks.")
    return recon, video_segments, labels, det_scores


# ── Stage 1: Adaptive Keyframe Extraction ────────────────────────────────────
def extract_adaptive_keyframes(video_path: str, out_dir: str, blur_thresh: float = 85.0, min_stride: int = 12) -> List[str]:
    if not CV2_AVAILABLE:
        raise RuntimeError("opencv-python not installed. Run: pip install opencv-python")
    os.makedirs(out_dir, exist_ok=True)
    cap = cv2.VideoCapture(video_path)
    saved_paths = []
    frame_idx = 0
    last_saved = -min_stride

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        if frame_idx - last_saved >= min_stride:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            sharpness = cv2.Laplacian(gray, cv2.CV_64F).var()
            if sharpness >= blur_thresh:
                out_path = os.path.join(out_dir, f"frame_{frame_idx:05d}.jpg")
                cv2.imwrite(out_path, frame)
                saved_paths.append(out_path)
                last_saved = frame_idx
        frame_idx += 1

    cap.release()
    print(f"[1/5 Ingest] Extracted {len(saved_paths)} sharp keyframes from {video_path}")
    return saved_paths


# ── Stage 2: Open-Vocabulary Seed Detection ──────────────────────────────────
def detect_seed_objects_grounding_dino(
    image_path: str,
    text_queries: List[str],
    box_threshold: float = 0.30,
    text_threshold: float = 0.25,
    device: str = "cuda",
) -> Tuple[Dict[int, List[float]], Dict[int, str], Dict[int, float]]:
    if not TRANSFORMERS_AVAILABLE:
        raise RuntimeError("transformers not installed. Run: pip install transformers torch pillow")

    model_id = "IDEA-Research/grounding-dino-base"
    processor = AutoProcessor.from_pretrained(model_id)
    model = AutoModelForZeroShotObjectDetection.from_pretrained(model_id).to(device)

    image = Image.open(image_path).convert("RGB")
    prompt = ". ".join(q.strip().rstrip(".") for q in text_queries) + "."

    inputs = processor(images=image, text=prompt, return_tensors="pt").to(device)
    with torch.no_grad():
        outputs = model(**inputs)

    results = processor.post_process_grounded_object_detection(
        outputs,
        inputs.input_ids,
        box_threshold=box_threshold,
        text_threshold=text_threshold,
        target_sizes=[image.size[::-1]],
    )[0]

    seed_boxes, labels, scores = {}, {}, {}
    for idx, (box, score, label) in enumerate(zip(results["boxes"], results["scores"], results["labels"]), start=1):
        seed_boxes[idx] = [round(float(v), 1) for v in box.cpu().tolist()]
        labels[idx] = label.strip()
        scores[idx] = round(float(score.cpu().item()), 3)

    print(f"[2/5 Detector: GroundingDINO] Detected {len(seed_boxes)} seed objects on {os.path.basename(image_path)}")
    return seed_boxes, labels, scores


def detect_seed_objects_florence2(
    image_path: str,
    text_queries: List[str],
    device: str = "cuda",
) -> Tuple[Dict[int, List[float]], Dict[int, str], Dict[int, float]]:
    if not TRANSFORMERS_AVAILABLE:
        raise RuntimeError("transformers not installed. Run: pip install transformers torch pillow")

    model_id = "microsoft/Florence-2-large"
    dtype = torch.float16 if "cuda" in device else torch.float32
    model = AutoModelForCausalLM.from_pretrained(model_id, torch_dtype=dtype, trust_remote_code=True).to(device)
    processor = AutoProcessor.from_pretrained(model_id, trust_remote_code=True)

    image = Image.open(image_path).convert("RGB")
    task_prompt = "<OPEN_VOCABULARY_DETECTION>"

    seed_boxes, labels, scores = {}, {}, {}
    next_id = 1
    for query in text_queries:
        prompt = f"{task_prompt}{query}"
        inputs = processor(text=prompt, images=image, return_tensors="pt").to(device, dtype)
        with torch.no_grad():
            generated_ids = model.generate(
                input_ids=inputs["input_ids"],
                pixel_values=inputs["pixel_values"],
                max_new_tokens=512,
                num_beams=3,
            )
        generated_text = processor.batch_decode(generated_ids, skip_special_tokens=False)[0]
        parsed = processor.post_process_generation(generated_text, task=task_prompt, image_size=image.size)
        ovd = parsed.get(task_prompt, {})

        for bbox, lbl in zip(ovd.get("bboxes", []), ovd.get("bboxes_labels", [])):
            seed_boxes[next_id] = [round(float(v), 1) for v in bbox]
            labels[next_id] = lbl.strip() or query
            scores[next_id] = 0.85
            next_id += 1

    print(f"[2/5 Detector: Florence-2] Detected {len(seed_boxes)} seed objects on {os.path.basename(image_path)}")
    return seed_boxes, labels, scores


# ── Stage 3: Metric 3D Reconstruction & SAM 2 Tracking ───────────────────────
def run_mast3r_metric_reconstruction(image_paths: List[str], device: str = "cuda"):
    if not MAST3R_AVAILABLE:
        raise RuntimeError("MASt3R not installed. Clone naver/mast3r and add to PYTHONPATH.")

    model = AsymmetricMASt3R.from_pretrained("naver/MASt3R_ViTLarge_BaseDecoder_512_catmlpdpt_metric").to(device)
    imgs = load_images(image_paths, size=512)
    pairs = [(imgs[i], imgs[j]) for i in range(len(imgs)) for j in range(i + 1, min(i + 4, len(imgs)))]
    output = inference(pairs, model, device, batch_size=1)

    scene = global_aligner(output, device=device, mode=GlobalAlignerMode.PointCloudOptimizer)
    scene.compute_global_alignment(init="mst", niter=300, schedule="cosine", lr=0.01)

    pts3d = [p.detach().cpu().numpy() for p in scene.get_pts3d()]
    confs = [c.detach().cpu().numpy() for c in scene.get_conf()]
    poses = scene.get_im_poses().detach().cpu().numpy()
    focals = scene.get_focals().detach().cpu().numpy()
    print(f"[3/5 MASt3R] Reconstructed metric pointmaps across {len(pts3d)} views.")
    return {"pts3d": pts3d, "confs": confs, "poses": poses, "focals": focals}


def run_sam2_video_tracking(keyframe_dir: str, seed_prompts: Dict[int, List[float]], device: str = "cuda"):
    if not SAM2_AVAILABLE:
        raise RuntimeError("SAM 2 not installed. Install facebookresearch/segment-anything-2.")

    checkpoint = "checkpoints/sam2.1_hiera_large.pt"
    model_cfg = "configs/sam2.1/sam2.1_hiera_l.yaml"
    predictor = build_sam2_video_predictor(model_cfg, checkpoint, device=device)

    inference_state = predictor.init_state(video_path=keyframe_dir)
    for obj_id, box_xyxy in seed_prompts.items():
        predictor.add_new_points_or_box(
            inference_state=inference_state,
            frame_idx=0,
            obj_id=obj_id,
            box=np.array(box_xyxy, dtype=np.float32),
        )

    video_segments = {}
    for out_frame_idx, out_obj_ids, out_mask_logits in predictor.propagate_in_video(inference_state):
        video_segments[out_frame_idx] = {
            out_obj_id: (out_mask_logits[i] > 0.0).cpu().numpy().squeeze()
            for i, out_obj_id in enumerate(out_obj_ids)
        }
    print(f"[4/5 SAM 2] Propagated {len(seed_prompts)} instance masks across {len(video_segments)} frames.")
    return video_segments


# ── Stage 4: 3D Lifting + Render-and-Compare Mask IoU ────────────────────────
def compute_box_mask_iou(
    center: np.ndarray,
    dims: np.ndarray,
    pose_c2w: np.ndarray,
    focal: float,
    gt_mask: np.ndarray,
) -> float:
    """Projects the 8 corners of the 3D bounding box into camera image space and computes 2D mask IoU."""
    h, w = gt_mask.shape
    cx, cy = w * 0.5, h * 0.5
    hx, hy, hz = dims * 0.5

    corners = np.array([
        [center[0] + sx * hx, center[1] + sy * hy, center[2] + sz * hz, 1.0]
        for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)
    ])
    w2c = np.linalg.inv(pose_c2w)
    cam_pts = (w2c @ corners.T).T
    valid_z = cam_pts[:, 2] > 0.05
    if not np.any(valid_z):
        return 0.0

    cam_pts = cam_pts[valid_z]
    u = focal * (cam_pts[:, 0] / cam_pts[:, 2]) + cx
    v = focal * (cam_pts[:, 1] / cam_pts[:, 2]) + cy

    x1, y1 = int(np.clip(np.min(u), 0, w - 1)), int(np.clip(np.min(v), 0, h - 1))
    x2, y2 = int(np.clip(np.max(u), 0, w - 1)), int(np.clip(np.max(v), 0, h - 1))
    if x2 <= x1 or y2 <= y1:
        return 0.0

    rendered = np.zeros_like(gt_mask, dtype=bool)
    rendered[y1:y2, x1:x2] = True
    inter = np.logical_and(rendered, gt_mask).sum()
    union = np.logical_or(rendered, gt_mask).sum()
    return float(inter / union) if union > 0 else 0.0


def backproject_instances_to_cards(
    recon: dict,
    video_segments: dict,
    labels: Dict[int, str],
    det_scores: Dict[int, float],
) -> List[dict]:
    instance_points: Dict[int, List[np.ndarray]] = {oid: [] for oid in labels}
    first_frame_masks: Dict[int, Tuple[int, np.ndarray]] = {}

    for frame_idx, masks in video_segments.items():
        if frame_idx >= len(recon["pts3d"]):
            continue
        pts_map = recon["pts3d"][frame_idx]
        conf_map = recon["confs"][frame_idx]

        for obj_id, mask in masks.items():
            if mask.shape != pts_map.shape[:2]:
                if not CV2_AVAILABLE:
                    raise RuntimeError("opencv-python required to resize masks.")
                mask_resized = cv2.resize(
                    mask.astype(np.uint8),
                    (pts_map.shape[1], pts_map.shape[0]),
                    interpolation=cv2.INTER_NEAREST,
                ) > 0
            else:
                mask_resized = mask

            valid = mask_resized & (conf_map > 1.5)
            if np.any(valid):
                instance_points[obj_id].append(pts_map[valid])
                if obj_id not in first_frame_masks:
                    first_frame_masks[obj_id] = (frame_idx, mask_resized)

    cards = []
    for obj_id, pts_list in instance_points.items():
        if not pts_list:
            continue
        all_pts = np.concatenate(pts_list, axis=0)
        p_min = np.percentile(all_pts, 5, axis=0)
        p_max = np.percentile(all_pts, 95, axis=0)
        center = (p_min + p_max) * 0.5
        dims = np.maximum(p_max - p_min, 0.02)
        det_conf = det_scores.get(obj_id, 0.80)

        iou_val = 0.0
        if obj_id in first_frame_masks:
            f_idx, gt_mask = first_frame_masks[obj_id]
            focal = float(np.squeeze(recon["focals"][f_idx]))
            iou_val = compute_box_mask_iou(center, dims, recon["poses"][f_idx], focal, gt_mask)

        cards.append({
            "id": f"card_obj_{obj_id:03d}",
            "tier": "furniture" if float(np.max(dims)) > 0.45 else "prop",
            "transform": {"position": center.tolist(), "quaternion": [0.0, 0.0, 0.0, 1.0]},
            "dimensions_m": dims.tolist(),
            "card_metadata": {
                "label": labels.get(obj_id, f"Tracked Object #{obj_id}"),
                "confidence": round(min(0.98, 0.5 * det_conf + 0.5 * min(1.0, len(pts_list) / 4.0)), 3),
                "iou_verified": round(iou_val, 3),
                "provenance_notes": (
                    f"Open-vocab detection (score={det_conf}) + SAM 2 & MASt3R across "
                    f"{len(pts_list)} frames (Mask IoU={iou_val:.3f})."
                ),
            }
        })
    return cards


# ── Stage 5: Native M00V-MYND JSONL Emitter ──────────────────────────────────
def emit_manifest_to_mynd(
    manifest: dict[str, Any],
    mynd_path: Path,
    video_source_name: str,
    iou_threshold: float = 0.80,
) -> dict[str, int]:
    src_id = f"ntry-{slug(video_source_name)}"
    put_mynd_record(mynd_path, {
        "t": "NTRY",
        "id": src_id,
        "name": video_source_name,
        "kind": "source",
        "quote": f"3D scene manifest ({manifest.get('coordinate_system', 'Y_UP_METERS')})",
    })

    pipe_acx_id = "acx-mast3r-sam2-spatial-compiler"
    put_mynd_record(mynd_path, {
        "t": "ACX",
        "id": pipe_acx_id,
        "act": "Reconstruct metric 3D Cards and verify via Render-and-Compare IoU",
        "takes": ["MASt3R", "SAM 2", "Open-Vocab Detector", "WebGPU Manifest"],
        "uses": [src_id],
        "gives": ["scene_manifest.json"],
    })

    all_card_ids: list[str] = []
    refinement_acx_ids: list[str] = []

    def emit_card(card_id: str, tier: str, pos: list[float], dims: list[float], meta: dict[str, Any]):
        label = meta.get("label", card_id)
        ntry_id = f"ntry-{slug(card_id)}"
        conf = float(meta.get("confidence", 0.5))
        iou = float(meta.get("iou_verified", 0.0))

        evidence = [
            {"kind": "source", "agrees": True, "ref": src_id},
            {"kind": "vision_model", "agrees": conf >= 0.70, "confidence": round(conf, 3)},
            {"kind": "neural_reconstruction", "agrees": conf >= 0.75},
        ]
        if iou > 0.0:
            evidence.append({"kind": "spatial_check", "agrees": iou >= iou_threshold, "iou": round(iou, 4)})

        computed_score = m00v_score(evidence)

        put_mynd_record(mynd_path, {
            "t": "NTRY",
            "id": ntry_id,
            "name": label,
            "tier": tier,
            "position_m": [round(float(x), 4) for x in pos],
            "dimensions_m": [round(float(x), 4) for x in dims],
            "quote": meta.get("provenance_notes", ""),
            "evidence": evidence,
            "score": computed_score,
            "uses": [src_id, pipe_acx_id],
        })
        all_card_ids.append(ntry_id)

        if (computed_score is not None and computed_score < 80) or (0 < iou < iou_threshold):
            ref_id = f"acx-rescan-{slug(card_id)}"
            put_mynd_record(mynd_path, {
                "t": "ACX",
                "id": ref_id,
                "act": f"Capture close-up video pass to resolve low-agreement Card: {label}",
                "takes": ["handheld camera", "close-up pass"],
                "uses": [ntry_id],
                "gives": [f"{ntry_id}-refined"],
                "status": "pending",
            })
            refinement_acx_ids.append(ref_id)

    for node in manifest.get("nodes", []):
        emit_card(
            card_id=node["id"],
            tier=node.get("tier", "furniture"),
            pos=node.get("transform", {}).get("position", [0.0, 0.0, 0.0]),
            dims=node.get("dimensions_m", [0.5, 0.5, 0.5]),
            meta=node.get("card_metadata", {}),
        )

    for group in manifest.get("instanced_groups", []):
        child_ids = []
        for inst in group.get("instances", []):
            emit_card(
                card_id=inst["card_id"],
                tier="prop",
                pos=inst.get("position", [0.0, 0.0, 0.0]),
                dims=inst.get("scale", [0.05, 0.2, 0.15]),
                meta=inst.get("card_metadata", {}),
            )
            child_ids.append(f"ntry-{slug(inst['card_id'])}")

        put_mynd_record(mynd_path, {
            "t": "LYST",
            "id": f"lyst-{slug(group['group_id'])}",
            "name": f"Instanced Cluster: {group['group_id']}",
            "items": child_ids,
            "uses": [pipe_acx_id],
        })

    put_mynd_record(mynd_path, {
        "t": "LYST",
        "id": f"lyst-scene-{slug(video_source_name)}",
        "name": f"Spatial Scene Graph ({video_source_name})",
        "items": all_card_ids,
        "pending_refinements": refinement_acx_ids,
    })

    print(
        f"[5/5 M00V-MYND] Appended {len(all_card_ids)} NTRY Cards & "
        f"{len(refinement_acx_ids)} refinement ACX tasks -> {mynd_path}"
    )
    return {"cards": len(all_card_ids), "refinements": len(refinement_acx_ids)}


def main():
    parser = argparse.ArgumentParser(description="End-to-end Video -> WebGPU Scene Manifest + M00V-MYND JSONL")
    parser.add_argument("--video", type=str, default=None, help="Path to room walkthrough MP4/MOV")
    parser.add_argument("--dry-run", action="store_true", help="Run locally on synthetic data without GPU or video")
    parser.add_argument("--out", type=str, default="scene_manifest.json", help="Output WebGPU manifest path")
    parser.add_argument("--mynd", type=Path, default=Path("M00V-MYND/M00V-MYND_data.jsonl"), help="Target M00V-MYND JSONL file")
    parser.add_argument("--source-name", type=str, default=None, help="Logical name for the video source NTRY")
    parser.add_argument("--detector", type=str, choices=["grounding-dino", "florence2"], default="grounding-dino")
    parser.add_argument(
        "--prompts",
        type=str,
        default="bookshelf, hardcover book, armchair, side table, lamp, fireplace mantel, window trim, framed painting",
        help="Comma-separated open-vocabulary target classes",
    )
    parser.add_argument("--box-thresh", type=float, default=0.30)
    parser.add_argument("--iou-thresh", type=float, default=0.80)
    parser.add_argument("--device", type=str, default="cuda")
    args = parser.parse_args()

    if not args.dry_run and not args.video:
        parser.error("Either --video <path> or --dry-run is required.")

    if args.dry_run:
        recon, segments, labels, det_scores = generate_synthetic_scene_data()
        source_label = args.source_name or "synthetic-victorian-dryrun-01"
    else:
        kf_dir = "temp_keyframes"
        keyframes = extract_adaptive_keyframes(args.video, kf_dir)
        if not keyframes:
            raise RuntimeError("No sharp keyframes extracted. Lower --blur_thresh or check video path.")

        queries = [q.strip() for q in args.prompts.split(",") if q.strip()]
        if args.detector == "grounding-dino":
            seed_boxes, labels, det_scores = detect_seed_objects_grounding_dino(
                keyframes[0], queries, box_threshold=args.box_thresh, device=args.device
            )
        else:
            seed_boxes, labels, det_scores = detect_seed_objects_florence2(
                keyframes[0], queries, device=args.device
            )

        if not seed_boxes:
            raise RuntimeError("No objects detected on keyframe 0. Try broader --prompts or lower --box-thresh.")

        recon = run_mast3r_metric_reconstruction(keyframes, device=args.device)
        segments = run_sam2_video_tracking(kf_dir, seed_boxes, device=args.device)
        source_label = args.source_name or Path(args.video).stem

    cards = backproject_instances_to_cards(recon, segments, labels, det_scores)

    manifest = {
        "schema_version": "1.0",
        "coordinate_system": "Y_UP_METERS",
        "nodes": [c for c in cards if c["tier"] != "prop"],
        "instanced_groups": [
            {
                "group_id": "group_props",
                "base_mesh_uri": "./unit_box.glb",
                "instances": [
                    {
                        "card_id": c["id"],
                        "position": c["transform"]["position"],
                        "quaternion": c["transform"]["quaternion"],
                        "scale": c["dimensions_m"],
                        "uv_rect": [0.0, 0.0, 1.0, 1.0],
                        "card_metadata": c["card_metadata"]
                    }
                    for c in cards if c["tier"] == "prop"
                ]
            }
        ]
    }

    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"[Done] Wrote WebGPU manifest -> {args.out} ({len(cards)} 3D Cards)")

    emit_manifest_to_mynd(manifest, args.mynd, source_label, iou_threshold=args.iou_thresh)


if __name__ == "__main__":
    main()
