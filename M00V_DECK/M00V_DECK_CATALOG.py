#!/usr/bin/env python3
"""M00V tool catalog: populate the MYND with Cards for every tool, representation,
and connection in our arsenal.

Tools are Cards. Representations are Cards. The connections between them are ACXs.
The graph structure reveals which paths are possible — you don't declare a pipeline,
you traverse the graph. Order is discovered, not prescribed.

Usage:
    python catalog.py write          # write/update all catalog cards to the MYND
    python catalog.py show           # show the catalog as a table
    python catalog.py paths photos cards  # find all paths from photos to cards
"""
from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from importlib import import_module
loop = import_module("M00V_DECK_LOOP")
put, load, tick, score = loop.put, loop.load, loop.tick, loop.score

MYND = Path(os.environ.get("M00V_MYND", HERE / "M00V_DECK_DATA.jsonl"))
SYLF = "M00V"

# ── representations: the data types that flow between tools ─────────────────

REPRESENTATIONS = [
    {"id": "rep:photos",       "name": "photos",       "act": "2D images of the space"},
    {"id": "rep:video",        "name": "video",        "act": "video walkthrough of the space"},
    {"id": "rep:lidar-scan",   "name": "lidar scan",   "act": "phone LiDAR point cloud (PLY/OBJ)"},
    {"id": "rep:pointcloud",   "name": "point cloud",  "act": "3D points with optional color/confidence"},
    {"id": "rep:depth-maps",   "name": "depth maps",   "act": "per-pixel metric depth (meters)"},
    {"id": "rep:video-depth",  "name": "video depth",  "act": "temporally consistent depth sequence"},
    {"id": "rep:mesh",         "name": "mesh",         "act": "triangle mesh (PLY/OBJ/GLB)"},
    {"id": "rep:gaussians",    "name": "gaussian splat","act": "3D Gaussian splat (.ply)"},
    {"id": "rep:normals",      "name": "surface normals","act": "per-pixel surface normal maps"},
    {"id": "rep:cameras",      "name": "camera poses",  "act": "per-frame camera extrinsics + intrinsics"},
    {"id": "rep:2d-boxes",     "name": "2D detections",  "act": "bounding boxes with labels per image"},
    {"id": "rep:2d-masks",     "name": "2D masks",       "act": "per-object segmentation masks in 2D"},
    {"id": "rep:3d-segments",  "name": "3D segments",    "act": "per-object clusters in 3D point cloud"},
    {"id": "rep:obbs",         "name": "oriented boxes", "act": "oriented bounding boxes with dimensions"},
    {"id": "rep:scene-graph",  "name": "scene graph",    "act": "structured graph: rooms/walls/objects with relations"},
    {"id": "rep:floorplan",    "name": "floor plan",     "act": "2D layout of walls/doors/windows"},
    {"id": "rep:cad",          "name": "parametric CAD",  "act": "editable STEP/BREP geometry"},
    {"id": "rep:object-mesh",  "name": "object mesh",    "act": "single-object textured mesh from crop"},
    {"id": "rep:embeddings",   "name": "visual embeddings","act": "per-object feature vectors for similarity search"},
    {"id": "rep:product-id",   "name": "product ID",     "act": "manufacturer/model/specs from identification"},
    {"id": "rep:cards",        "name": "M00V Cards",     "act": "objects with id/type/name/position/dimensions"},
    {"id": "rep:scored-cards", "name": "scored Cards",   "act": "Cards with convergence confidence scores"},
    {"id": "rep:rgbd",         "name": "RGB-D",          "act": "color images paired with aligned depth maps"},
    {"id": "rep:3dgs-segments","name": "3DGS segments",  "act": "per-object identity labels on 3D Gaussians"},
    {"id": "rep:semantic-3dgs","name": "semantic 3DGS",  "act": "language-embedded 3D Gaussians queryable by text"},
    {"id": "rep:animated-mesh","name": "animated mesh",  "act": "rigged/deforming mesh sequence (4D)"},
    {"id": "rep:depth-splat",  "name": "depth + splat",  "act": "joint depth maps and 3DGS from multi-view"},
]

# ── tools: models and repos that transform representations ──────────────────
# each tool: id, name, act, takes (rep ids), gives (rep ids), evidence_kind, source (repo/paper)

