# Neuro-Symbolic Coarse-to-Fine 3D Scene Graph Pipeline
**Architecture Specification, Implementation Roadmap, Reference Stack & Complete Codebase**  
*Target Domain: Monocular Video Reconstruction of Cluttered Historic / Victorian Interiors for WebGL & WebGPU Viewers*

---

## 1. Executive Summary & Architectural Vision

Standard 3D scanning applications (such as Polycam or Apple RoomPlan) rely on LiDAR depth sensors and neural networks trained on clean, modern rooms. When applied to heavily cluttered, historic interiors—such as an 1895 Victorian residence featuring intricate crown molding, wainscoting, curved plaster coves, built-in cabinetry, and dense bookshelves—purely geometric segmentation fails due to occlusion and architectural complexity.

This project defines a **Neuro-Symbolic, Coarse-to-Fine 3D Scene Graph Architecture** (an *Open-Vocabulary Spatial Knowledge Graph*). Rather than treating a room as a single noisy triangle mesh, the system treats every architectural element, piece of furniture, and prop as a living **Card** (a graph node with probabilistic dimensions, multi-modal evidence logs, and physical constraints).

### Core Design Pillars
1. **LiDAR-Free Monocular Video Foundation:** Uses modern dense 3D vision transformers (**MASt3R / VGGT**) to recover metric 3D pointmaps and camera poses from standard RGB video passes.
2. **Multi-Source Convergence ("Informational Hyperspectral Imaging"):** Combines visual segmentation (**SAM 2**, **Grounded-SAM**), high-frequency surface normals (**Depth Anything V2**), text recognition (**PaddleOCR / Florence-2**), domain priors (Victorian architectural rules), and external records (Amazon order history, ISBN/UPC databases) to converge on object identity and exact dimensions.
3. **Multi-Take Temporal Differencing:** Aligns multiple video captures strictly on static architectural features (walls, trim, ceiling) to isolate items moved between takes as discrete rigid bodies while backfilling newly revealed background geometry.
4. **Deterministic Constraint Solving & Render-and-Compare:** Uses inverse-variance weighted non-linear optimization (`scipy.optimize`) so high-certainty product dimensions (e.g., a 95%-certain bookshelf) automatically adjust uncertain, occluded wall bounds (e.g., a 50%-certain corner), verified via pixel-level **Render-and-Compare Mask IoU** overlays against original video frames.
5. **Parametric & GPU-Instanced WebGPU Compilation:** Compiles verified Cards into clean parametric `.glb` assets (extruded Victorian molding profiles) and texture-atlased GPU instanced meshes (`scene_manifest.json` + `.ktx2` / `.png` atlases) with an interactive 3D-to-2D provenance inspection HUD.

---

## 2. Reference Repositories, Models & Literature

### A. 3D Reconstruction & Camera Pose (Monocular RGB Video)
* **MASt3R / MASt3R-SLAM** (*Matching And Stereo 3D Reconstruction* — Naver Labs)  
  * **Role:** Predicts dense 3D pointmaps, camera intrinsics ($K$), and camera extrinsics ($T_{world \to cam}$) directly from uncalibrated monocular video frames without LiDAR.  
  * **Reference:** Leroy et al., *Grounding Image Matching in 3D with MASt3R* (ECCV 2024) — `https://github.com/naver/mast3r` & `https://github.com/rmurai0610/MASt3R-SLAM`
* **VGGT** (*Visual Geometry Grounded Transformer* — Meta AI)  
  * **Role:** Feed-forward multi-view 3D geometry transformer for rapid scene pointmap initialization.  
  * **Reference:** `https://github.com/facebookresearch/vggt`
* **Depth Anything V2 / Marigold**  
  * **Role:** Extracts high-frequency depth and surface normals to separate subtle raised Victorian trim/molding from flat plaster walls.  
  * **Reference:** Yang et al., *Depth Anything V2* (2024) — `https://github.com/DepthAnything/Depth-Anything-V2`

### B. Open-Vocabulary 2D/3D Segmentation & Scene Graphs
* **HOV-SG** (*Hierarchical Open-Vocabulary 3D Scene Graphs*)  
  * **Role:** Provides the explicit multi-tier spatial hierarchy (`Building -> Floor -> Room -> Object`) used as the structural backbone for Cards.  
  * **Reference:** Werby et al., *Hierarchical Open-Vocabulary 3D Scene Graphs for Language-Grounded Robot Navigation* (RSS 2024) — `https://github.com/hovsg/HOV-SG`
* **ConceptGraphs**  
  * **Role:** Multi-view 2D mask projection and 3D object node merging for dense tabletop and bookshelf clutter.  
  * **Reference:** Gu et al., *ConceptGraphs: Open-Vocabulary 3D Scene Graphs for Perception and Planning* (ICRA 2024) — `https://concept-graphs.github.io/`
* **SAM 2** (*Segment Anything Model 2* — Meta AI) & **GroundingDINO**  
  * **Role:** Zero-shot open-vocabulary detection (`"crown molding"`, `"wainscoting"`, `"book"`) and temporally consistent mask tracking across video frames.  
  * **Reference:** Ravi et al., *SAM 2: Segment Anything in Images and Videos* (2024) — `https://github.com/facebookresearch/sam2`

### C. Asset Generation, CAD Retrieval & Texture Compression
* **TRELLIS** (Microsoft Research)  
  * **Role:** Converts segmented multi-view crops of unique Victorian antiques or irregular objects into clean, textured `.glb` meshes.  
  * **Reference:** Xiang et al., *Structured 3D Latents for Scalable and Versatile 3D Generation* (2024) — `https://github.com/microsoft/TRELLIS`
* **Scan2CAD / 3D-Fixer**  
  * **Role:** Coarse-to-fine 3D bounding box alignment and CAD replacement in cluttered indoor scenes.  
  * **Reference:** Avetisyan et al., *Scan2CAD* (CVPR 2019) — `https://github.com/skanti/Scan2CAD`
