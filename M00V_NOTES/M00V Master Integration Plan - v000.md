M00V Master Project Architecture and Agentic Integration Plan
This master project document consolidates the existing M00V spatial editor, the M00V-MYND append-only knowledge graph engine, the BIOSYS slot-and-budget architecture, and the Neuro-Symbolic Coarse-to-Fine 3D Scene Graph pipeline into a unified engineering specification and execution plan for VS Code coding agents1. The immediate objective is to evolve M00V from an interactive Three.js room layout viewer with basic still-photo reconstruction into an end-to-end, multi-take monocular video ingestion, probabilistic verification, and GPU-instanced scene compilation platform without breaking the existing Electron desktop shell or web runtime5.
Four binding architectural decisions govern this integration. First, M00V.html/index.html and editor/app.js remain the primary metric 3D room workspace, absorbing the scene_manifest.json loader, GPU-instanced atlas shaders, SVG callout lines, and provenance drawer from the standalone viewer-v2.js prototype rather than being replaced by it3. Second, M00V-MYND acts as the backend process-and-provenance control plane (NTRY, ACX, and LYST primitives plus EVIDENCE_WEIGHTS convergence scoring) paired with a SQLite working store (scene_cards.db), while M00V-MYND_view.html remains a dedicated causal-lineage debugger rather than a spatial room renderer1. Third, BIOSYS contributes swappable slot-and-budget interfaces and free deterministic reward signals (Render-and-Compare Mask IoU and constraint solver residuals) immediately, while heavy infrastructure (Layer 1 KV-cache compression/pruning and Layer 4 neuroevolution) is deferred until multi-take video reconstruction is stable2. Fourth, coding agents must resolve five specific schema, unit, and port mismatches uncovered during this audit—most critically unit conversion between app.js plan inches and pipeline meters, plus record-field mismatches between M00V-MYND_loop.py and the scene_manifest_to_m00v-v2.py bridge—before wiring live endpoints4.
Codebase Audit and Scattered Asset Inventory
An inspection of the M00V application archive (M00V_full_202612012240.zip), the M00V-MYND codebase, and the attached design notes reveals that substantial infrastructure anticipated in the notes already exists in editor/app.js and server/m00v_server.py, while several referenced assets are missing or inconsistent across versions1. Note that the root README.md is intentionally excluded from this specification per project direction, and three files referenced by the codebase (editor/ui.css, data/kitchen-deck.json, and systems/M00V.md) were either absent from the inspected zip archive or unavailable in the workspace records4.