TOOLS = [
    # ── reconstruct: photos/video → 3D geometry ──
    {"id": "tool:vggt",     "name": "VGGT",     "act": "feed-forward multi-view → point cloud + cameras in seconds",
     "takes": ["rep:photos"], "gives": ["rep:pointcloud", "rep:depth-maps", "rep:cameras"],
     "evidence_kind": "neural_reconstruction", "source": "facebook/VGGT-1B",
     "notes": "single forward pass, no alignment loop"},

    {"id": "tool:mast3r",   "name": "MASt3R",   "act": "pairwise dense matching + global alignment → metric point cloud",
     "takes": ["rep:photos"], "gives": ["rep:pointcloud", "rep:cameras"],
     "evidence_kind": "neural_reconstruction", "source": "naver/MASt3R_ViTLarge"},

    {"id": "tool:fast3r",   "name": "Fast3R",   "act": "multi-view parallel reconstruction, 1000+ frames in one pass",
     "takes": ["rep:photos"], "gives": ["rep:pointcloud", "rep:cameras"],
     "evidence_kind": "neural_reconstruction", "source": "earslan-vl/fast3r"},

    {"id": "tool:cut3r",    "name": "CUT3R",    "act": "stateful recurrent model for continuous video → metric pointmaps",
     "takes": ["rep:video"], "gives": ["rep:pointcloud", "rep:depth-maps", "rep:cameras"],
     "evidence_kind": "neural_reconstruction", "source": "CUT3R"},

    {"id": "tool:slam3r",   "name": "SLAM3R",   "act": "real-time dense monocular SLAM, 20+ FPS",
     "takes": ["rep:video"], "gives": ["rep:pointcloud", "rep:cameras"],
     "evidence_kind": "neural_reconstruction", "source": "PKU-VCL-3DV/SLAM3R"},

    {"id": "tool:mast3r-slam", "name": "MASt3R-SLAM", "act": "real-time dense SLAM, no calibration needed",
     "takes": ["rep:video"], "gives": ["rep:pointcloud", "rep:cameras"],
     "evidence_kind": "neural_reconstruction", "source": "edexheim/mast3r-slam"},

    {"id": "tool:solv3r",   "name": "Solv3R",   "act": "3D looped transformer, offline/incremental/streaming",
     "takes": ["rep:photos", "rep:video"], "gives": ["rep:pointcloud", "rep:depth-maps", "rep:cameras"],
     "evidence_kind": "neural_reconstruction", "source": "jgkwak/solv3r"},

    {"id": "tool:hy-world",  "name": "HY-World 2.0", "act": "Tencent world model → point cloud/depth/normals/3DGS",
     "takes": ["rep:photos", "rep:video"], "gives": ["rep:pointcloud", "rep:depth-maps", "rep:normals", "rep:gaussians"],
     "evidence_kind": "neural_reconstruction", "source": "tencent/HY-World-2.0"},

    {"id": "tool:colmap",   "name": "COLMAP",   "act": "classical SfM + dense reconstruction — gold standard baseline",
     "takes": ["rep:photos"], "gives": ["rep:pointcloud", "rep:mesh", "rep:cameras"],
     "evidence_kind": "photogrammetry", "source": "colmap/colmap"},

    {"id": "tool:meshroom", "name": "Meshroom", "act": "node-based classical photogrammetry (AliceVision), MPL-2.0",
     "takes": ["rep:photos"], "gives": ["rep:mesh", "rep:pointcloud", "rep:cameras"],
     "evidence_kind": "photogrammetry", "source": "alicevision/Meshroom"},

    # ── reconstruct: splats + mesh extraction ──
    {"id": "tool:nerfstudio","name": "Nerfstudio/gsplat", "act": "train NeRF or 3DGS from posed images",
     "takes": ["rep:photos", "rep:cameras"], "gives": ["rep:gaussians", "rep:mesh"],
     "evidence_kind": "neural_reconstruction", "source": "nerfstudio-project/nerfstudio"},

    {"id": "tool:2dgs",     "name": "2DGS/SuGaR", "act": "surface-aligned disk gaussians → clean watertight mesh via TSDF",
     "takes": ["rep:photos", "rep:cameras"], "gives": ["rep:mesh", "rep:gaussians"],
     "evidence_kind": "neural_reconstruction", "source": "hbb1/2d-gaussian-splatting"},

    {"id": "tool:recon3d",  "name": "recon3d",  "act": "VGGT poses → metric 3DGS in minutes, one command",
     "takes": ["rep:video"], "gives": ["rep:gaussians", "rep:cameras"],
     "evidence_kind": "neural_reconstruction", "source": "recon3d"},

    {"id": "tool:splatt3r", "name": "Splatt3R", "act": "zero-shot feed-forward 3DGS from uncalibrated pairs",
     "takes": ["rep:photos"], "gives": ["rep:gaussians"],
     "evidence_kind": "neural_reconstruction", "source": "Splatt3R"},

    # ── depth: single image/video → metric depth ──
    {"id": "tool:da3",      "name": "Depth Anything 3", "act": "metric monocular depth + camera poses from video",
     "takes": ["rep:photos", "rep:video"], "gives": ["rep:depth-maps", "rep:cameras"],
     "evidence_kind": "vision_model", "source": "DepthAnything/Depth-Anything-V3"},

    {"id": "tool:depthpro2","name": "DepthPro2", "act": "Apple metric depth + focal length, 24M–872M params, video stable",
     "takes": ["rep:photos", "rep:video"], "gives": ["rep:depth-maps"],
     "evidence_kind": "vision_model", "source": "apple/ml-depth-pro-2"},

    {"id": "tool:da2",      "name": "Depth Anything V2", "act": "metric monocular depth, 3 model sizes",
     "takes": ["rep:photos"], "gives": ["rep:depth-maps"],
     "evidence_kind": "vision_model", "source": "DepthAnything/Depth-Anything-V2"},

    {"id": "tool:unidepth",  "name": "UniDepth V2", "act": "metric depth, torch.hub loadable",
     "takes": ["rep:photos"], "gives": ["rep:depth-maps"],
     "evidence_kind": "vision_model", "source": "lpiccinelli-eth/UniDepth"},

    {"id": "tool:unik3d",   "name": "UniK3D",   "act": "fastest metric depth: 88ms at 518×518",
     "takes": ["rep:photos"], "gives": ["rep:depth-maps"],
     "evidence_kind": "vision_model", "source": "lpiccinelli-eth/UniK3D"},

    {"id": "tool:moge2",    "name": "MoGe-2",   "act": "affine-invariant + metric depth, sharp geometric boundaries",
     "takes": ["rep:photos"], "gives": ["rep:depth-maps"],
     "evidence_kind": "vision_model", "source": "MoGe-2"},

    {"id": "tool:video-depth-anything", "name": "Video Depth Anything", "act": "temporally consistent flicker-free video depth",
     "takes": ["rep:video"], "gives": ["rep:video-depth"],
     "evidence_kind": "vision_model", "source": "Video-Depth-Anything"},

    # ── segment: 2D and 3D ──
    {"id": "tool:sam2",     "name": "SAM2",     "act": "promptable 2D segmentation + video tracking",
     "takes": ["rep:photos", "rep:video"], "gives": ["rep:2d-masks"],
     "evidence_kind": "vision_model", "source": "facebookresearch/sam2"},

    {"id": "tool:sam2point","name": "SAM2Point", "act": "zero-shot 3D segmentation on point clouds",
     "takes": ["rep:pointcloud"], "gives": ["rep:3d-segments"],
     "evidence_kind": "neural_reconstruction", "source": "ZiyuGuo99/SAM2Point"},

    {"id": "tool:point-sam","name": "Point-SAM", "act": "promptable point cloud segmentation (ICLR 2025)",
     "takes": ["rep:pointcloud"], "gives": ["rep:3d-segments"],
     "evidence_kind": "neural_reconstruction", "source": "Point-SAM"},

    {"id": "tool:geosam2",  "name": "GeoSAM2",  "act": "SAM2 extended to meshes for 3D part segmentation (CVPR 2026)",
     "takes": ["rep:mesh"], "gives": ["rep:3d-segments"],
     "evidence_kind": "neural_reconstruction", "source": "GeoSAM2"},

    {"id": "tool:grounding-dino", "name": "GroundingDINO", "act": "open-vocabulary 2D object detection from text prompts",
     "takes": ["rep:photos"], "gives": ["rep:2d-boxes"],
     "evidence_kind": "vision_model", "source": "IDEA-Research/GroundingDINO"},

    {"id": "tool:florence2", "name": "Florence-2", "act": "Microsoft multi-task: detection + segmentation + captioning",
     "takes": ["rep:photos"], "gives": ["rep:2d-boxes", "rep:2d-masks"],
     "evidence_kind": "vision_model", "source": "microsoft/Florence-2-large"},

    {"id": "tool:sam3d-objects", "name": "SAM 3D Objects", "act": "Meta: extract 3D object meshes from cluttered photos",
     "takes": ["rep:photos"], "gives": ["rep:object-mesh", "rep:3d-segments"],
     "evidence_kind": "neural_reconstruction", "source": "facebook/sam-3d-objects"},

    {"id": "tool:hy3d-part", "name": "Hunyuan3D-Part", "act": "3D part segmentation on meshes (P3-SAM)",
     "takes": ["rep:mesh"], "gives": ["rep:3d-segments"],
     "evidence_kind": "neural_reconstruction", "source": "tencent/Hunyuan3D-Part"},

    # ── scene understanding: structured output ──
    {"id": "tool:spatial-lm","name": "SpatialLM", "act": "point cloud → walls/doors/windows/oriented boxes (NeurIPS 2025)",
     "takes": ["rep:pointcloud"], "gives": ["rep:obbs", "rep:floorplan", "rep:scene-graph"],
     "evidence_kind": "neural_reconstruction", "source": "manycore-research/SpatialLM"},

    {"id": "tool:concept-graphs", "name": "ConceptGraphs", "act": "open-vocab 3D scene graph from RGB-D",
     "takes": ["rep:photos", "rep:depth-maps"], "gives": ["rep:scene-graph"],
     "evidence_kind": "neural_reconstruction", "source": "concept-graphs"},

    {"id": "tool:ovigo",    "name": "OVIGo-3DHSG", "act": "hierarchical scene graph: floors/rooms/objects",
     "takes": ["rep:pointcloud", "rep:photos"], "gives": ["rep:scene-graph"],
     "evidence_kind": "neural_reconstruction", "source": "OVIGo-3DHSG"},

    {"id": "tool:roomscan", "name": "RoomScan",  "act": "video → visual odometry → wall snapping → floorplan",
     "takes": ["rep:video"], "gives": ["rep:floorplan"],
     "evidence_kind": "neural_reconstruction", "source": "niconielsen32/RoomScan"},

    {"id": "tool:crab",     "name": "CRAB",      "act": "cuboid-based as-built BIM from point clouds",
     "takes": ["rep:pointcloud"], "gives": ["rep:obbs", "rep:cad"],
     "evidence_kind": "photogrammetry", "source": "CRAB"},

    {"id": "tool:point2primitive", "name": "Point2Primitive", "act": "point cloud → fitted CAD primitives",
     "takes": ["rep:pointcloud"], "gives": ["rep:cad"],
     "evidence_kind": "photogrammetry", "source": "point2primitive"},

    # ── per-object: single image → 3D mesh (for investigation/comparison) ──
    {"id": "tool:sharp",    "name": "Apple Sharp", "act": "single photo → metric 3DGS in <1s, runs on Mac",
     "takes": ["rep:photos"], "gives": ["rep:object-mesh", "rep:gaussians"],
     "evidence_kind": "vision_model", "source": "apple/Sharp"},

    {"id": "tool:trellis2", "name": "TRELLIS.2", "act": "4B param image → PBR mesh/gaussians, sharp edges, transparency",
     "takes": ["rep:photos"], "gives": ["rep:object-mesh"],
     "evidence_kind": "vision_model", "source": "microsoft/TRELLIS.2-4B"},

    {"id": "tool:pixal3d",  "name": "Pixal3D",   "act": "pixel-to-3D correspondence, near-reconstruction alignment",
     "takes": ["rep:photos"], "gives": ["rep:object-mesh"],
     "evidence_kind": "vision_model", "source": "TencentARC/Pixal3D"},

    {"id": "tool:hy3d",     "name": "Hunyuan3D-2.1", "act": "image → clean topology + PBR textures, MLX port for Mac",
     "takes": ["rep:photos"], "gives": ["rep:object-mesh"],
     "evidence_kind": "vision_model", "source": "tencent/Hunyuan3D-2.1"},

    {"id": "tool:sf3d",     "name": "SF3D/SPAR3D", "act": "single image → UV-textured GLB in 0.5s",
     "takes": ["rep:photos"], "gives": ["rep:object-mesh"],
     "evidence_kind": "vision_model", "source": "stabilityai/stable-fast-3d"},

    {"id": "tool:triposg",  "name": "TripoSG",   "act": "image → structured 3D latents → mesh, 5-15s",
     "takes": ["rep:photos"], "gives": ["rep:object-mesh"],
     "evidence_kind": "vision_model", "source": "TripoSG"},

    {"id": "tool:lyra2",    "name": "Lyra-2.0",  "act": "NVIDIA 14B: single image → explorable 3DGS scene",
     "takes": ["rep:photos"], "gives": ["rep:gaussians"],
     "evidence_kind": "vision_model", "source": "nvidia/Lyra-2.0"},

    # ── identification: what IS this object ──
    {"id": "tool:dinov2",   "name": "DINOv2",    "act": "self-supervised embeddings for exact-instance visual retrieval",
     "takes": ["rep:photos"], "gives": ["rep:embeddings"],
     "evidence_kind": "vision_model", "source": "facebookresearch/dinov2"},

    {"id": "tool:clip",     "name": "CLIP",      "act": "text-aligned embeddings for concept-level visual search",
     "takes": ["rep:photos"], "gives": ["rep:embeddings"],
     "evidence_kind": "vision_model", "source": "openai/CLIP"},

    {"id": "tool:vlm",      "name": "VLM query",  "act": "ask a vision-language model: what is this, what brand, what model",
     "takes": ["rep:photos"], "gives": ["rep:product-id"],
     "evidence_kind": "assessment", "source": "any VLM (Claude vision, GPT-4o, etc)"},

    # ── CAD / parametric ──
    {"id": "tool:video-to-cad", "name": "video-to-cad", "act": "agentic: segment video → extract dims → build123d → STEP/GLB",
     "takes": ["rep:video"], "gives": ["rep:cad", "rep:object-mesh"],
     "evidence_kind": "neural_reconstruction", "source": "video-to-cad"},

    {"id": "tool:blender-llm", "name": "BlenderLLM", "act": "text/image → executable Blender Python for procedural geometry",
     "takes": ["rep:photos", "rep:product-id"], "gives": ["rep:cad"],
     "evidence_kind": "vision_model", "source": "pixofix/BlenderLLM"},

    # ── convergence (meta-tool) ──
    {"id": "tool:convergence", "name": "convergence scorer", "act": "overlay Cards from multiple methods, score agreement",
     "takes": ["rep:cards"], "gives": ["rep:scored-cards"],
     "evidence_kind": "spatial_check", "source": "M00V_DECK score()"},

    # ── manual ──
    {"id": "tool:tape-measure", "name": "tape measure", "act": "physical measurement by human",
     "takes": ["rep:cards"], "gives": ["rep:scored-cards"],
     "evidence_kind": "manual_measurement", "source": "human"},

    {"id": "tool:m00v-editor", "name": "M00V editor", "act": "manual adjustment of Card positions/dimensions in 3D view",
     "takes": ["rep:cards"], "gives": ["rep:scored-cards"],
     "evidence_kind": "manual_measurement", "source": "M00V editor/app.js"},

    # ── supplemental capture ──
    {"id": "tool:phone-lidar", "name": "phone LiDAR", "act": "iPhone/iPad LiDAR scan → PLY/OBJ export",
     "takes": ["rep:photos"], "gives": ["rep:lidar-scan", "rep:pointcloud"],
     "evidence_kind": "lidar_scan", "source": "OpenScan / Polycam / Scaniverse",
     "notes": "supplemental — not everyone has LiDAR hardware"},

    # ── 2D segmentation: next-gen ──
    {"id": "tool:sam3",     "name": "SAM 3/3.1",  "act": "text-promptable concept segmentation + 7x faster video tracking",
     "takes": ["rep:photos", "rep:video"], "gives": ["rep:2d-masks"],
     "evidence_kind": "vision_model", "source": "facebookresearch/sam3"},

    {"id": "tool:grounded-sam2", "name": "Grounded SAM 2", "act": "DINO-X + SAM 2.1: open-world detect + segment + track",
     "takes": ["rep:photos", "rep:video"], "gives": ["rep:2d-boxes", "rep:2d-masks"],
     "evidence_kind": "vision_model", "source": "IDEA-Research/Grounded-SAM-2"},

    {"id": "tool:rf-detr",  "name": "RF-DETR",    "act": "real-time ViT detection, 60.5 mAP COCO, Apache 2.0",
     "takes": ["rep:photos"], "gives": ["rep:2d-boxes"],
     "evidence_kind": "vision_model", "source": "roboflow/rf-detr"},

    # ── 3D part segmentation ──
    {"id": "tool:sampart3d", "name": "SAMPart3D", "act": "zero-shot multi-granularity 3D part segmentation, no labels needed",
     "takes": ["rep:mesh", "rep:pointcloud"], "gives": ["rep:3d-segments"],
     "evidence_kind": "neural_reconstruction", "source": "Pointcept/SAMPart3D"},

    {"id": "tool:pointsegbase", "name": "PointSegBase", "act": "unified codebase for PTv3/Mask3D/OneFormer3D semantic+instance seg",
     "takes": ["rep:pointcloud"], "gives": ["rep:3d-segments"],
     "evidence_kind": "neural_reconstruction", "source": "PointCloud-Lab/PointSegBase"},

    # ── 3DGS segmentation (segment inside gaussian splats) ──
    {"id": "tool:saga",     "name": "SAGA",       "act": "SAM features → 3D Gaussians: interactive 3D segmentation in ms",
     "takes": ["rep:gaussians"], "gives": ["rep:3dgs-segments"],
     "evidence_kind": "neural_reconstruction", "source": "SAGA"},

    {"id": "tool:unified-lift", "name": "Unified-Lift", "act": "lift 2D masks into 3D Gaussian object identities, no tracker",
     "takes": ["rep:gaussians", "rep:2d-masks"], "gives": ["rep:3dgs-segments"],
     "evidence_kind": "neural_reconstruction", "source": "Runsong123/Unified-Lift"},

    {"id": "tool:semantic-splat", "name": "SemanticSplat", "act": "language-embedded 3DGS: query scenes with natural language",
     "takes": ["rep:gaussians"], "gives": ["rep:semantic-3dgs"],
     "evidence_kind": "neural_reconstruction", "source": "SemanticSplat"},

    # ── joint depth + splat ──
    {"id": "tool:depthsplat", "name": "DepthSplat", "act": "CVPR 2025: joint depth estimation + Gaussian splatting from multi-view",
     "takes": ["rep:photos"], "gives": ["rep:depth-maps", "rep:gaussians"],
     "evidence_kind": "neural_reconstruction", "source": "cvg/depthsplat"},

    # ── end-to-end video-to-scene pipelines ──
    {"id": "tool:vid2scene", "name": "vid2scene",  "act": "Docker pipeline: video → SfM (GLOMAP/VGGT) → gsplat → browser viewer",
     "takes": ["rep:video"], "gives": ["rep:gaussians", "rep:cameras"],
     "evidence_kind": "neural_reconstruction", "source": "samuelm2/vid2scene"},

    {"id": "tool:splatline", "name": "Splatline",  "act": "video/photos → interactive 3D via DepthSplat/VGGT/LongSplat backends",
     "takes": ["rep:video", "rep:photos"], "gives": ["rep:gaussians"],
     "evidence_kind": "neural_reconstruction", "source": "jaskirat1616/Splatline"},

    {"id": "tool:humanoid-v2-3d", "name": "humanoid-video-to-3D", "act": "VGGT-Ω + Open3D TSDF/Poisson + SAM2+CLIP labels, one command",
     "takes": ["rep:video"], "gives": ["rep:mesh", "rep:pointcloud", "rep:3d-segments"],
     "evidence_kind": "neural_reconstruction", "source": "humanoid-video-to-3D"},

    # ── SLAM with 3DGS ──
    {"id": "tool:2dgs-slam", "name": "2DGS-SLAM",  "act": "real-time SLAM via 2D Gaussian splatting for RGB-D video",
     "takes": ["rep:rgbd"], "gives": ["rep:gaussians", "rep:cameras", "rep:mesh"],
     "evidence_kind": "neural_reconstruction", "source": "PRBonn/2DGS-SLAM"},

    # ── additional reconstruction ──
    {"id": "tool:vg3r",     "name": "VG3R",       "act": "video generation backbone → feed-forward 3D reconstructor",
     "takes": ["rep:video"], "gives": ["rep:pointcloud", "rep:cameras"],
     "evidence_kind": "neural_reconstruction", "source": "VG3R"},

    {"id": "tool:mapanything", "name": "MapAnything/Pi3", "act": "order-equivariant multi-view → metric geometry, no reference frame",
     "takes": ["rep:photos"], "gives": ["rep:pointcloud", "rep:cameras"],
     "evidence_kind": "neural_reconstruction", "source": "MapAnything"},

    {"id": "tool:ovda",     "name": "Online VDA",  "act": "causal/streaming real-time video depth estimation",
     "takes": ["rep:video"], "gives": ["rep:video-depth"],
     "evidence_kind": "vision_model", "source": "oVDA"},

    # ── 4D / animated ──
    {"id": "tool:actionmesh", "name": "ActionMesh", "act": "Meta: monocular video of moving subjects → rigged/deforming 3D meshes",
     "takes": ["rep:video"], "gives": ["rep:animated-mesh"],
     "evidence_kind": "neural_reconstruction", "source": "ActionMesh"},

    # ── additional single-image-to-3D ──
    {"id": "tool:uniforge3d", "name": "UniForge3D", "act": "few unposed photos → clean textured GLB mesh",
     "takes": ["rep:photos"], "gives": ["rep:object-mesh"],
     "evidence_kind": "vision_model", "source": "UniForge3D"},

    {"id": "tool:3dgs-recon", "name": "3DGS-Reconstruction", "act": "pure PyTorch video-to-3DGS, no custom CUDA kernels",
     "takes": ["rep:video"], "gives": ["rep:gaussians"],
     "evidence_kind": "neural_reconstruction", "source": "3D-Gaussian-Splatting-Reconstruction"},

    {"id": "tool:brush",    "name": "Brush/Splat Local", "act": "Metal/WebGPU 3DGS: runs on Apple Silicon + NVIDIA/AMD",
     "takes": ["rep:photos", "rep:video"], "gives": ["rep:gaussians"],
     "evidence_kind": "neural_reconstruction", "source": "Brush/SplatLocal"},

    # ── parametric / constraint-driven ──
    {"id": "tool:constraintkit", "name": "ConstraintKit", "act": "12B GGUF model for parametric constraint-driven 3D geometry",
     "takes": ["rep:product-id"], "gives": ["rep:cad"],
     "evidence_kind": "vision_model", "source": "jajmangold/gemma-4-12b-constraintkit-GGUF"},

    # ── NeRF inpainting (fill reconstruction holes) ──
    {"id": "tool:nerf-inpaint", "name": "NeRF inpainting", "act": "generative inpainting for NeRFs — fill holes in reconstruction",
     "takes": ["rep:gaussians"], "gives": ["rep:gaussians"],
     "evidence_kind": "neural_reconstruction", "source": "arxiv:2312.04560"},
]