* **PaddleOCR & Florence-2**  
  * **Role:** Reads book spines, appliance model plates, and barcodes from rectified video crops to query exact product dimensions.

---

## 3. End-to-End System Architecture & Data Flow

```text
[Raw Multi-Take RGB Videos]
       │
       ▼
(1) ingest_video.py ──► MASt3R (3D Points + Camera K, T) + Grounded-SAM 2 (Static vs. Dynamic Masks)
       │
       ▼
(2) multi_take_diff.py ──► Point-to-Plane ICP on Static Architecture ──► Isolates Moved Objects + Patches Occluded Walls
       │
       ▼
(3) SQLite Card Store (scene_cards.db) ◄── External Clues (PaddleOCR, Amazon History, Victorian Priors)
       │
       ▼
(4) constraint_solver.py ──► Inverse-Variance Weighted SLSQP Optimizer (Resolves Wall vs. Furniture Collisions)
       │
       ▼
(5) render_and_compare.py ──► Projects Solved 3D CAD Boxes onto Video Frames ──► Computes Mask IoU
       │
       ▼
(6) card_arbiter.py ──► LLM Structured-Output Judge (Locks Card if Conf >= 0.90 & IoU >= 0.80, or Triggers Gap Hypothesis)
       │
       ▼
(7) WebGPU Asset Compiler ──► extract_molding_profile.py + sweep_molding.py + pack_spine_atlas.py + export_webgpu_scene.py
       │
       ▼
[dist_scene/] ──► scene_manifest.json + modular .glb assets + books_spine_atlas.png/.ktx2
       │
       ▼
(8) WebGL / WebGPU Viewer ──► Instanced WGSL/Three.js Shaders + Interactive Card Provenance HUD
```

---

## 4. Phased Implementation Roadmap

### Phase 1: Single-Room Capture & Metric Reconstruction (Days 1–3)
* **Goal:** Record two overlapping 4K 60fps RGB video passes of one cluttered room corner (Take 1 baseline; Take 2 with 2–3 movable items shifted).
* **Deliverables:** Run `ingest_video.py` to generate metric point clouds, camera poses ($K, T$), and initial `STATIC_PROMPTS` masks (`wall`, `crown molding`, `baseboard`, `floor`). Calibrate global metric scale against one known anchor (e.g., standard door width or outlet height).

### Phase 2: Multi-Take Differencing & Card Database Setup (Days 4–6)
* **Goal:** Automatically separate movable clutter from Victorian architectural shell.
* **Deliverables:** Initialize `CardDatabase` (`pipeline_runner.py`) and run `multi_take_diff.py`. Promote moved point clusters to discrete `Object Cards` (`is_movable=True`) and merge newly revealed background points into the `Room/Wall Cards`.

### Phase 3: Clue Enrichment, Constraint Solver & Render-and-Compare (Days 7–10)
* **Goal:** Achieve mathematically consistent room/furniture dimensions verified against video stills.
* **Deliverables:** Connect OCR/purchase history parsers to `card_arbiter.py`. Run the iterative loop (`constraint_solver.py` -> `render_and_compare.py` -> `card_arbiter.py`) until `room` and `furniture` tiers reach `IoU >= 0.80` and `confidence >= 0.90`.

### Phase 4: Parametric Trim & Instanced Prop Compilation (Days 11–14)
* **Goal:** Replace noisy point clouds with crisp CAD moldings and GPU-instanced books/props.
* **Deliverables:** Run `extract_molding_profile.py` and `sweep_molding.py` on clean trim strips; run `pack_spine_atlas.py` on rectified book spine crops; compile `dist_scene/scene_manifest.json` via `export_webgpu_scene.py`.

### Phase 5: WebGPU / WebGL Viewer & Interactive HUD Integration (Days 15–18)
* **Goal:** Load `scene_manifest.json` in your web viewer with 120fps instanced rendering and live Card inspection.
* **Deliverables:** Integrate `instanced_atlas.wgsl` (or Three.js `onBeforeCompile`) and `index.html` + `viewer.js` to enable raycast picking, 3D-to-2D SVG callout lines, and confidence heatmap diagnostics.

---

## 5. Card JSON Schema Specification

Every entity in `scene_cards.db` adheres to the following hierarchical schema:

```json
{
  "card_id": "furn_bookcase_01",
  "tier": "furniture",
  "parent_id": "room_living_01",
  "status": "LOCKED",
  "asset_strategy": "TRELLIS_MESH",
  "temporal_state": {
    "is_movable": true,
    "observed_in_takes": ["take_01_wide", "take_02_shifted"],
    "pose_per_take": {
      "take_01_wide": {"xyz": [1.20, 0.0, 0.45], "yaw_rad": 1.5708},
      "take_02_shifted": {"xyz": [0.85, 0.0, 0.45], "yaw_rad": 1.5708}
    }
  },
  "hypotheses": [
    {
      "label": "IKEA Billy Bookcase 80x28x202cm",
      "probability": 0.95,
      "source": "barcode_ocr + amazon_history_match"
    }
  ],
  "dimensions_m": [0.80, 0.28, 2.02],
  "dimension_confidence": 0.95,
  "center_xyz_zup": [1.20, 0.14, 1.01],
  "yaw_rad": 1.5708,
  "iou_score": 0.884,
  "notes": "Verified against frame 412; 2.5cm Victorian baseboard spacer added behind lower back panel."
}
```

---

## 6. Complete Python & WebGPU/WebGL Implementation Code

### Module 1: `ingest_video.py` (Monocular Video to Semantic 3D Point Cloud)