Subsystem
Existing Files Audited
Current Capabilities
Gaps and Integration Debt
Desktop and Web Shell
package.json, desktop/main.js, M00V.html, index.html, manifest.webmanifest, sw.js, three-d-stage.js, packer/m00v-pack.mjs
Electron 45 shell loading app://m00v/M00V.html5; Three.js r187 importmap (three.module.js, three.webgpu.js, three.tsl.js)6; PWA manifest and network-first service worker in index.html5; <three-d-stage> WebGL shadow and OBJ+MTL/GLB exporter13; .m00v zip packer14.
editor/ui.css is linked in both HTML entrypoints but missing from the zip archive5; index.html includes PWA manifest and sw.js registration whereas M00V.html omits them and starts #top at opacity:06; no UI panel exists for video upload or MYND task inspection.
Spatial Editor and Renderers
editor/app.js, data/kitchen-shell.json, textures/*, vendor/rayzee/*, vendor/pathtracer/*
Loads kitchen-shell.json into nodes Map12; 26 procedural builders in BUILD12; manages state.objects, state.deck (Laydown), state.trunk (Lockbox), and IndexedDB local 3D model browser12; includes marchFrame() SDF raymarching, inkPass(), hlPass(), Rayzee WebGPU path tracing (rzStart/rzLoad), alignScan() ICP, detailPanel(), and the shack AI crew dock12.
data/kitchen-deck.json is missing from the zip archive5; app.js operates in plan inches (K = 0.0254) while pipeline modules output meters1; lacks scene_manifest.json hydration, InstancedMesh atlas shader (aInstanceUvRect), SVG callout leader lines, confidence heatmap, and MYND score badges3.
Model and LLM Server
server/m00v_server.py, server/blocks.ini, server/pyproject.toml, server/run.sh
FastAPI server on port 87775; GET /health GPU and model status8; POST /vggt (1–64 photos to .ply)8; POST /reconstruct (MapAnything + SAM 3 to segmented Y-up .ply and greedy 3D box merge)8; GET /files/{name}8; /comm/* proxy to llama-server on port 8779 using blocks.ini (lfm-350m, lfm-1.2b, lfm3-1.7b, lfm3-vl-2b, inkling-2-mini, bonsai-27b)5.
Accepts still photos only (1–64), with no video keyframe extraction8; lacks MASt3R, GroundingDINO/Florence-2, SAM 2, Depth Anything V2, PaddleOCR, and TRELLIS slots1; lacks multi-take differencing, SLSQP constraint solving, Render-and-Compare IoU, molding profile sweeping, and /mynd/* routes1.
M00V-MYND Control Plane
M00V-MYND_loop.py, M00V-MYND_view.html, M00V-MYND_dummy.py, M00V-MYND_launch.sh
Append-only JSONL ledger with NTRY/ACX/LYST primitives and gone: true retirement4; weighted EVIDENCE_WEIGHTS scorer (0–100, requiring at least 2 non-assessment entries)4; add/read/split/flow/register_process loop4; dual-pane 3d-force-graph server on port 51814; JSON-RPC MCP tool mode (graph, run, score, register)4.
Defaults M00V_LLM_URL to port 8888 instead of m00v_server.py (8777/8779)4; systems/M00V.md prompt file is absent from retrieved data4; graph() and M00V-MYND_view.html expect parent, from, to, acx, and ACX-hosted evidence that scene_manifest_to_m00v-v2.py did not emit4.
Scattered Pipeline Prototypes
NeuroSymbolic_3D_SceneGraph_Master_Doc.md (Modules 1–9), M00V_Notes_001.md, M00V_Notes_002_M00v-MYND_Integration.md
Complete standalone scripts for Laplacian keyframing, GroundingDINO/Florence-2 + SAM 2 + MASt3R lifting (run_real_video_pipeline-v4.py), Point-to-Plane ICP differencing (multi_take_diff.py, refine_mynd_pass-v2.py), SLSQP constraint solver (constraint_solver.py), Mask IoU (render_and_compare.py), LLM arbiter (card_arbiter.py), Savitzky-Golay molding sweeper, spine atlas packer, SQLite CardDatabase, viewer-v2.js, and --dry-run synthetic tests (test_pipeline_synthetic.py)1.
Scattered across markdown notes and versioned scripts (-v2 through -v4); conflicting Z-up vs. Y-up assumptions and scene_manifest dict vs. array schemas1; solve_tier_layout(cards) is stubbed out in pipeline_runner.py1; none of the scripts are wired into m00v_server.py or editor/app.js.

A close inspection of editor/app.js highlights three existing hooks that agents should extend rather than duplicate. First, scanFromPhotos(files) already posts up to 64 images plus #reconPrompts to ${SHACK_URL}/reconstruct (http://127.0.0.1:8777), fetches the Y-up .ply, parses segment (uint16) and confidence (uint8) vertex attributes in parsePLY(), and auto-registers the scan to the room shell with alignScan()12. Second, detailPanel() and noteHtml() already maintain a structured o._notes array on any selected object (Budget, Specs, Note, To-do, Measurement)12. Third, shack already orchestrates a Lead agent (@lead) and sub-agents (@hand) over /comm/chat with shScene() injecting room dimensions and object lists into system prompts12.
Unified BIOSYS-Grounded Architecture
The target M00V architecture unifies BIOSYS's core design principle—Everything Is a Budget—with the Neuro-Symbolic Coarse-to-Fine 3D Scene Graph1. In BIOSYS, an agent system outlives individual model generations by defining slots strictly by role, interface contract, and fractional resource budget, while treating specific models, toolkits, and hardware as swappable fills2. Adapted from BIOSYS's original scientific research domain to cluttered historic interiors (such as an 1895 Victorian residence featuring crown molding, wainscoting, curved plaster coves, and dense bookshelves), physical space becomes an Inventory Budget in which every wall, trim profile, furniture piece, and book is a living Card backed by multi-modal evidence ("informational hyperspectral imaging")1.
BIOSYS Layer Adoption Policy
To avoid over-engineering before multi-take monocular video reconstruction is verified end-to-end, agents must implement BIOSYS layers selectively according to the following rollout boundary2.

BIOSYS Layer
Core Mechanism
M00V Status
Concrete M00V Implementation
Layer 1: Runtime Efficiency
KV-cache compression (vllm-hyperkv), structured pruning (sparser-faster-llms), positional encoding (DroPE)2.
Defer (Phase 6+)3
Manage VRAM via m00v_server.py M00V_MAX_LOADED (2 models) and explicit /comm/load + /comm/unload orchestration8.
Layer 2: Evolutionary Self-Improvement
Free deterministic reward signals, adaptive memory (evo-memory), instruction/prompt evolution (LanguageEvolution)2.
Adopt Core Now; defer LoRA/adapter merging3
Log Render-and-Compare Mask IoU (>=0.80), ICP RMSE, and SLSQP solver residuals as free fitness signals in M00V-MYND_data.jsonl; refine open-vocabulary prompt lists from failure logs1.
Layer 3: Autonomous Loop
Hypothesis generation, execution, verification, reporting; process-as-data2.
Primary Core Loop3
M00V-MYND_loop.py, pipeline_runner.py, card_arbiter.py, and refine_mynd_pass-v2.py drive coarse-to-fine passes (room → furniture → prop) and spawn acx-rescan-* tasks on low-agreement Cards1.
Layer 4: Neuroevolution Substrate
GPU topology search (evotorch, tensorneat), quality-diversity (QDax)2.
Defer (Phase 6+)3
Omit JAX/PyTorch topology evolution dependencies until real room walkthrough pipelines are validated in production3.

Swappable Specialist Slot Matrix
Agents must encapsulate all vision, geometry, OCR, and LLM steps inside a slot registry (server/pipeline/slots.py) so m00v_server.py and offline batch runners share identical interfaces and scale cleanly across workstation VRAM limits2.

BIOSYS Slot
Role in M00V
Interface Contract
Current Fills (Swappable)
Budget and Device Policy
GeometrySlot
Monocular RGB video or photos to metric 3D pointmaps, camera intrinsics K, and extrinsics T_world_to_cam1.
Images/frames → {pts3d, confs, poses, intrinsics} + Y-up .ply8.
MapAnything (facebook/map-anything-apache, active /reconstruct), VGGT (facebook/VGGT-1B-Commercial, active /vggt), MASt3R (AsymmetricMASt3R / MASt3R-SLAM, video pipeline)1.
Lazy-loaded under _lock with bf16/fp16 autocast; explicit HTTP 503/507 error on missing auth or OOM8.
SegmentSlot
Open-vocabulary 2D instance segmentation and temporal video mask propagation1.
Images/video + prompt list → {obj_id: mask, label, score}1.
SAM 3 (facebook/sam3, active /reconstruct), GroundingDINO + SAM 2 (sam2.1_hiera_large), Florence-2-large + SAM 21.
Offloads to cuda:1 when multiple GPUs are available, matching get_sam3()8.
SurfaceDetailSlot
High-frequency depth and surface normals to separate raised Victorian trim from flat plaster1.
RGB keyframes → normal and high-frequency depth slices1.
Depth Anything V2 / Marigold (to be integrated for molding cross-sections)1.
Runs per-take on selected trim keyframes.
ClueWorkerSlot
External text, barcode, catalog, and domain-prior extraction1.
Rectified 2D crop + Card context → structured evidence entries1.
PaddleOCR / Florence-2 + Amazon order/ISBN lookup + Victorian architectural priors1.
CPU/lightweight GPU pass per unresolved Card crop.
OrchestratorSlot
MYND observation transcription (read), shack crew routing, and card_arbiter decisions1.
OpenAI /v1/chat/completions (POST /comm/chat) or strict Pydantic JSON schema1.
Local llama-server (blocks.ini: inkling-2-mini, lfm3-vl-2b, bonsai-27b) via m00v_server.py; optional Gemini 2.5 Flash escalation1.
Local ≤30% VRAM via --models-max; remote API escalation on demand2.
AssetGenSlot
Compiles LOCKED Cards into watertight .glb meshes or GPU-instanced atlas descriptors1.
Verified Card + crops/points → .glb + uv_rect1.
Parametric Molding Sweeper (shapely + trimesh), Spine Atlas Packer (PIL + toktx), TRELLIS (unique antiques)1.
Runs post-lock during export compilation.

End-to-End Closed-Loop Pipeline
Once integrated, the M00V pipeline executes an eight-stage coarse-to-fine loop (room → furniture → prop) connecting the frontend editor, FastAPI model slots, SQLite Card store, and M00V-MYND ledger1:
Multi-Take Capture and Adaptive Keyframing: The user uploads walkthrough videos (Take 1 baseline; Take 2 with moved furniture/props or close-up rescan passes) or up to 64 stills from editor/app.js to m00v_server.py1. Sharp keyframes are extracted via Laplacian variance (blur_thresh = 85.0, min_stride = 12)17.
Semantic Lifting and Static/Dynamic Tagging: GeometrySlot recovers dense metric 3D pointmaps and camera poses, while SegmentSlot propagates masks seeded from STATIC_PROMPTS (wall, crown molding, baseboard, wainscoting, window frame, doorframe, floor, ceiling, built-in cabinet) and DYNAMIC_PROMPTS (bookcase, desk, chair, sofa, table, lamp, box, book, electronics)1.
Multi-Take Alignment and 3D Differencing: multi_take_diff.py isolates static_mask points and runs Point-to-Plane ICP (Open3D or pure-NumPy/SciPy SVD fallback) to align Take 2 onto Take 1 without distortion from moved items1. Bidirectional distance thresholding (dist > voxel_size * 3.0) plus DBSCAN clustering (eps=0.08, min_points=25) promotes shifted clusters into discrete movable Cards (is_movable=True) and merges newly exposed wall/floor points into static Room Cards1.
Dual State Persistence and Clue Enrichment: Working Card geometry, constraints, and hypotheses are stored in SQLite (scene_cards.db) via CardDatabase, while immutable provenance events (NTRY, ACX, LYST) are appended to M00V-MYND_data.jsonl1. ClueWorkerSlot appends PaddleOCR/Florence-2 text, purchase history matches, and Victorian architectural rules1.
Deterministic Inverse-Variance Constraint Solving: constraint_solver.py resolves geometric collisions along walls via SciPy SLSQP weighted by inverse variance, w = (conf / (1.0 - conf + 1e-4))^2, holding high-certainty catalog items rigid (conf >= 0.90) while adjusting occluded, low-certainty wall bounds1.
Render-and-Compare Mask IoU Verification: render_and_compare.py projects the 8 corners of each solved 3D bounding box through (K, T_world_to_cam) onto reference video frames and computes 2D Mask IoU against SAM 2/SAM 3 masks1. IoU ≥ 0.80 verifies alignment (spatial_check agreement, weight 0.9); IoU < 0.80 flags physical mismatches such as concealed radiators or trim spacers1.
MYND Convergence Scoring and Arbiter Transitions: M00V-MYND_loop.py score() computes a 0–100 weighted agreement score once at least two non-assessment evidence sources exist4. card_arbiter.py transitions each Card (LOCK_AND_GENERATE_ASSET, RERUN_CONSTRAINT_SOLVER, REQUEST_CLOSEUP_CROP, or ADD_GAP_HYPOTHESIS)1. Any Card scoring below threshold spawns a pending acx-rescan-* action in M00V-MYND_data.jsonl, which refine_mynd_pass-v2.py resolves and retires ("gone": true) once a close-up pass is ingested3.
Parametric Compilation and Editor Hydration: LOCKED Cards compile into swept Victorian molding .glb meshes (extract_molding_profile.py + sweep_molding.py), packed prop texture atlases (pack_spine_atlas.py), and scene_manifest.json1. editor/app.js hydrates scene_manifest.json into state.objects, state.deck, and GPU-instanced InstancedMesh groups, surfacing MYND scores, SVG 3D-to-2D callouts, and confidence heatmaps inside the existing editor UI3.
Critical Schema, Coordinate, and Port Reconciliations
VS Code agents integrating the prototype modules into M00V must resolve five concrete incompatibilities identified by comparing the active codebase against the prototype scripts. Fixing these contracts first prevents silent scene inversions, missing graph edges, and runtime crashes.
1. Coordinate Systems and Unit Conversion Bridge
Three distinct coordinate frames exist across the M00V ecosystem and must convert cleanly at the m00v_server.py / editor/app.js boundary:

Layer
Axes Convention
Units
Required Normalization Rule
editor/app.js Plan State (state.objects, kitchen-shell.json)
Plan X right, Y depth (into screen), Z up; origin offset CX = 66, CY = 7812
Inches (K = 0.0254 m/in)12
toW(x, y, z) = [(x - 66) * 0.0254, z * 0.0254, -(y - 78) * 0.0254]12.
Three.js World, m00v_server.py /reconstruct, and scene_manifest.json
Right-handed Y-up (X right, Y up, Z toward viewer)1
Meters1
Canonical Interchange Format across all JSON manifests, .glb/.ply assets, and HTTP responses1.
Neuro-Symbolic Python Modules (ingest_video.py, multi_take_diff.py, render_and_compare.py)
Z-up (center_xyz_zup) or OpenCV camera (X right, Y down, Z forward)1
Meters1
Must apply Z-up → Y-up ([x, z, -y], dimensions [w, h, d]) or OpenCV diag(1, -1, -1) before emitting scene_manifest.json1.

Agents must add an inverse conversion helper fromW(vec3Meters) in editor/app.js—computing x_in = vec3.x / K + CX, y_in = -vec3.z / K + CY, z_in = vec3.y / K, and dims_in = dims_m / K—so every Card imported from scene_manifest.json into state.objects or state.deck respects app.js snapping (1″ default), fmt() readouts, and clearance checks12.
2. Reconciling M00V-MYND Record Primitives and Scorer Placement
Comparing M00V-MYND_loop.py and M00V-MYND_view.html against scene_manifest_to_m00v-v2.py and run_real_video_pipeline-v4.py reveals five schema mismatches that break graph rendering and scoring in M00V-MYND_view.html4:
Evidence and score() Placement (ACX vs. NTRY): M00V-MYND_loop.py (graph(), scores, and MCP score) and M00V-MYND_view.html (show()) compute and display evidence and score only on ACX action records (as demonstrated in M00V-MYND_dummy.py), whereas scene_manifest_to_m00v-v2.py wrote evidence and score onto NTRY records and left verification ACX nodes without evidence4. Agents must emit a dedicated verification ACX record per Card (e.g., acx:verify:<card_id>) carrying evidence so M00V-MYND_loop.py and M00V-MYND_view.html score and display it natively, while mirroring score onto the NTRY state for fast manifest lookup.
Causal Link Keys (from/to vs. uses/gives): graph() builds "in" and "out" graph edges exclusively from a.get("from", []) and a.get("to", []) on ACX records, and M00V-MYND_view.html reads n.from and n.to; scene_manifest_to_m00v-v2.py erroneously emitted "uses" and "gives"4.
Hierarchy Nesting (parent): graph(recs, level) filters records by r.get("parent") == level and computes has_children from r.get("parent")4. Records emitted without parent flatten onto root and cannot drill down in M00V-MYND_view.html4. Spatial NTRY and ACX records must populate parent (None at root/house level, room ID for furniture, furniture/cluster ID for props and verification actions)1.
Source Link Key (id vs. ref): graph() generates "says" edges from e["id"] where e.get("kind") == "source", whereas scene_manifest_to_m00v-v2.py wrote "ref"4.
List Key (acx vs. items) and kind Coloring: M00V-MYND_view.html expects l.acx (an array of ACX IDs) on every LYST record and colors NTRY nodes via COLOR[n.kind] (root, source, process, thing, state, missing)10. Emitting LYST with "items" instead of "acx" throws a TypeError in side() and light()10.
Agents must replace the standalone -v2 bridge scripts with a single canonical mynd/mynd_bridge.py implementing exact M00V-MYND_loop.py keys (t, id, kind, parent, from, to, acx, and "id" inside source evidence)4.
3. Standardizing scene_manifest.json Schema (v1.2)
export_webgpu_scene.py (NeuroSymbolic_3D_SceneGraph_Master_Doc.md) defines nodes and instanced_groups as JSON dicts with uv_offset_scale, whereas run_real_video_pipeline-v4.py and viewer-v2.js define both as JSON arrays with uv_rect and base_mesh_uri1. Agents must standardize on Schema v1.2 using arrays for nodes and instanced_groups (preserving deterministic array indexing for O(1) GPU instanceId picking), supporting base_mesh_uri, atlas_texture_uri, uv_rect, and card_metadata (label, confidence, iou_verified, mynd_score, provenance_notes), while providing a two-line normalization shim in editor/app.js if dict-keyed v1.1 manifests are imported1.
4. Unifying Server Ports (8777 / 8779 vs. 8888 / 5181)
M00V-MYND_loop.py defaults M00V_LLM_URL to http://127.0.0.1:8888/v1 and serves its UI on port 5181, whereas server/m00v_server.py runs FastAPI on port 8777 and auto-manages llama-server on port 87794. Agents should update M00V-MYND_loop.py and card_arbiter.py to default M00V_LLM_URL to http://127.0.0.1:8779/v1 (or route through http://127.0.0.1:8777/comm/chat so ensure_llama() starts llama-server on demand), and mount M00V-MYND's /graph, /scores, and M00V-MYND_view.html endpoints directly under /mynd/* on m00v_server.py while keeping standalone CLI (5181) functional4.
Target Repository Structure and Module Mapping
To eliminate versioned prototype sprawl (-v2, -v3, -v4), agents should consolidate all files into the existing M00V/ repository layout according to the following mapping:

Target Path in M00V/
Source Material
Responsibility in Finished App
desktop/main.js, M00V.html, index.html, editor/ui.css
Existing zip5 + restored ui.css
Unified Electron and web/PWA shells; Nocturne design tokens plus layout styles5.
editor/app.js
Existing editor5 + viewer-v2.js3 + instanced_atlas.wgsl1
Primary 3D workspace: adds fromW()/toW() bridge, loadSceneManifest(), InstancedMesh atlas shader (aInstanceUvRect), SVG callout reticle, confidence heatmap, Card Provenance/MYND drawer, video/multi-take UI, and /mynd embed.
data/kitchen-shell.json, data/kitchen-deck.json
Existing shell5 + generated starter deck
Default architectural shell and laydown Card templates5.
server/m00v_server.py
Existing FastAPI server8
Unified backend (8777): retains /health, /vggt, /reconstruct, /files/{name}, /comm/*; adds /ingest/video, /pipeline/diff, /pipeline/solve, /pipeline/refine, /files/scene/*, and /mynd/* routes.
server/pipeline/slots.py
BIOSYS2 + m00v_server.py8 + ingest_video.py1
Swappable GeometrySlot, SegmentSlot, SurfaceDetailSlot, ClueWorkerSlot, OrchestratorSlot, and AssetGenSlot registry with VRAM-safe load/unload hooks.
server/pipeline/ingest_video.py
run_real_video_pipeline-v4.py17 + Module 11
Adaptive Laplacian keyframe extraction, GroundingDINO/Florence-2 seed detection, SAM 2 propagation, MASt3R/MapAnything lifting, and --dry-run synthetic generator.
server/pipeline/multi_take_diff.py
Module 21 + refine_mynd_pass-v2.py3
Static-architecture Point-to-Plane ICP (Open3D + NumPy/SciPy SVD fallback), DBSCAN moved-object Card promotion, and occluded wall backfilling.
server/pipeline/constraint_solver.py
Module 31
Inverse-variance weighted SciPy SLSQP layout optimizer (solve_tier_layout) resolving wall vs. furniture collisions.
server/pipeline/render_and_compare.py
Module 41 + compute_box_mask_iou17
Projects solved 3D boxes through (K, T_world_to_cam) onto video stills, computes Mask IoU, and saves verification overlays.
server/pipeline/card_store.py
Module 8 (CardDatabase)1
SQLite scene_cards.db store tracking hierarchical room, furniture, and prop Cards, solver constraints, and lock state.
server/pipeline/card_arbiter.py
Module 51
Structured-output convergence arbiter using OrchestratorSlot (llama-server JSON mode or gemini-2.5-flash) with Victorian gap-hypothesis rules.
server/pipeline/geometry_compiler.py
Modules 6 & 7 (extract_molding_profile.py, sweep_molding.py, pack_spine_atlas.py, export_webgpu_scene.py)1
Savitzky-Golay molding profile slicing, B-spline trim .glb sweeping, spine texture atlas packing (.png/.ktx2), and scene_manifest.json v1.2 compilation.
server/pipeline/runner.py
pipeline_runner.py1 + refine_mynd_pass-v2.py3
Master coarse-to-fine orchestrator and close-up ICP refinement loop bridging SQLite, mynd_bridge.py, and geometry_compiler.py.
mynd/M00V-MYND_loop.py, mynd/M00V-MYND_view.html, mynd/mynd_bridge.py, mynd/systems/M00V.md
M00V-MYND archive4 + fixed scene_manifest_to_m00v-v2.py11
Canonical append-only MYND engine, systems/M00V.md observation prompt, force-graph debugger, and schema-compliant scene_manifest ↔ MYND adapter.
tests/test_pipeline_synthetic.py
test_pipeline_synthetic.py18 + --dry-run assertions17
Zero-GPU CI suite verifying ICP diffing, SLSQP wall adjustment, Mask IoU, MYND load()/score(), and manifest export.

Phased Agentic Execution Plan for VS Code
VS Code coding agents should execute the following five workstreams in strict order, verifying each acceptance gate before starting the next stage.
Workstream 1: Workspace Repair, Missing Assets, and Canonical Contracts
Agents must stabilize the existing app shell and establish shared schemas before modifying inference or UI logic.
Inspect the local workspace for editor/ui.css, data/kitchen-deck.json, mynd/systems/M00V.md, and M00V-MYND_data.jsonl, which were absent or unreadable in the remote snapshot4. If editor/ui.css is missing, author clean layout rules matching the Nocturne tokens (_ds/nocturne-.../styles.css) for #top, #left, #stagewrap, #right, #status, .tb, .seg, and #dock5. If data/kitchen-deck.json is missing, create a valid starter array matching deckNew() and BUILD object types (fridge, base_cabinet, sink_cabinet, shelf, chair, box, light)12.
Unify M00V.html and index.html by adding the PWA manifest/icon links to M00V.html (or updating desktop/main.js to load index.html, which already gates sw.js registration away from app://)5.
Create server/pipeline/schemas.py codifying Card JSON, Scene Manifest v1.2 (Y-up meters, array-based nodes and instanced_groups), and M00V-MYND Record contracts1.
Create mynd/mynd_bridge.py by porting scene_manifest_to_m00v-v2.py and fixing the five schema mismatches identified earlier: emit parent and kind on NTRY records, from/to on ACX records, "id" inside source evidence items, "acx" on LYST records, and verification ACX nodes (acx:verify:<card_id>) holding evidence so M00V-MYND_loop.py score() and M00V-MYND_view.html render scores natively4.
Update mynd/M00V-MYND_loop.py to default M00V_LLM_URL to http://127.0.0.1:8779/v1 and ensure mynd/systems/M00V.md exists so only_sylf() and register_process() run cleanly4.
Gate 1 Verification: Launch npm start and npm run web with zero 404 console errors; run python3 mynd/M00V-MYND_loop.py register and python3 mynd/M00V-MYND_dummy.py, confirming M00V-MYND_view.html renders all three nested graph levels (process:reconstruct → dummy:recon:vggt) and displays ACX scores4.
Workstream 2: Modular Pipeline Assembly and Deterministic Core
Agents will consolidate the Neuro-Symbolic Python modules under server/pipeline/ and complete the stubbed solver integration1.
Implement server/pipeline/card_store.py (CardDatabase) and server/pipeline/constraint_solver.py, implementing solve_tier_layout(cards) (currently a commented stub in pipeline_runner.py) to build dynamic SLSQP decision variables and non-penetration inequalities across all Cards sharing a room or wall constraint1.
Implement server/pipeline/multi_take_diff.py merging align_and_diff_takes() with the pure-NumPy/SciPy SVD Point-to-Plane ICP fallback from refine_mynd_pass-v2.py so multi-take registration runs both with and without open3d1.
Implement server/pipeline/render_and_compare.py supporting oriented 3D bounding boxes (yaw_rad and quaternions), returning Mask IoU and optional overlay diagnostic PNGs1.
Implement server/pipeline/card_arbiter.py behind OrchestratorSlot: route structured JSON evaluation through m00v_server.py's local llama-server (POST /comm/chat / OpenAI json_object mode) by default, with optional escalation to gemini-2.5-flash when GEMINI_API_KEY is set1.
Implement server/pipeline/geometry_compiler.py combining extract_molding_cross_section(), generate_curved_bay_path(), export_molding_glb(), pack_texture_atlas(), and compile_webgpu_manifest() (outputting Scene Manifest v1.2 in Y-up meters)1.
Implement server/pipeline/runner.py combining run_coarse_to_fine_pipeline() and run_refinement_pass() so every Card transition updates scene_cards.db, appends to M00V-MYND_data.jsonl via mynd_bridge.py, and compiles scene_manifest.json1.
Gate 2 Verification: Run pytest tests/test_pipeline_synthetic.py and python3 server/pipeline/runner.py --dry-run; confirm all four synthetic tests pass (Take 2 ICP alignment, SLSQP stretching the 50%-certain wall from 2.10m to 2.20m, Mask IoU ≥ 0.80, and acx-rescan-card-obj-003 refinement lifting IoU to 0.920 and score to 92) and that M00V-MYND_loop.py scores returns valid 0–100 integers3.
Workstream 3: FastAPI Server Slot Integration (server/m00v_server.py)
Agents will upgrade server/m00v_server.py into the unified gateway for both the existing photo editor and the new multi-take video pipeline8.
Create server/pipeline/slots.py wrapping MapAnything, VGGT, SAM 3, MASt3R, GroundingDINO, Florence-2, SAM 2, Depth Anything V2, and PaddleOCR behind lazy slot loaders under _lock, reporting each slot's load state and error cause in GET /health ("nothing runs silently degraded")1.
Preserve existing POST /vggt, POST /reconstruct, GET /files/{name}, and /comm/* routes intact so existing photo workflows in app.js never regress8.
Add POST /ingest/video accepting .mp4/.mov uploads (plus take_id, prompts, geometry_slot, segment_slot, and dry_run), running keyframe extraction, detection, 3D lifting, CardDatabase insertion, mynd_bridge.py logging, and scene_manifest.json compilation8.
Add POST /pipeline/diff (multi-take differencing), POST /pipeline/solve (constraint solver + Render-and-Compare + arbiter loop), and POST /pipeline/refine (close-up ICP pass resolving pending acx-rescan-* tasks)1.
Add GET /files/scene/{job_id}/{path:path} to serve compiled scene_manifest.json, .glb meshes, texture atlases, and IoU overlays, and mount /mynd/ (M00V-MYND_view.html, /mynd/graph, /mynd/scores, /mynd/lib/*) directly onto m00v_server.py1.
Gate 3 Verification: GET /health reports CUDA status, loaded/available slots, and llama-server health; POST /ingest/video?dry_run=true returns a job ID, valid scene_manifest.json URL, and populated GET /mynd/graph JSON8.
Workstream 4: Editor Frontend Unification (editor/app.js and HTML)
Agents will integrate viewer-v2.js and instanced_atlas.wgsl features directly into editor/app.js without breaking existing kitchen state, unit formatting, or rendering passes1.
Coordinate and Manifest Hydration: Implement fromW() and loadSceneManifest(urlOrJson) in editor/app.js. Convert nodes (tier: "room" | "furniture") from Y-up meters to plan inches and upsert them into state.objects (using o.type = 'model' or o.rep for .glb assets) and state.deck (Cards)1.
GPU-Instanced Prop Rendering: Port createInstancedBookGroup() (onBeforeCompile patching MeshStandardMaterial with InstancedBufferAttribute aInstanceUvRect) from M00V_Notes_001.md into editor/app.js for instanced_groups, with a clean WGSL/TSL path (instanced_atlas.wgsl) when three.webgpu.js is active and instance flattening in rzExport() for Rayzee path tracing1.
Interactive Card Provenance, SVG Callout, and Confidence Heatmap: Add <svg id="callout-svg"> inside #stagewrap3. Extend renderInspector() and detailPanel() in editor/app.js so selecting any manifest-backed object or InstancedMesh instance draws the 3D-to-2D SVG leader line and displays Confidence percentage, Render-and-Compare IoU badge, MYND Score (0–100), pending acx-rescan-* status, and provenance_notes3. Add a Confidence Heatmap checkbox in #right's View section applying HSL confidence tinting (red low → green high) across standard and instanced meshes3.
Video Ingestion and MYND UI Controls: Extend the Photogrammetry section in #right (#bLoadScan, #bImport, #bPhotos, #reconPrompts) with a "From video…" multi-take ingestion flow (POST /ingest/video, POST /pipeline/diff, POST /pipeline/solve) and add a "MYND" cell/modal in initDock() opening /mynd/ (M00V-MYND_view.html)6.
Shack Crew Awareness: Update shScene() so shack Lead and Hand agents receive each object's Card confidence, IoU score, and pending acx-rescan-* tasks when advising on layout adjustments or close-up passes12.
Gate 4 Verification: Loading the --dry-run scene_manifest.json in M00V.html renders the bookshelf (IoU=0.96), instanced reference stack, and occluded brass lamp (IoU=0.332, flagged red as Needs Rescan) in metric scale inside the room; clicking any item draws the SVG leader line and populates #inspector badges; triggering POST /pipeline/refine updates the lamp geometry in place3.
Workstream 5: Victorian Parametric Compilation and Clue Workers
Once single-room and multi-take loops pass end-to-end, agents will enable the domain-specific Victorian enrichment layers1.
Wire SurfaceDetailSlot (Depth Anything V2) into geometry_compiler.py (extract_molding_cross_section + sweep_molding) to extrude watertight .glb crown molding, wainscoting, and curved bay-window plaster coves1.
Wire ClueWorkerSlot (PaddleOCR / Florence-2) to rectify spine/label crops, pack atlases via pack_texture_atlas(), and parse local order-history/ISBN records into high-stiffness manual_measurement / source evidence for card_arbiter.py and constraint_solver.py1.
Wire TRELLIS into AssetGenSlot for LOCKED irregular antiques where parametric boxes or swept profiles are insufficient1.
Operational Guardrails for Coding Agents
Append-Only MYND Integrity: Never edit or overwrite lines in M00V-MYND_data.jsonl; append state updates and retire resolved tasks strictly via put(..., {"gone": true}) and reduce via load()4.
VRAM Budget Discipline: Heavy vision models (MapAnything, SAM 3, MASt3R, SAM 2) and llama-server share workstation VRAM; slots.py must coordinate unloading via POST /comm/unload or exclusive locks before loading competing GPU pipelines2.
Explicit Failure Over Silent Degradation: Missing HuggingFace credentials (facebook/VGGT-1B-Commercial, facebook/sam3), missing CUDA GPUs, or absent optional packages (open3d, mast3r, sam2) must return explicit HTTP 503 diagnostics naming the cause, while --dry-run and tests/test_pipeline_synthetic.py remain 100% functional on CPU without API keys8.
Zero Regression on Existing Kitchen Workflows: Existing data/kitchen-shell.json rendering, Scaniverse .ply loading (#bLoadScan), alignScan(), trunkStash()/lockboxPack(), and GLB/OBJ/JSON exports must continue working unchanged, with Neuro-Symbolic Card fields added strictly as backward-compatible extensions to state.objects and state.deck12.
Continuous Synthetic Regression: Every agentic milestone must keep tests/test_pipeline_synthetic.py and runner.py --dry-run passing across scene_cards.db, scene_manifest.json, M00V-MYND_data.jsonl, and editor/app.js1.
Works cited
NeuroSymbolic_3D_SceneGraph_Master_Doc.md
BIOSYS[Self-Evolving Agent Architecture]_01.md
M00V_Notes_002_M00v-MYND_Integration.md
M00V-MYND_loop.py, https://drive.google.com/open?id=1efhcTN7NPsaCFt0Bhim_CCQXqD0s8jxo
M00V_full_202612012240.zip, https://drive.google.com/open?id=15UAgohxFR29nYBDt5y-7Toh9rVI8XGTy
M00V.html, https://drive.google.com/open?id=1gs9jpomL4yombWpFgOwC0a5rOTfBoKsT
main.js, https://drive.google.com/open?id=1ZdOYcNLTj0dyFIm3_mZ58Bo5mwYBTcCp
m00v_server.py, https://drive.google.com/open?id=1goX5J6CFNcddVHGH-AOtFZYp1DUPdlaP
index.html, https://drive.google.com/open?id=1jPD6E4Jn4IfIGXvTdHLfu668MxXuIY4N
M00V-MYND_view.html, https://drive.google.com/open?id=1t01FOtm6B1x_Gdq_PdjUUvHk59tCodZf
scene_manifest_to_m00v-v2.py, https://drive.google.com/open?id=1KS6yiwtIOAwCEV8pouWSAbLP8ZREeTIl
app.js, https://drive.google.com/open?id=1W7uNdg89gfTlSFJb4k7-tZDjvjzqIG_9
three-d-stage.js, https://drive.google.com/open?id=13NGnZn9gnS-2R2Q9vO6AUbbID7EGBbi4
m00v-pack.mjs, https://drive.google.com/open?id=1KEL-CPdOZtHlKDX4bkzzaeHL6yTDTj30
M00V_Notes_001.md
M00V-MYND_launch.sh, https://drive.google.com/open?id=1rhzfOBn1wRdOx13UTjp2q3GrgYp7XBus
M00V-MYND_M00V-NOTES_INCORPORATION.md, https://drive.google.com/open?id=1ivpuNzME4MzcJSkO6dFupepj5jVzJXPF
M00V_Notes_001.md, https://drive.google.com/open?id=1bHY4VioZwtoOGRcD1TYmx2_2BTfL79QK
M00V-MYND_dummy.py, https://drive.google.com/open?id=1Wz2DFCGR-ASArTjAQUWKROBR-eQKzqqB