# ── the top-level card ──────────────────────────────────────────────────────

TOP = {"id": "m00v", "name": "M00V", "act": "input → cards → scene",
       "notes": "photos/video of a space go in, scored Cards with geometry come out"}


# ── write to MYND ───────────────────────────────────────────────────────────

def _bare(rec: dict) -> dict:
    return {k: v for k, v in rec.items() if k != "tick"}


def write_catalog() -> dict:
    """Write all catalog cards to the MYND. Idempotent — only writes what changed."""
    recs = load(MYND)
    written = 0

    # retire old linear pipeline records
    old_linear = [
        "process:capture", "process:reconstruct", "process:segment",
        "process:block-out", "process:verify",
        "acx:process:capture-to-reconstruct", "acx:process:reconstruct-to-segment",
        "acx:process:segment-to-block", "acx:process:block-to-verify",
        "lyst:process:pipeline",
    ]
    for old_id in old_linear:
        if old_id in recs:
            put(MYND, {"t": recs[old_id]["t"], "id": old_id, "gone": True})
            written += 1

    # write top-level card
    top = {"t": "NTRY", "id": TOP["id"], "kind": "root", **TOP, "sylf": SYLF}
    if TOP["id"] not in recs or _bare(recs[TOP["id"]]) != _bare(top):
        put(MYND, top)
        written += 1

    # write representations
    for rep in REPRESENTATIONS:
        rec = {"t": "NTRY", "kind": "representation", "sylf": SYLF,
               "parent": TOP["id"], **rep}
        if rep["id"] not in recs or _bare(recs[rep["id"]]) != _bare(rec):
            put(MYND, rec)
            written += 1

    # write tools
    for tool in TOOLS:
        rec = {"t": "NTRY", "kind": "tool", "sylf": SYLF,
               "parent": TOP["id"], **tool}
        if tool["id"] not in recs or _bare(recs[tool["id"]]) != _bare(rec):
            put(MYND, rec)
            written += 1

    # write ACXs: tool takes representation, tool gives representation
    for tool in TOOLS:
        for rep_id in tool["takes"]:
            acx_id = f"acx:{tool['id']}:takes:{rep_id}"
            acx = {"t": "ACX", "id": acx_id,
                   "act": f"{tool['name']} takes {rep_id.split(':')[1]}",
                   "from": [rep_id], "to": [tool["id"]], "sylf": SYLF,
                   "parent": TOP["id"],
                   "evidence": [{"kind": "assessment", "agrees": True,
                                "quote": f"{tool['name']} accepts {rep_id.split(':')[1]} as input"}]}
            if acx_id not in recs or _bare(recs[acx_id]) != _bare(acx):
                put(MYND, acx)
                written += 1

        for rep_id in tool["gives"]:
            acx_id = f"acx:{tool['id']}:gives:{rep_id}"
            acx = {"t": "ACX", "id": acx_id,
                   "act": f"{tool['name']} gives {rep_id.split(':')[1]}",
                   "from": [tool["id"]], "to": [rep_id], "sylf": SYLF,
                   "parent": TOP["id"],
                   "evidence": [{"kind": "assessment", "agrees": True,
                                "quote": f"{tool['name']} produces {rep_id.split(':')[1]}"}]}
            if acx_id not in recs or _bare(recs[acx_id]) != _bare(acx):
                put(MYND, acx)
                written += 1

    return {"written": written, "tools": len(TOOLS), "representations": len(REPRESENTATIONS)}