```python
import cv2
import torch
import numpy as np
import open3d as o3d
from PIL import Image
from transformers import AutoProcessor, AutoModelForZeroShotObjectDetection
from sam2.build_sam import build_sam2_video_predictor

STATIC_PROMPTS = [
    "wall", "crown molding", "baseboard", "wainscoting",
    "window frame", "doorframe", "floor", "ceiling", "built-in cabinet"
]
DYNAMIC_PROMPTS = [
    "bookcase", "desk", "chair", "sofa", "table",
    "lamp", "box", "book", "electronics"
]

def extract_keyframes(video_path: str, out_dir: str, step: int = 15):
    cap = cv2.VideoCapture(video_path)
    idx, saved = 0, 0
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        if idx % step == 0:
            cv2.imwrite(f"{out_dir}/{saved:05d}.jpg", frame)
            saved += 1
        idx += 1
    cap.release()
    return saved

def segment_and_lift(frames_dir: str, mast3r_pts3d: np.ndarray, mast3r_conf: np.ndarray, conf_thresh: float = 1.5):
    device = "cuda" if torch.cuda.is_available() else "cpu"

    dino_id = "IDEA-Research/grounding-dino-base"
    processor = AutoProcessor.from_pretrained(dino_id)
    dino_model = AutoModelForZeroShotObjectDetection.from_pretrained(dino_id).to(device)

    sam2_predictor = build_sam2_video_predictor("sam2_hiera_l.yaml", "sam2_hiera_large.pt", device=device)
    inference_state = sam2_predictor.init_state(video_path=frames_dir)

    all_prompts = ". ".join(STATIC_PROMPTS + DYNAMIC_PROMPTS) + "."
    first_frame = Image.open(f"{frames_dir}/00000.jpg")

    inputs = processor(images=first_frame, text=all_prompts, return_tensors="pt").to(device)
    with torch.no_grad():
        outputs = dino_model(**inputs)

    detections = processor.post_process_grounded_object_detection(
        outputs, inputs.input_ids, box_threshold=0.30, text_threshold=0.25, target_sizes=[first_frame.size[::-1]]
    )[0]

    obj_id_to_label = {}
    for obj_id, (box, label) in enumerate(zip(detections["boxes"], detections["text_labels"]), start=1):
        obj_id_to_label[obj_id] = label
        sam2_predictor.add_new_points_or_box(
            inference_state=inference_state, frame_idx=0, obj_id=obj_id, box=box.cpu().numpy()
        )

    all_points, all_colors, is_static_flags = [], [], []

    for frame_idx, out_obj_ids, out_mask_logits in sam2_predictor.propagate_in_video(inference_state):
        img = np.array(Image.open(f"{frames_dir}/{frame_idx:05d}.jpg"))
        pts = mast3r_pts3d[frame_idx]
        valid = mast3r_conf[frame_idx] > conf_thresh

        frame_static_map = np.zeros(img.shape[:2], dtype=bool)
        for oid, logits in zip(out_obj_ids, out_mask_logits):
            mask = (logits[0] > 0.0).cpu().numpy()
            if any(s in obj_id_to_label[oid] for s in STATIC_PROMPTS):
                frame_static_map |= mask

        all_points.append(pts[valid])
        all_colors.append(img[valid] / 255.0)
        is_static_flags.append(frame_static_map[valid])

    pcd = o3d.geometry.PointCloud()
    pcd.points = o3d.utility.Vector3dVector(np.vstack(all_points))
    pcd.colors = o3d.utility.Vector3dVector(np.vstack(all_colors))
    static_mask = np.concatenate(is_static_flags)

    return pcd, static_mask
```

---

### Module 2: `multi_take_diff.py` (Multi-Take Alignment & 3D Differencing)

```python
import numpy as np
import open3d as o3d

def align_and_diff_takes(pcd_take1, pcd_take2, static_mask_1, static_mask_2, voxel_size: float = 0.02):
    static_1 = pcd_take1.select_by_index(np.where(static_mask_1)[0])
    static_2 = pcd_take2.select_by_index(np.where(static_mask_2)[0])

    static_1.estimate_normals(o3d.geometry.KDTreeSearchParamHybrid(radius=voxel_size * 2, max_nn=30))
    static_2.estimate_normals(o3d.geometry.KDTreeSearchParamHybrid(radius=voxel_size * 2, max_nn=30))

    reg_result = o3d.pipelines.registration.registration_icp(
        source=static_2,
        target=static_1,
        max_correspondence_distance=voxel_size * 2.5,
        init=np.eye(4),
        estimation_method=o3d.pipelines.registration.TransformationEstimationPointToPlane()
    )

    pcd_take2_aligned = pcd_take2.transform(reg_result.transformation)

    dist_1_to_2 = np.asarray(pcd_take1.compute_point_cloud_distance(pcd_take2_aligned))
    dist_2_to_1 = np.asarray(pcd_take2_aligned.compute_point_cloud_distance(pcd_take1))

    change_threshold = voxel_size * 3.0

    moved_indices_t1 = np.where(dist_1_to_2 > change_threshold)[0]
    moved_points_t1 = pcd_take1.select_by_index(moved_indices_t1)
    labels = np.array(moved_points_t1.cluster_dbscan(eps=0.08, min_points=25))

    new_item_cards = []
    for cluster_id in range(labels.max() + 1):
        cluster_pts = moved_points_t1.select_by_index(np.where(labels == cluster_id)[0])
        bbox = cluster_pts.get_oriented_bounding_box()
        new_item_cards.append({
            "card_id": f"dynamic_item_{cluster_id:02d}",
            "tier": "prop",
            "is_movable": True,
            "certainty_discrete": 0.98,
            "center_xyz_zup": bbox.center.tolist(),
            "dimensions_m": bbox.extent.tolist(),
        })

    revealed_indices_t2 = np.where((dist_2_to_1 > change_threshold) & static_mask_2)[0]
    revealed_wall_pts = pcd_take2_aligned.select_by_index(revealed_indices_t2)

    return new_item_cards, revealed_wall_pts, reg_result.transformation
```

