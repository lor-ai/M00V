
1. Feed-Forward Geometry, Point Clouds & Camera Poses (COLMAP-Free)

Traditional pipelines required running COLMAP for hours to find camera poses before reconstructing geometry. Current SOTA models infer dense 3D pointmaps, depth, and camera poses simultaneously in a single forward pass.
• Depth Anything 3 (DA3) — Predicts spatially consistent 3D geometry and camera poses from an arbitrary number of uncalibrated video frames using a plain DINOv2 transformer backbone, outperforming earlier multi-view geometry models in pose and geometric accuracy.
• VGGT (Visual Geometry Grounded Transformer) — Meta’s feed-forward transformer that takes raw video frames and directly outputs camera parameters, point maps, depth maps, and 3D point tracks in seconds without iterative optimization.
• CUT3R — A stateful recurrent 3D perception model that processes continuous video streams in an online fashion, updating a persistent 3D state to output metric-scale pointmaps in a shared coordinate system (works on both static and dynamic scenes).
• MASt3R / MASt3R-SfM — Naver’s dense 3D matching and global alignment framework; serves as the backbone for unconstrained Structure-from-Motion (SfM) and dense point cloud extraction from uncalibrated video.
• Fast3R — Built for long video sequences, capable of reconstructing 1,000+ frames in a single forward pass without the quadratic memory bottleneck of pairwise matching.
• MASt3R-SLAM & SLAM3R — Real-time dense monocular SLAM systems that take raw RGB video and reconstruct globally consistent dense 3D maps on the fly.

2. 2D Video to NeRFs & 3D Gaussian Splatting (3DGS)

For photorealistic novel-view synthesis, 3D Gaussian Splatting has largely superseded traditional NeRFs in speed and local ecosystem support, though unified frameworks still support both.
• Nerfstudio & gsplat — The standard local framework for training both NeRFs (nerfacto) and 3D Gaussian Splats (splatfacto) from video. gsplat provides CUDA-accelerated rasterization, MCMC densification, fisheye/pinhole camera models, and low-latency inference rendering.
• Brush (via Splat Local) — A cross-platform, Metal/WebGPU-native 3DGS engine that enables fully local video-to-3DGS reconstruction on Apple Silicon (Mac) as well as NVIDIA/AMD GPUs.
• Splatt3R — Zero-shot, feed-forward 3D Gaussian Splatting directly from uncalibrated video/image pairs, predicting 3D Gaussians without per-scene iterative training.
• 3D-Gaussian-Splatting-Reconstruction — A pure PyTorch video-to-3DGS pipeline with a built-in pose estimator and GUI that avoids custom CUDA kernel compilation.

3. Temporally Consistent Video Depth Maps

Standard single-image depth models flicker wildly when applied frame-by-frame to video. Current SOTA video depth models enforce cross-frame temporal stability.
• Video Depth Anything — Built on Depth Anything V2, this model uses a spatiotemporal head to generate flicker-free, temporally consistent depth maps for arbitrarily long videos at high frame rates.
• Online Video Depth Anything (oVDA) — A causal/streaming adaptation designed for real-time, low-latency depth estimation on live video feeds.
• MoGe-2 — Predicts affine-invariant and metric-scale 3D point/depth maps with sharp geometric boundaries, frequently paired with video depth pipelines to recover true metric scale.
• ComfyUI Video-to-Depth Workflows — Node-based local pipelines combining VHS_LoadVideo with Depth Anything V2 / Video Depth Anything to export smooth depth sequences for VFX or displacement mapping.

4. 2D Video to Meshes & Parametric CAD