# ── graph traversal: find paths between representations ─────────────────────

def find_paths(from_rep: str, to_rep: str, max_depth: int = 6) -> list[list[str]]:
    """Find all paths from one representation to another through tools.

    A path alternates: rep → tool → rep → tool → ... → rep
    """
    # normalize input
    if not from_rep.startswith("rep:"):
        from_rep = f"rep:{from_rep}"
    if not to_rep.startswith("rep:"):
        to_rep = f"rep:{to_rep}"

    # build adjacency from the catalog (not from MYND — catalog is the source of truth)
    # rep → tools that take it
    rep_to_tools: dict[str, list[dict]] = {}
    for tool in TOOLS:
        for rep_id in tool["takes"]:
            rep_to_tools.setdefault(rep_id, []).append(tool)

    # tool → reps it gives
    tool_to_reps: dict[str, list[str]] = {}
    for tool in TOOLS:
        tool_to_reps[tool["id"]] = tool["gives"]

    paths: list[list[str]] = []

    def search(current: str, path: list[str], visited_tools: set[str]):
        if current == to_rep:
            paths.append(list(path))
            return
        if len(path) > max_depth * 2:
            return
        for tool in rep_to_tools.get(current, []):
            if tool["id"] in visited_tools:
                continue
            for output_rep in tool_to_reps[tool["id"]]:
                search(output_rep, path + [tool["id"], output_rep],
                       visited_tools | {tool["id"]})

    search(from_rep, [from_rep], set())
    # sort by length (shortest paths first)
    paths.sort(key=len)
    return paths