---

### Module 3: `constraint_solver.py` (Deterministic Inverse-Variance Layout Solver)

```python
import numpy as np
from scipy.optimize import minimize

def get_weight(conf: float) -> float:
    return (conf / (1.0 - conf + 1e-4)) ** 2

def solve_wall_furniture_layout(cards: dict) -> dict:
    w_wall = get_weight(cards["wall_north"]["confidence"])
    w_book = get_weight(cards["bookcase"]["confidence"])
    w_desk = get_weight(cards["desk"]["confidence"])

    x0 = np.array([
        cards["wall_north"]["width"],
        cards["bookcase"]["width"],
        cards["desk"]["width"],
        cards["bookcase"]["x_pos"],
        cards["desk"]["x_pos"],
    ])

    def loss_fn(vars):
        wall_w, book_w, desk_w, book_x, desk_x = vars
        err_wall = w_wall * (wall_w - cards["wall_north"]["width"]) ** 2
        err_book = w_book * (book_w - cards["bookcase"]["width"]) ** 2
        err_desk = w_desk * (desk_w - cards["desk"]["width"]) ** 2
        err_pos = 1.0 * ((book_x - cards["bookcase"]["x_pos"]) ** 2 + (desk_x - cards["desk"]["x_pos"]) ** 2)
        return err_wall + err_book + err_desk + err_pos

    constraints = [
        {"type": "ineq", "fun": lambda v: (v[3] - v[1] / 2.0)},
        {"type": "ineq", "fun": lambda v: (v[4] - v[2] / 2.0) - (v[3] + v[1] / 2.0)},
        {"type": "ineq", "fun": lambda v: v[0] - (v[4] + v[2] / 2.0)},
    ]

    res = minimize(loss_fn, x0, method="SLSQP", constraints=constraints)
    wall_w, book_w, desk_w, book_x, desk_x = res.x

    return {
        "wall_north_width": float(wall_w),
        "bookcase_width": float(book_w),
        "desk_width": float(desk_w),
        "bookcase_x": float(book_x),
        "desk_x": float(desk_x),
    }
```

---

### Module 4: `render_and_compare.py` (3D-to-2D Camera Overlay & IoU Verification)

```python
import cv2
import numpy as np

def get_3d_box_corners(center, extent, yaw_rad: float = 0.0) -> np.ndarray:
    dx, dy, dz = extent[0] / 2.0, extent[1] / 2.0, extent[2] / 2.0
    corners = np.array([
        [-dx, -dy, -dz], [ dx, -dy, -dz], [ dx,  dy, -dz], [-dx,  dy, -dz],
        [-dx, -dy,  dz], [ dx, -dy,  dz], [ dx,  dy,  dz], [-dx,  dy,  dz]
    ])
    R = np.array([
        [np.cos(yaw_rad), -np.sin(yaw_rad), 0],
        [np.sin(yaw_rad),  np.cos(yaw_rad), 0],
        [0,                0,               1]
    ])
    return (corners @ R.T) + np.array(center)

def render_and_compare(frame_rgb, sam2_gt_mask, card_center, card_extent, card_yaw, K, T_world_to_cam):
    H, W = frame_rgb.shape[:2]
    corners_3d = get_3d_box_corners(card_center, card_extent, card_yaw)

    corners_hom = np.hstack([corners_3d, np.ones((8, 1))])
    corners_cam = (T_world_to_cam @ corners_hom.T).T[:, :3]

    pts_2d = (K @ corners_cam.T).T
    pts_2d = (pts_2d[:, :2] / pts_2d[:, 2:3]).astype(np.int32)

    rendered_mask = np.zeros((H, W), dtype=np.uint8)
    hull = cv2.convexHull(pts_2d)
    cv2.fillConvexPoly(rendered_mask, hull, 1)

    gt_bool = sam2_gt_mask.astype(bool)
    rend_bool = rendered_mask.astype(bool)
    intersection = np.logical_and(gt_bool, rend_bool).sum()
    union = np.logical_or(gt_bool, rend_bool).sum()
    iou_score = float(intersection / (union + 1e-6))

    overlay = frame_rgb.copy()
    overlay[gt_bool] = (overlay[gt_bool] * 0.6 + np.array([255, 0, 0]) * 0.4).astype(np.uint8)

    edges = [(0,1),(1,2),(2,3),(3,0), (4,5),(5,6),(6,7),(7,4), (0,4),(1,5),(2,6),(3,7)]
    for i, j in edges:
        cv2.line(overlay, tuple(pts_2d[i]), tuple(pts_2d[j]), (0, 255, 0), 2)

    status = "VERIFIED" if iou_score >= 0.80 else "CONFLICT_RECHECK_HYPOTHESIS"
    return iou_score, status, overlay
```

---

### Module 5: `card_arbiter.py` (LLM Multi-Source Convergence Judge)