Converting unstructured video into clean polygon meshes or editable parametric CAD (STEP/BREP) requires either surface extraction from splats/TSDFs or VLM-driven geometric synthesis.
• 2D Gaussian Splatting (2DGS) & SuGaR — Unlike standard 3DGS (which produces noisy point clouds when meshed), 2DGS flattens Gaussians into surface-aligned disks, allowing clean, watertight triangle mesh extraction via TSDF fusion.
• humanoid-video-to-3D — An end-to-end local pipeline that feeds video into VGGT, applies Open3D cleanup with TSDF volumetric fusion or Poisson surface reconstruction to export colored .ply meshes, and optionally adds SAM2 + CLIP semantic labels.
• ActionMesh — Meta’s fast video-to-animated-mesh model that converts monocular video of moving subjects into rigged/deforming 3D meshes (4D reconstruction).
• Meshroom — The classic open-source, node-based classical photogrammetry suite (AliceVision) for turning video frames into textured high-poly meshes when high-accuracy static surface reconstruction is needed over neural rendering.
• video-to-cad — An agentic pipeline that segments video of mechanical parts, extracts driving dimensions, and writes deterministic build123d Python scripts to output true parametric CAD files (.STEP and .GLB) verified against video silhouettes.

Quick Pipeline Selection Guide


Target Output	Best Local Starting Point	Why
Fastest 3D Point Cloud / Poses	VGGT or Depth Anything 3	Single forward pass; skips hours of COLMAP processing.
Photorealistic Scene / VR	Nerfstudio (gsplat) or Brush	Real-time rendering, active CUDA/Metal optimization.
Clean Polygon Mesh	2DGS or VGGT + TSDF Fusion	Avoids the "floating blobby" artifacts of standard 3DGS meshing.
VFX / Z-Depth Pass	Video Depth Anything	Eliminates frame-to-frame depth flickering on long clips.
Editable Mechanical CAD	video-to-cad (build123d)	Outputs true parametric .STEP geometry rather than raw triangles.

1. Apple’s Local 3D & Depth Models on Hugging Face

Apple’s ML Research team released a suite of ultra-fast, metric-scale models that require no camera calibration or EXIF metadata:
• apple/Sharp — Generates a full 3D Gaussian Splat (.ply) from a single photo in < 1 second on a standard GPU (or ~1.9s on an Apple M4 Max via the community Sharp-coreml port). It predicts metric-scale 3D Gaussians in a single feed-forward pass without iterative training.
• apple/DepthPro2 (ml-depth-pro-2) — Apple's metric monocular depth model built for both single photos and full videos/live feeds. Available in sizes from 24M (DepthPro2-S, 97 MB) to 872M (DepthPro2-H), it estimates absolute depth in meters and focal length with razor-sharp object boundaries and temporal stability across video frames.

2. Fastest Multi-View & Video-to-3D Feed-Forward Models (Seconds)

For video or multi-photo sets (rather than a single photo), these models skip COLMAP completely and reconstruct the entire scene in one forward pass:
• VGGT / VGGT-Omega — Meta’s Visual Geometry Grounded Transformer processes multi-view photos or video frames in 1–3 seconds to simultaneously output camera poses, depth maps, dense 3D point maps, and 3D point tracks.
• VG3R — Adapts a pretrained video generation backbone (Wan 2.1) into a feed-forward video-to-3D reconstructor, predicting per-frame camera poses and 3D geometry without slow iterative denoising steps.
• Fast3R — Designed for long videos and large photo bursts, reconstructing 1,000+ frames in a single forward pass in seconds without pairwise matching bottlenecks.
• MapAnything & π³ (Pi3) — Order-equivariant multi-view transformers that infer metric-scale 3D geometry and camera poses from unposed photos/video without needing a designated reference frame.
• Splatt3R — Zero-shot, feed-forward 3D Gaussian Splatting from uncalibrated image pairs or video frames, outputting renderable Gaussians immediately without per-scene training.

3. Single-Photo to Textured 3D Mesh (Object Generators, < 20 Seconds)