def show_catalog():
    """Print the catalog as a readable table."""
    print(f"\n{'='*80}")
    print(f"M00V Tool Catalog: {len(TOOLS)} tools, {len(REPRESENTATIONS)} representations")
    print(f"{'='*80}\n")

    print("REPRESENTATIONS:")
    for rep in REPRESENTATIONS:
        print(f"  {rep['id']:25s} {rep['act']}")

    print(f"\nTOOLS:")
    # group by what they primarily do
    by_gives: dict[str, list[dict]] = {}
    for tool in TOOLS:
        primary = tool["gives"][0] if tool["gives"] else "?"
        by_gives.setdefault(primary, []).append(tool)

    for rep_id, tools in sorted(by_gives.items()):
        rep_name = rep_id.split(":")[1] if ":" in rep_id else rep_id
        print(f"\n  → produces {rep_name}:")
        for t in tools:
            takes = ", ".join(r.split(":")[1] for r in t["takes"])
            gives = ", ".join(r.split(":")[1] for r in t["gives"])
            print(f"    {t['name']:25s} ({takes}) → ({gives})")
            print(f"    {'':25s} {t['act']}")


def show_paths(from_rep: str, to_rep: str):
    """Show all paths from one representation to another."""
    paths = find_paths(from_rep, to_rep)
    if not paths:
        print(f"No paths from {from_rep} to {to_rep}")
        return

    # build name lookup
    names = {r["id"]: r["name"] for r in REPRESENTATIONS}
    names.update({t["id"]: t["name"] for t in TOOLS})

    print(f"\n{len(paths)} paths from {from_rep} to {to_rep}:\n")
    for i, path in enumerate(paths[:20], 1):  # cap at 20
        readable = " → ".join(names.get(step, step) for step in path)
        hops = len([s for s in path if s.startswith("tool:")])
        print(f"  {i:2d}. [{hops} hops] {readable}")

    if len(paths) > 20:
        print(f"  ... and {len(paths) - 20} more")


# ── CLI ─────────────────────────────────────────────────────────────────────

def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)

    sub.add_parser("write", help="write/update all catalog cards to the MYND")
    sub.add_parser("show", help="show the catalog")

    p = sub.add_parser("paths", help="find all paths between two representations")
    p.add_argument("from_rep", help="starting representation (e.g. photos)")
    p.add_argument("to_rep", help="target representation (e.g. cards)")

    a = ap.parse_args()
    if a.cmd == "write":
        result = write_catalog()
        print(json.dumps(result, indent=2))
    elif a.cmd == "show":
        show_catalog()
    elif a.cmd == "paths":
        show_paths(a.from_rep, a.to_rep)
    return 0


if __name__ == "__main__":
    sys.exit(main())