```python
import json
from pydantic import BaseModel, Field
from typing import List, Literal, Optional
from google import genai
from google.genai import types

class UpdatedHypothesis(BaseModel):
    label: str
    probability: float = Field(ge=0.0, le=1.0)
    reasoning: str

class ArbiterDecision(BaseModel):
    updated_hypotheses: List[UpdatedHypothesis]
    revised_dimensions_m: Optional[List[float]] = Field(
        default=None, description="[width, depth, height] in meters if external specs override scan"
    )
    dimension_confidence: float = Field(ge=0.0, le=1.0)
    next_action: Literal[
        "LOCK_AND_GENERATE_ASSET",
        "RERUN_CONSTRAINT_SOLVER",
        "REQUEST_CLOSEUP_CROP",
        "ADD_GAP_HYPOTHESIS"
    ]
    notes_for_card: str

def arbitrate_card(card_json: dict, external_clues: dict, iou_score: Optional[float] = None) -> ArbiterDecision:
    client = genai.Client()

    prompt = f"""
    You are the Spatial Scene Graph Arbiter for a 3D reconstruction pipeline scanning a cluttered 1895 Victorian unit.
    Evaluate the current Card state, external evidence, and Render-and-Compare IoU score.

    RULES:
    1. Exact product matches (OCR ISBN/barcode + purchase history) override noisy video point-cloud dimensions.
    2. If IoU score < 0.80 after the constraint solver moved an item flush against a wall, suspect an occluded Victorian architectural feature (radiator, baseboard depth, wainscoting) and trigger ADD_GAP_HYPOTHESIS.
    3. Only choose LOCK_AND_GENERATE_ASSET when top hypothesis probability >= 0.90 AND (IoU >= 0.80 or item is a small prop).

    CURRENT CARD:
    {json.dumps(card_json, indent=2)}

    NEW EXTERNAL CLUES (OCR, Purchase History, VLM Visual Notes):
    {json.dumps(external_clues, indent=2)}

    LATEST RENDER-AND-COMPARE IOU SCORE: {iou_score}
    """

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=ArbiterDecision,
            temperature=0.1,
        ),
    )
    return ArbiterDecision.model_validate_json(response.text)
```

---

### Module 6: `extract_molding_profile.py` & `sweep_molding.py` (Victorian Trim CAD Generator)

```python
import numpy as np
import trimesh
from scipy.signal import savgol_filter
from scipy.interpolate import splprep, splev
from shapely.geometry import Polygon

def extract_molding_cross_section(
    trim_points_3d: np.ndarray,
    wall_normal: np.ndarray,
    up_vector: np.ndarray = np.array([0.0, 0.0, 1.0]),
    num_bins: int = 40
) -> Polygon:
    n_vec = wall_normal / np.linalg.norm(wall_normal)
    u_vec = up_vector / np.linalg.norm(up_vector)

    origin = trim_points_3d.mean(axis=0)
    rel_pts = trim_points_3d - origin

    depth_x = rel_pts @ n_vec
    height_y = rel_pts @ u_vec

    depth_x -= np.percentile(depth_x, 2)
    height_y -= np.min(height_y)

    y_bins = np.linspace(0, np.max(height_y), num_bins + 1)
    profile_x, profile_y = [], []

    for i in range(num_bins):
        mask = (height_y >= y_bins[i]) & (height_y < y_bins[i + 1])
        if np.sum(mask) >= 3:
            profile_x.append(np.median(depth_x[mask]))
            profile_y.append(0.5 * (y_bins[i] + y_bins[i + 1]))

    profile_x = np.array(profile_x)
    profile_y = np.array(profile_y)

    if len(profile_x) >= 7:
        profile_x = savgol_filter(profile_x, window_length=7, polyorder=2)

    profile_x = np.clip(profile_x, 0.0, None)
    front_curve = list(zip(profile_x, profile_y))
    closed_ring = [(0.0, 0.0)] + front_curve + [(0.0, float(profile_y[-1]))]

    return Polygon(closed_ring).buffer(0)

def generate_curved_bay_path(control_points_3d: list, num_samples: int = 60) -> np.ndarray:
    pts = np.array(control_points_3d)
    degree = min(3, len(pts) - 1)
    tck, _ = splprep([pts[:, 0], pts[:, 1], pts[:, 2]], s=0.0, k=degree)
    u_fine = np.linspace(0, 1, num_samples)
    x, y, z = splev(u_fine, tck)
    return np.vstack([x, y, z]).T

def export_molding_glb(profile_poly: Polygon, path_3d: np.ndarray, out_glb_path: str) -> int:
    molding_mesh = trimesh.creation.sweep_polygon(profile_poly, path_3d)
    molding_mesh.visual.material = trimesh.visual.material.PBRMaterial(
        baseColorFactor=[242, 238, 228, 255],
        roughnessFactor=0.45,
        metallicFactor=0.0
    )
    rot_z_to_y = trimesh.transformations.rotation_matrix(-np.pi / 2.0, [1, 0, 0])
    molding_mesh.apply_transform(rot_z_to_y)
    molding_mesh.export(out_glb_path)
    return len(molding_mesh.faces)
```

---

### Module 7: `pack_spine_atlas.py` & `export_webgpu_scene.py` (Texture Atlas & WebGPU Compiler)