If your goal is turning a single photo (or few unposed photos) of an object into a watertight, UV-textured .glb mesh for game engines or Blender:
• TripoSG / TRELLIS — High-fidelity local image-to-3D asset generators that output structured 3D latents convertible into clean meshes, 3D Gaussians, or radiance fields in ~5–15 seconds on a consumer GPU.
• Stable Fast 3D (SF3D) & Stable Point-Aware 3D (SPAR3D) — Reconstructs UV-unwrapped, delight-shaded .glb meshes from a single image in ~0.5 seconds on an RTX GPU.
• UniForge3D — A local studio tool that takes a small set of unposed photos and outputs a clean, textured .glb mesh.

4. One-Command Local Video-to-Splat Pipelines (Minutes)

When you want a full, navigable 3D Gaussian Splat of a room or outdoor scene from video (higher fidelity than single-pass models, but still fast):
• recon3d — Uses VGGT for instant pose/point initialization (skipping COLMAP) and trains a metric-scale 3D Gaussian Splat from phone video in a few minutes on a single GPU.
• humanoid-video-to-3D — Runs VGGT-Omega + Open3D TSDF/Poisson meshing (with optional SAM 2.1 + CLIP 3D semantic labels) in one command across both CUDA and Apple Silicon (MPS).

Speed & Output Comparison


Model / Repo	Input	Inference Speed	Output Format	Runs on Mac (MPS/CoreML)?
apple/Sharp	1 Photo	< 1 sec (GPU) / ~1.9s (M4)	Metric 3DGS (.ply)	Yes (Sharp-coreml / MPS)
apple/DepthPro2	Photo / Video	Real-time / < 1 sec	Metric Depth + Focal Length	Yes
VGGT-Omega	Video / N Photos	1–3 sec	Point Cloud, Depth, Poses	Yes (MPS)
SF3D / SPAR3D	1 Photo	~0.5–1 sec	Textured Mesh (.glb)	Yes (via PyTorch MPS)
recon3d	Video / N Photos	2–5 mins	Full Metric 3DGS (.ply)	CUDA primary

1. Video & Multi-View to Point Clouds / 3DGS (Feed-Forward Geometry)

These models take raw unposed video frames or photo sets and output camera poses, depth maps, surface normals, 3D point clouds, and 3D Gaussian Splats in a single forward pass—no COLMAP required.
• tencent/HY-World-2.0 (featuring WorldMirror 2.0) — Tencent's open-source 3D world model. Its WorldMirror 2.0 component reconstructs multi-view images or video into point clouds, depth, normals, and 3DGS attributes in one forward pass, while its full pipeline can also synthesize navigable 3D scenes from text or a single image that export directly to Blender, Unity, and Unreal.
• jgkwak/solv3r (Solv3R) — A 3D Looped Transformer designed as a reusable multi-view geometric solver. It supports offline photo sets, incremental bursts, and frame-by-frame streaming video, outputting camera poses, depth maps, and .ply point clouds with a built-in browser viewer.
• nvidia/Lyra-2.0 — NVIDIA's 14B parameter framework (built on Wan-14B) that turns a single image and camera trajectory into a spatially persistent, explorable 3D Gaussian Splat (.ply) scene without temporal drift.
• apple/Sharp & apple/DepthPro2 — Apple's ultra-fast metric models for single-photo-to-3DGS (< 1s) and real-time metric video depth/focal-length estimation.

2. Image-to-3D Mesh & Asset Generators (PBR & High-Poly)