```python
import json
import trimesh
import numpy as np
from pathlib import Path
from PIL import Image

def pack_texture_atlas(crop_records: list, atlas_size: int = 2048, padding: int = 4, out_dir: str = "./dist_scene/assets"):
    out_path = Path(out_dir)
    out_path.mkdir(parents=True, exist_ok=True)

    loaded_crops = []
    for rec in crop_records:
        img = Image.open(rec["crop_path"]).convert("RGBA")
        loaded_crops.append((rec["card_id"], img))
    loaded_crops.sort(key=lambda x: x[1].height, reverse=True)

    atlas = Image.new("RGBA", (atlas_size, atlas_size), (0, 0, 0, 0))
    uv_lookup = {}
    cursor_x, cursor_y, row_height = padding, padding, 0

    for card_id, img in loaded_crops:
        w, h = img.size
        if h > 512:
            scale_ratio = 512.0 / h
            w, h = int(w * scale_ratio), 512
            img = img.resize((w, h), Image.Resampling.LANCZOS)

        if cursor_x + w + padding > atlas_size:
            cursor_x = padding
            cursor_y += row_height + padding
            row_height = 0

        if cursor_y + h + padding > atlas_size:
            raise RuntimeError(f"Atlas {atlas_size}x{atlas_size} full! Increase atlas_size to 4096.")

        atlas.paste(img, (cursor_x, cursor_y))
        uv_lookup[card_id] = [
            round(cursor_x / atlas_size, 6),
            round(cursor_y / atlas_size, 6),
            round(w / atlas_size, 6),
            round(h / atlas_size, 6)
        ]

        cursor_x += w + padding
        row_height = max(row_height, h)

    atlas_file = out_path / "books_spine_atlas.png"
    atlas.save(atlas_file)
    return str(atlas_file), uv_lookup

def compile_webgpu_manifest(verified_cards: list, uv_lookup: dict, output_folder: str = "./dist_scene"):
    out_dir = Path(output_folder)
    assets_dir = out_dir / "assets"
    assets_dir.mkdir(parents=True, exist_ok=True)

    unit_box = trimesh.creation.box(extents=[1.0, 1.0, 1.0])
    unit_box.export(assets_dir / "unit_book_1x1x1.glb")

    scene_manifest = {
        "schema_version": "1.1",
        "coordinate_system": "Y_UP_RIGHT_HANDED",
        "units": "meters",
        "nodes": {},
        "instanced_groups": {
            "archetype_hardcover_book": {
                "base_glb_url": "./assets/unit_book_1x1x1.glb",
                "atlas_texture_url": "./assets/books_spine_atlas.png",
                "instance_count": 0,
                "instances": []
            }
        }
    }

    for card in verified_cards:
        cid = card["card_id"]
        x, y, z = card["center_xyz_zup"]
        webgpu_pos = [x, z, -y]

        if card.get("asset_strategy") == "INSTANCED_BOOK":
            w, d, h = card["dimensions_m"]
            scene_manifest["instanced_groups"]["archetype_hardcover_book"]["instances"].append({
                "card_id": cid,
                "position": webgpu_pos,
                "quaternion": [0.0, 0.0, 0.0, 1.0],
                "scale": [w, h, d],
                "uv_offset_scale": uv_lookup.get(cid, [0.0, 0.0, 1.0, 1.0]),
                "card_metadata": {
                    "label": card.get("top_label", cid),
                    "confidence": card.get("confidence", 0.9),
                    "iou_verified": card.get("iou_score"),
                    "provenance_notes": card.get("notes", "")
                }
            })
        else:
            scene_manifest["nodes"][cid] = {
                "id": cid,
                "parent_id": card.get("parent_id", "root"),
                "tier": card["tier"],
                "glb_url": f"./assets/{cid}.glb",
                "dimensions_m": card["dimensions_m"],
                "transform": {
                    "position": webgpu_pos,
                    "rotation_euler_rad": [0.0, card.get("yaw_rad", 0.0), 0.0],
                    "scale": [1.0, 1.0, 1.0]
                },
                "card_metadata": {
                    "label": card.get("top_label", cid),
                    "confidence": card.get("confidence", 0.9),
                    "iou_verified": card.get("iou_score"),
                    "provenance_notes": card.get("notes", "")
                }
            }

    book_group = scene_manifest["instanced_groups"]["archetype_hardcover_book"]
    book_group["instance_count"] = len(book_group["instances"])

    manifest_path = out_dir / "scene_manifest.json"
    with open(manifest_path, "w") as f:
        json.dump(scene_manifest, f, indent=2)
    return str(manifest_path)
```

---

### Module 8: `pipeline_runner.py` (SQLite Card Store & Master Orchestrator)

```python
import json
import sqlite3
from typing import Dict, Any
from render_and_compare import render_and_compare
from card_arbiter import arbitrate_card
from export_webgpu_scene import compile_webgpu_manifest

class CardDatabase:
    def __init__(self, db_path: str = "scene_cards.db"):
        self.conn = sqlite3.connect(db_path)
        self.conn.execute("""
            CREATE TABLE IF NOT EXISTS cards (
                card_id TEXT PRIMARY KEY,
                tier TEXT,
                parent_id TEXT,
                status TEXT,
                confidence REAL,
                data_json TEXT
            )
        """)
        self.conn.commit()

    def upsert_card(self, card: Dict[str, Any]):
        self.conn.execute("""
            INSERT INTO cards (card_id, tier, parent_id, status, confidence, data_json)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(card_id) DO UPDATE SET
                tier=excluded.tier,
                parent_id=excluded.parent_id,
                status=excluded.status,
                confidence=excluded.confidence,
                data_json=excluded.data_json
        """, (
            card["card_id"],
            card["tier"],
            card.get("parent_id", "root"),
            card.get("status", "HYPOTHESIS"),
            card.get("confidence", 0.5),
            json.dumps(card)
        ))
        self.conn.commit()

    def get_cards_by_tier(self, tier: str):
        cur = self.conn.execute("SELECT data_json FROM cards WHERE tier = ?", (tier,))
        return [json.loads(row[0]) for row in cur.fetchall()]

    def get_all_locked_cards(self):
        cur = self.conn.execute("SELECT data_json FROM cards WHERE status = 'LOCKED'")
        return [json.loads(row[0]) for row in cur.fetchall()]

def run_coarse_to_fine_pipeline(db: CardDatabase, clues_by_card: dict, frame_data_by_card: dict, uv_lookup: dict, max_iters: int = 3):
    for tier in ["room", "furniture", "prop"]:
        for _ in range(max_iters):
            cards = db.get_cards_by_tier(tier)
            unresolved = [c for c in cards if c.get("status") != "LOCKED"]
            if not unresolved:
                break

            for card in unresolved:
                cid = card["card_id"]
                iou_score = None

                if cid in frame_data_by_card:
                    fdata = frame_data_by_card[cid]
                    iou_score, _, _ = render_and_compare(
                        fdata["frame_rgb"],
                        fdata["sam2_mask"],
                        card["center_xyz_zup"],
                        card["dimensions_m"],
                        card.get("yaw_rad", 0.0),
                        fdata["K"],
                        fdata["T_world_to_cam"]
                    )
                    card["iou_score"] = round(float(iou_score), 4)

                decision = arbitrate_card(card, clues_by_card.get(cid, {}), iou_score=iou_score)
                top_hyp = max(decision.updated_hypotheses, key=lambda h: h.probability)
                card["top_label"] = top_hyp.label
                card["confidence"] = top_hyp.probability
                card["notes"] = decision.notes_for_card

                if decision.revised_dimensions_m:
                    card["dimensions_m"] = decision.revised_dimensions_m

                if decision.next_action == "LOCK_AND_GENERATE_ASSET":
                    card["status"] = "LOCKED"
                elif decision.next_action == "ADD_GAP_HYPOTHESIS":
                    card["has_rear_gap_hypothesis"] = True
                    card["status"] = "NEEDS_RESOLVE"
                else:
                    card["status"] = "NEEDS_RESOLVE"

                db.upsert_card(card)

    locked_cards = db.get_all_locked_cards()
    compile_webgpu_manifest(locked_cards, uv_lookup, output_folder="./dist_scene")
```

---

### Module 9: WebGPU WGSL Shader & Interactive Card Inspection Viewer

#### A. `instanced_atlas.wgsl` (Native WebGPU Instanced Atlas Shader)
```wgsl
struct CameraUniforms {
    viewProj: mat4x4<f32>,
};
@group(0) @binding(0) var<uniform> camera: CameraUniforms;
@group(1) @binding(0) var atlasSampler: sampler;
@group(1) @binding(1) var atlasTexture: texture_2d<f32>;

struct VertexInput {
    @location(0) position: vec3<f32>,
    @location(1) normal: vec3<f32>,
    @location(2) uv: vec2<f32>,
    @location(3) modelCol0: vec4<f32>,
    @location(4) modelCol1: vec4<f32>,
    @location(5) modelCol2: vec4<f32>,
    @location(6) modelCol3: vec4<f32>,
    @location(7) uvRect: vec4<f32>,
};

struct VertexOutput {
    @builtin(position) clipPos: vec4<f32>,
    @location(0) atlasUv: vec2<f32>,
    @location(1) worldNormal: vec3<f32>,
};

@vertex
fn vs_main(in: VertexInput) -> VertexOutput {
    let modelMatrix = mat4x4<f32>(in.modelCol0, in.modelCol1, in.modelCol2, in.modelCol3);
    var out: VertexOutput;
    out.clipPos = camera.viewProj * modelMatrix * vec4<f32>(in.position, 1.0);
    out.atlasUv = in.uv * in.uvRect.zw + in.uvRect.xy;
    out.worldNormal = (modelMatrix * vec4<f32>(in.normal, 0.0)).xyz;
    return out;
}

@fragment
fn fs_main(in: VertexOutput) -> @location(0) vec4<f32> {
    let albedo = textureSample(atlasTexture, atlasSampler, in.atlasUv);
    let lightDir = normalize(vec3<f32>(0.4, 0.9, 0.3));
    let ndotl = max(dot(normalize(in.worldNormal), lightDir), 0.25);
    return vec4<f32>(albedo.rgb * ndotl, albedo.a);
}
```