For converting a single photo (or multi-view images) into game-ready, UV-textured .glb meshes with sharp topology and Physically Based Rendering (PBR) materials:
• microsoft/TRELLIS.2-4B — The dominant open-source single-image-to-3D model on Hugging Face. Uses a 4B-parameter flow-matching transformer over a "field-free" sparse voxel representation (O-Voxel) to handle open surfaces, non-manifold geometry, sharp edges, and transparent/translucent PBR materials. Also available in quantized GGUF formats (ilintar/trellis2-gguf) for C++/Vulkan local inference.
• TencentARC/Pixal3D — Built on top of the TRELLIS.2 backbone, Pixal3D explicitly back-projects pixel features into 3D space to establish direct pixel-to-3D correspondence, delivering near-reconstruction-level texture and geometry alignment from single or multi-view images.
• tencent/Hunyuan3D-2.1 (and the newly announced Hy3D 3.6) — Tencent's flagship open-weight asset generator producing clean topology and production-ready PBR textures from images or text, with Comfy-Org single-file checkpoints and Apple MLX ports (dgrauet/hunyuan3d-2.1-mlx).
• facebook/sam-3d-objects & facebook/sam-3d-body-dinov3 — Meta's promptable 3D reconstruction suite. SAM 3D Objects extracts full 3D object meshes and scene layouts even from cluttered, occluded real-world photos, while SAM 3D Body recovers full-body, hand, and foot 3D human meshes from single images.
• speridlabs/idol — Currently one of the top-trending models under Hugging Face's 3d tag for fast image-to-3D reconstruction.

3. Text-to-3D, Motion & Parametric Geometry / Code

Pure text-to-3D has largely converged onto two approaches: generating a reference image first and feeding it into TRELLIS.2 / Hunyuan3D, or using 3D-aware LLMs/VLMs that write procedural Blender/CAD code:
• pixofix/BlenderLLM & LFM3-VL-2B-3D-Coder-SFT — Models specifically fine-tuned to translate text prompts or reference images directly into executable Blender Python (bpy) scripts for clean, editable procedural geometry.
• jajmangold/gemma-4-12b-constraintkit-GGUF — A 12B constraint-aware model quantized in GGUF for generating parametric, constraint-driven 3D geometry locally.
• tencent/HY-Motion-1.0 — Tencent's text-to-3D skeletal/character animation model for generating rigged 3D motion sequences from text prompts.
• tencent/Hunyuan3D-Part (P3-SAM) — Native 3D part segmentation and part-level generation, allowing you to break generated or scanned 3D meshes into separate editable sub-components.

Summary: Which Hugging Face Repo to Grab First?


Goal	Top Hugging Face Model ID	Primary Output
Video / Multi-Photo → Point Cloud & Poses	jgkwak/solv3r or tencent/HY-World-2.0	.ply point cloud, depth, poses, 3DGS
Single Photo → Navigable 3D Scene	nvidia/Lyra-2.0 or apple/Sharp	3D Gaussian Splat (.ply)
Single Photo → Game-Ready PBR Mesh	microsoft/TRELLIS.2-4B or TencentARC/Pixal3D	Textured .glb mesh with PBR maps
Cluttered Scene / Human Mesh Extraction	facebook/sam-3d-objects / sam-3d-body-dinov3	Individual object or rigged human meshes
Text → Editable Procedural / CAD Geometry

1. 2D Image & Video Segmentation (Open-Vocabulary & Real-Time)

• SAM 3 & SAM 3.1 (facebookresearch/sam3) — Meta’s unified foundation model for Promptable Concept Segmentation (PCS) across images and video. Unlike SAM 2 (which required points or boxes), SAM 3 natively accepts open-vocabulary text phrases (e.g., "yellow school bus") or image exemplars to exhaustively segment and track every matching instance. SAM 3.1 (facebook/sam3.1 on Hugging Face) adds Object Multiplex, delivering ~7x faster multi-object video tracking.
• RF-DETR (roboflow/rf-detr) — A real-time Vision Transformer architecture for closed-set object detection and instance segmentation (Apache 2.0 license), reaching 60.5 mAP on COCO and serving as the go-to choice when low-latency edge/production inference matters more than open-vocabulary prompting.
• Grounded SAM 2 (IDEA-Research/Grounded-SAM-2) — Modular pipeline pairing DINO-X, Grounding DINO 1.5/1.6, or Florence-2 with SAM 2.1 for open-world detection, segmentation, and video tracking.

2. 3D Point Cloud & Mesh Part Segmentation

• SAMPart3D (Pointcept/SAMPart3D) — Zero-shot, multi-granularity 3D part segmentation for meshes and point clouds. It distills 2D foundation visual features into 3D without needing predefined part labels or text prompts per part, letting you interactively segment objects from coarse components down to fine sub-parts.
• Point-SAM (Point-SAM) — A promptable 3D segmentation model for point clouds (analogous to SAM in 2D) that segments arbitrary 3D objects and parts directly from 3D point prompts.
• P3-SAM (tencent/Hunyuan3D-Part) — Native 3D part segmentation and decomposition model designed to split generated or scanned 3D meshes into clean, editable sub-meshes.
• PointSegBase (PointCloud-Lab/PointSegBase) & Pointcept — The standard unified PyTorch codebases housing SOTA indoor/outdoor semantic and instance segmentation backbones (such as Point Transformer V3 / PTv3, Mask3D, and OneFormer3D).

3. 3D Gaussian Splatting (3DGS) Segmentation

Segmenting reconstructed 3DGS scenes (so you can click, query by text, or delete individual 3D objects inside a splat) relies on lifting 2D masks/features into 3D Gaussians:
• SAGA (Segment Any 3D Gaussians) — Distills SAM features into scale-gated affinity fields attached to 3D Gaussians, enabling interactive, multi-granularity 3D segmentation from points, scribbles, or 2D masks in milliseconds.
• Unified-Lift (Runsong123/Unified-Lift) — End-to-end 2D-to-3D Gaussian Splatting segmentation that lifts multi-view 2D masks directly into consistent 3D object identities without requiring pre-processing video trackers or post-processing clustering.
• SemanticSplat & econSG — Open-vocabulary, language-embedded 3DGS frameworks that let you segment and query reconstructed 3D scenes using natural language prompts.


Top GitHub Repositories for Video-to-Gaussian & Depth Maps

• cvg/depthsplat (CVPR 2025) connects Gaussian splatting and depth estimation, allowing you to extract both predicted depth maps (.npy / images) and reconstructed 3D Gaussians (.ply) from multi-view video frames. It includes PyTorch code, model weights, and installation scripts.
• jaskirat1616/Splatline converts 2D videos and photos into interactive 3D scenes using multiple depth-aware Gaussian splatting backends (including DepthSplat, VGGT, and LongSplat).
• samuelm2/vid2scene provides an end-to-end, self-hostable Docker pipeline that takes an uploaded video through Structure-from-Motion (GLOMAP / VGGT) and 3D Gaussian Splat training (gsplat) with an in-browser viewer.
• DepthAnything/Video-Depth-Anything (CVPR 2025) focuses specifically on temporally consistent depth map generation (.npz, .exr, grayscale video) for long videos, which can serve as depth priors for 3DGS pipelines.
• PRBonn/2DGS-SLAM offers a globally consistent SLAM system using 2D Gaussian splatting for RGB-D video streams, providing source code, installation guides, and execution scripts for real-time 3D reconstruction.


Looping models + neuroevolution

https://thinkingmachines.ai/news/inkling-2-mini/
https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-GGUF
https://github.com/SakanaAI/neuroevolution-for-ai
https://github.com/SakanaAI/continuous-thought-machines
https://github.com/headroomlabs-ai/headroom

VArious
https://huggingface.co/papers/2312.04560 < GENERATIVE INPAINTG FOR NERFS !!!
https://carmencincotti.com/2022-06-13/webgpu-the-depth-texture/
https://github.com/graphdeco-inria/adaptive-spatio-temporal-gaussians <-SPATIO-TEMPORAL GAUSSIANS !!
https://github.com/graphdeco-inria/gaussian-splatting
https://github.com/orgs/graphdeco-inria/repositories
https://github.com/Stability-AI/stable-fast-3d
https://github.com/topviewai/topview-3d-builder
https://github.com/m2-md/raymarching-sdf-glass-sculpture <- RAYMARCHED GLASS!
https://github.com/Stability-AI/stable-fast-3d