#### B. `index.html` & `viewer.js` (Interactive Card Inspection HUD)
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Neuro-Symbolic Victorian Scene Graph Viewer</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, sans-serif; }
    body { overflow: hidden; background: #0f1115; color: #e2e8f0; }
    #viewport { width: 100vw; height: 100vh; display: block; }
    #callout-svg { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 10; }
    #layer-controls {
      position: fixed; top: 16px; left: 16px; z-index: 20;
      background: rgba(18, 22, 29, 0.85); backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.12); border-radius: 10px;
      padding: 12px 16px; display: flex; flex-direction: column; gap: 8px;
    }
    #layer-controls h4 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #94a3b8; }
    label.toggle { display: flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer; }
    #card-drawer {
      position: fixed; top: 16px; right: 16px; width: 340px; max-height: calc(100vh - 32px);
      overflow-y: auto; z-index: 20;
      background: rgba(18, 22, 29, 0.90); backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 12px;
      padding: 18px; display: none; flex-direction: column; gap: 14px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
    }
    #card-drawer.open { display: flex; }
    .badge-row { display: flex; gap: 8px; flex-wrap: wrap; }
    .badge {
      font-size: 11px; font-weight: 600; padding: 3px 8px; border-radius: 999px;
      background: rgba(56, 189, 248, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3);
    }
    .badge.verified { background: rgba(34, 197, 94, 0.15); color: #4ade80; border-color: rgba(34, 197, 94, 0.3); }
    .section-title { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #94a3b8; margin-bottom: 4px; }
    .metric-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .metric-box { background: rgba(255, 255, 255, 0.04); padding: 8px 10px; border-radius: 8px; }
    .metric-val { font-size: 15px; font-weight: 600; color: #f8fafc; }
    .notes-box {
      font-size: 12px; line-height: 1.5; color: #cbd5e1;
      background: rgba(0, 0, 0, 0.3); padding: 10px; border-radius: 8px;
      border-left: 3px solid #38bdf8;
    }
    .close-btn { align-self: flex-end; background: none; border: none; color: #94a3b8; font-size: 18px; cursor: pointer; }
  </style>
</head>
<body>
  <canvas id="viewport"></canvas>
  <svg id="callout-svg"></svg>
  <div id="layer-controls">
    <h4>Scene Graph Layers</h4>
    <label class="toggle"><input type="checkbox" data-tier="room" checked /> Victorian Room & Trim</label>
    <label class="toggle"><input type="checkbox" data-tier="furniture" checked /> Furniture Blockouts</label>
    <label class="toggle"><input type="checkbox" data-tier="prop" checked /> Books & Clutter Props</label>
    <label class="toggle"><input type="checkbox" id="toggle-conf-tint" /> Color-Code by Confidence</label>
  </div>
  <aside id="card-drawer">
    <div style="display:flex; justify-content:space-between; align-items:center;">
      <span id="card-id-label" style="font-family:monospace; font-size:12px; color:#94a3b8;"></span>
      <button class="close-btn" id="close-drawer">&times;</button>
    </div>
    <h2 id="card-title" style="font-size:18px; line-height:1.3;"></h2>
    <div class="badge-row" id="card-badges"></div>
    <div>
      <div class="section-title">Verification & Scale</div>
      <div class="metric-grid">
        <div class="metric-box"><div class="section-title">Confidence</div><div class="metric-val" id="card-conf"></div></div>
        <div class="metric-box"><div class="section-title">Render-Compare IoU</div><div class="metric-val" id="card-iou"></div></div>
        <div class="metric-box" style="grid-column: span 2;"><div class="section-title">Metric Dimensions (W x H x D)</div><div class="metric-val" id="card-dims"></div></div>
      </div>
    </div>
    <div>
      <div class="section-title">Arbiter Convergence Notes</div>
      <div class="notes-box" id="card-notes"></div>
    </div>
  </aside>
  <script type="module" src="./viewer.js"></script>
</body>
</html>
```

```javascript
// viewer.js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const canvas = document.getElementById('viewport');
const svg = document.getElementById('callout-svg');
const drawer = document.getElementById('card-drawer');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f1115);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.05, 50);
camera.position.set(2.5, 1.8, 3.2);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

scene.add(new THREE.AmbientLight(0xffffff, 0.65));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
dirLight.position.set(3, 5, 4);
scene.add(dirLight);

const pickableMeshes = [];
const tierGroups = { room: new THREE.Group(), furniture: new THREE.Group(), prop: new THREE.Group() };
Object.values(tierGroups).forEach((g) => scene.add(g));

let selectedTarget = null;
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

window.addEventListener('pointerdown', (e) => {
  if (e.target !== canvas) return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pickableMeshes, false);

  if (hits.length > 0) {
    const hit = hits[0];
    const mesh = hit.object;
    if (mesh.isInstancedMesh && hit.instanceId !== undefined) {
      const instRecord = mesh.userData.instances[hit.instanceId];
      const matrix = new THREE.Matrix4();
      mesh.getMatrixAt(hit.instanceId, matrix);
      const pos = new THREE.Vector3().setFromMatrixPosition(matrix);
      openCardDrawer(instRecord.card_id, instRecord.scale, instRecord.card_metadata, pos);
    } else if (mesh.userData.nodeRecord) {
      const node = mesh.userData.nodeRecord;
      const pos = new THREE.Vector3(...node.transform.position);
      openCardDrawer(node.id, node.dimensions_m || [0.1, 0.1, 0.1], node.card_metadata, pos);
    }
  }
});

function openCardDrawer(cardId, dims, meta, worldPos) {
  selectedTarget = { worldPos, cardData: meta };
  document.getElementById('card-id-label').textContent = cardId;
  document.getElementById('card-title').textContent = meta.label || 'Unlabeled Entity';
  document.getElementById('card-conf').textContent = `${((meta.confidence || 0) * 100).toFixed(1)}%`;
  document.getElementById('card-iou').textContent = meta.iou_verified ? meta.iou_verified.toFixed(3) : 'N/A';
  document.getElementById('card-dims').textContent =
    `${(dims[0] * 100).toFixed(1)} x ${(dims[1] * 100).toFixed(1)} x ${(dims[2] * 100).toFixed(1)} cm`;
  document.getElementById('card-notes').textContent = meta.provenance_notes || 'No arbiter notes logged.';

  const badges = document.getElementById('card-badges');
  badges.innerHTML = '';
  if (meta.iou_verified >= 0.80) badges.innerHTML += `<span class="badge verified">IoU Verified</span>`;
  if (meta.confidence >= 0.90) badges.innerHTML += `<span class="badge">Locked CAD</span>`;
  drawer.classList.add('open');
}

document.getElementById('close-drawer').addEventListener('click', () => {
  drawer.classList.remove('open');
  selectedTarget = null;
  svg.innerHTML = '';
});

document.querySelectorAll('#layer-controls input[data-tier]').forEach((checkbox) => {
  checkbox.addEventListener('change', (e) => {
    const tier = e.target.dataset.tier;
    if (tierGroups[tier]) tierGroups[tier].visible = e.target.checked;
  });
});

document.getElementById('toggle-conf-tint').addEventListener('change', (e) => {
  const showHeatmap = e.target.checked;
  pickableMeshes.forEach((mesh) => {
    if (mesh.isInstancedMesh) {
      const color = new THREE.Color();
      mesh.userData.instances.forEach((inst, i) => {
        const c = inst.card_metadata.confidence || 0.5;
        showHeatmap ? color.setHSL(c * 0.33, 0.85, 0.5) : color.setHex(0xffffff);
        mesh.setColorAt(i, color);
      });
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    } else if (mesh.material) {
      const c = mesh.userData.nodeRecord?.card_metadata?.confidence || 0.5;
      showHeatmap ? mesh.material.color.setHSL(c * 0.33, 0.85, 0.5) : mesh.material.color.setHex(0xffffff);
    }
  });
});

function updateCalloutOverlay() {
  if (!selectedTarget) return;
  const projected = selectedTarget.worldPos.clone().project(camera);
  if (projected.z > 1.0) { svg.innerHTML = ''; return; }
  const x = (projected.x * 0.5 + 0.5) * window.innerWidth;
  const y = (-projected.y * 0.5 + 0.5) * window.innerHeight;
  const drawerRect = drawer.getBoundingClientRect();
  const targetX = drawerRect.left;
  const targetY = drawerRect.top + 36;
  svg.innerHTML = `
    <circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#38bdf8" stroke-width="2" />
    <circle cx="${x}" cy="${y}" r="2" fill="#38bdf8" />
    <polyline points="${x},${y} ${x + 30},${targetY} ${targetX},${targetY}"
              fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 3" />
  `;
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  updateCalloutOverlay();
  renderer.render(scene, camera);
}
animate();
```
