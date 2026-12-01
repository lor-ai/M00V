"""M00V's local model server.

M00V runs in the browser; the heavy models run here, on the GPU box, and the editor calls them over HTTP.
Each model is loaded the first time it is asked for and kept on the GPU. Nothing runs silently degraded:
if a model can't load (no access to its weights, no GPU, no package), the endpoint answers with an error
that names the cause, and /health says the same.

Endpoints
  GET  /health        which GPUs are here, which models are loaded or failed, versions
  POST /vggt          photos (multipart field "images", 1 to 64 files) -> cameras + point cloud
  GET  /files/{name}  a result file written by a call (point clouds as .ply)
  GET  /comm/models   the neural blocks (language models) and whether each is loaded
  POST /comm/load     {"model": id}   load a block onto the GPU
  POST /comm/unload   {"model": id}   free it
  POST /comm/chat     an OpenAI chat-completions body; streams when "stream": true

Language models run in llama.cpp's llama-server in router mode (the build Unsloth Studio ships), which this server
starts itself on first use. Blocks are the sections of blocks.ini plus every GGUF in the models folder and cache.

Reuse: VGGT, facebookresearch/vggt (VGGT License; weights facebook/VGGT-1B-Commercial, gated, commercial use except military).
"""
from __future__ import annotations

import os, re, subprocess, tempfile, threading, time, traceback, uuid
from pathlib import Path

import numpy as np
from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
import httpx

VGGT_ID = os.environ.get("M00V_VGGT", "facebook/VGGT-1B-Commercial")
OUT = Path(os.environ.get("M00V_OUT", Path(__file__).with_name("results")))
OUT.mkdir(parents=True, exist_ok=True)

LLAMA_BIN = os.environ.get("M00V_LLAMA", str(Path.home() / ".unsloth/llama.cpp/build/bin/llama-server"))
LLAMA_PORT = int(os.environ.get("M00V_LLAMA_PORT", "8779"))
LLAMA = f"http://127.0.0.1:{LLAMA_PORT}"
MODELS_DIR = os.environ.get("M00V_MODELS", str(Path.home() / "models"))
BLOCKS = Path(__file__).with_name("blocks.ini")
MAX_LOADED = os.environ.get("M00V_MAX_LOADED", "2")

app = FastAPI(title="M00V model server", version="0.2.0")
# The editor is served from other origins (the artifact page, GitHub Pages, a local file server), so any origin may call.
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


@app.middleware("http")
async def private_network(request: Request, call_next):
    # Chrome asks before a public page may reach a server on this machine; this is the yes.
    if request.method == "OPTIONS" and request.headers.get("access-control-request-private-network"):
        resp = JSONResponse({}, status_code=204)
        resp.headers.update({
            "Access-Control-Allow-Origin": request.headers.get("origin", "*"),
            "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
            "Access-Control-Allow-Headers": request.headers.get("access-control-request-headers", "*"),
            "Access-Control-Allow-Private-Network": "true",
        })
        return resp
    resp = await call_next(request)
    resp.headers["Access-Control-Allow-Private-Network"] = "true"
    return resp


# ---------- models: loaded on first use, kept, failures remembered ----------
_lock = threading.Lock()
_models: dict[str, object] = {}
_errors: dict[str, str] = {}


def _torch():
    import torch
    if not torch.cuda.is_available():
        raise RuntimeError("no CUDA GPU visible to PyTorch")
    return torch


def get_vggt():
    with _lock:
        if "vggt" in _models:
            return _models["vggt"]
        try:
            torch = _torch()
            from vggt.models.vggt import VGGT
            t0 = time.time()
            model = VGGT.from_pretrained(VGGT_ID).to("cuda").eval()
            _models["vggt"] = model
            _errors.pop("vggt", None)
            print(f"[m00v] VGGT loaded from {VGGT_ID} in {time.time() - t0:.1f}s", flush=True)
            return model
        except Exception as e:  # remember why, so /health can say
            msg = str(e)
            if re.search(r"401|403|gated|Repository Not Found|not authorized|Cannot access", msg, re.I):
                msg = (f"no access to {VGGT_ID}: accept its licence on huggingface.co/{VGGT_ID}, "
                       f"then run `uv run hf auth login` in the server folder. ({msg.splitlines()[0][:200]})")
            _errors["vggt"] = msg
            raise RuntimeError(msg) from e


@app.get("/health")
def health():
    info = {"server": "m00v", "version": app.version, "llama": {"running": _llama_up(), "bin": LLAMA_BIN, "error": _errors.get("llama")}, "models": {"vggt": {"id": VGGT_ID, "loaded": "vggt" in _models, "error": _errors.get("vggt")}}}
    try:
        import torch
        info["torch"] = torch.__version__
        info["cuda"] = torch.cuda.is_available()
        info["gpus"] = [{"name": torch.cuda.get_device_name(i), "memGB": round(torch.cuda.get_device_properties(i).total_memory / 2**30, 1)} for i in range(torch.cuda.device_count())]
    except Exception as e:
        info["torch_error"] = str(e)
    return info


def _write_ply(path: Path, pts: np.ndarray, rgb: np.ndarray):
    """Binary little-endian PLY with float xyz and uchar rgb: what M00V's scan import reads."""
    n = len(pts)
    head = (f"ply\nformat binary_little_endian 1.0\nelement vertex {n}\n"
            "property float x\nproperty float y\nproperty float z\n"
            "property uchar red\nproperty uchar green\nproperty uchar blue\nend_header\n").encode()
    rec = np.empty(n, dtype=[("x", "<f4"), ("y", "<f4"), ("z", "<f4"), ("r", "u1"), ("g", "u1"), ("b", "u1")])
    rec["x"], rec["y"], rec["z"] = pts[:, 0], pts[:, 1], pts[:, 2]
    rec["r"], rec["g"], rec["b"] = rgb[:, 0], rgb[:, 1], rgb[:, 2]
    with open(path, "wb") as f:
        f.write(head); f.write(rec.tobytes())


@app.post("/vggt")
async def vggt(images: list[UploadFile] = File(...), conf: float = Form(50.0), max_points: int = Form(400_000), mode: str = Form("pad")):
    """Photos -> where each was taken from, and a coloured point cloud.

    Cameras are OpenCV convention (camera from world, x right, y down, z forward), in VGGT's own scale and frame:
    the first photo's camera sits at the origin. M00V lines that frame up to the room afterwards.
    conf: keep the points whose confidence is above this percentile (0 keeps all).
    """
    if not 1 <= len(images) <= 64:
        raise HTTPException(400, "send between 1 and 64 photos")
    if mode not in ("pad", "crop"):
        raise HTTPException(400, "mode is pad or crop")
    try:
        model = get_vggt()
    except Exception as e:
        raise HTTPException(503, f"VGGT unavailable: {e}")
    torch = _torch()
    from vggt.utils.load_fn import load_and_preprocess_images
    from vggt.utils.pose_enc import pose_encoding_to_extri_intri
    from vggt.utils.geometry import unproject_depth_map_to_point_map

    t0 = time.time()
    with tempfile.TemporaryDirectory() as tmp:
        paths, names = [], []
        for i, up in enumerate(images):
            p = Path(tmp) / f"{i:03d}{Path(up.filename or 'x.jpg').suffix or '.jpg'}"
            p.write_bytes(await up.read()); paths.append(str(p)); names.append(up.filename or p.name)
        try:
            imgs = load_and_preprocess_images(paths, mode=mode).to("cuda")
        except Exception as e:
            raise HTTPException(400, f"could not read the photos: {e}")
    H, W = imgs.shape[-2:]
    dtype = torch.bfloat16 if torch.cuda.get_device_capability()[0] >= 8 else torch.float16
    try:
        with torch.no_grad(), torch.autocast("cuda", dtype=dtype):
            pred = model(imgs)
        extr, intr = pose_encoding_to_extri_intri(pred["pose_enc"], (H, W))
        depth = pred["depth"].squeeze(0).float().cpu().numpy()          # S,H,W,1
        dconf = pred["depth_conf"].squeeze(0).float().cpu().numpy()     # S,H,W
        extr = extr.squeeze(0).float().cpu().numpy(); intr = intr.squeeze(0).float().cpu().numpy()
        pts = unproject_depth_map_to_point_map(depth, extr, intr)       # S,H,W,3
    except torch.cuda.OutOfMemoryError:
        torch.cuda.empty_cache()
        raise HTTPException(507, f"out of GPU memory for {len(paths)} photos; send fewer")
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(500, f"VGGT failed: {e}")

    rgb = (imgs.permute(0, 2, 3, 1).float().cpu().numpy() * 255).clip(0, 255).astype(np.uint8)  # S,H,W,3
    P, C, F = pts.reshape(-1, 3), rgb.reshape(-1, 3), dconf.reshape(-1)
    keep = np.isfinite(P).all(1)
    if conf > 0:
        keep &= F >= np.percentile(F[keep], min(99.0, conf))
    P, C = P[keep], C[keep]
    if len(P) > max_points:
        idx = np.random.default_rng(0).choice(len(P), max_points, replace=False); P, C = P[idx], C[idx]
    rid = uuid.uuid4().hex[:12]
    ply = OUT / f"vggt_{rid}.ply"; _write_ply(ply, P.astype(np.float32), C)
    cams = []
    for i in range(len(names)):
        E = np.vstack([extr[i], [0, 0, 0, 1]]); cw = np.linalg.inv(E)  # world from camera
        cams.append({"name": names[i], "extrinsic": extr[i].tolist(), "intrinsic": intr[i].tolist(),
                     "position": cw[:3, 3].tolist(), "imageSize": [int(W), int(H)],
                     "fovY": float(2 * np.degrees(np.arctan(H / (2 * intr[i][1][1]))))})
    return {"id": rid, "seconds": round(time.time() - t0, 2), "cameras": cams, "points": int(len(P)), "ply": f"/files/{ply.name}"}


@app.get("/files/{name}")
def files(name: str):
    if not re.fullmatch(r"[\w.-]+\.ply", name):
        raise HTTPException(400, "bad name")
    p = OUT / name
    if not p.exists():
        raise HTTPException(404, "no such result")
    return FileResponse(p, media_type="application/octet-stream", filename=name)


# ---------- neural blocks: language models behind llama-server's router ----------
_llama_proc = None


def _llama_up() -> bool:
    try:
        return httpx.get(f"{LLAMA}/health", timeout=1.5).status_code == 200
    except Exception:
        return False


def ensure_llama():
    """Start llama-server in router mode if it is not already answering. Raises with the reason if it can't."""
    global _llama_proc
    if _llama_up():
        return
    with _lock:
        if _llama_up():
            return
        if not Path(LLAMA_BIN).exists():
            _errors["llama"] = f"llama-server not found at {LLAMA_BIN} (set M00V_LLAMA)"
            raise RuntimeError(_errors["llama"])
        cmd = [LLAMA_BIN, "--host", "127.0.0.1", "--port", str(LLAMA_PORT), "--models-max", MAX_LOADED, "-ngl", "99"]
        if BLOCKS.exists():
            cmd += ["--models-preset", str(BLOCKS)]
        if Path(MODELS_DIR).is_dir():
            cmd += ["--models-dir", MODELS_DIR]
        log = open(Path(__file__).with_name("llama.log"), "ab")
        _llama_proc = subprocess.Popen(cmd, stdout=log, stderr=subprocess.STDOUT)
        for _ in range(60):
            if _llama_up():
                _errors.pop("llama", None)
                return
            if _llama_proc.poll() is not None:
                break
            time.sleep(0.25)
        _errors["llama"] = f"llama-server did not start (exit {_llama_proc.poll()}); see llama.log"
        raise RuntimeError(_errors["llama"])


def _need_llama():
    try:
        ensure_llama()
    except Exception as e:
        raise HTTPException(503, f"language models unavailable: {e}")


@app.get("/comm/models")
def comm_models():
    _need_llama()
    data = httpx.get(f"{LLAMA}/models", timeout=10).json().get("data", [])
    return {"models": [{"id": m["id"], "status": (m.get("status") or {}).get("value", "unknown"),
                        "preset": m.get("source") == "preset",
                        "vision": "image" in ((m.get("architecture") or {}).get("input_modalities") or [])} for m in data]}


@app.post("/comm/load")
async def comm_load(body: dict):
    _need_llama()
    async with httpx.AsyncClient(timeout=600) as c:
        r = await c.post(f"{LLAMA}/models/load", json={"model": body.get("model")})
    return JSONResponse(r.json(), status_code=r.status_code)


@app.post("/comm/unload")
async def comm_unload(body: dict):
    _need_llama()
    async with httpx.AsyncClient(timeout=60) as c:
        r = await c.post(f"{LLAMA}/models/unload", json={"model": body.get("model")})
    return JSONResponse(r.json(), status_code=r.status_code)


@app.post("/comm/chat")
async def comm_chat(body: dict):
    """OpenAI chat-completions, passed through. The model named in the body is loaded on demand."""
    _need_llama()
    if not body.get("stream"):
        async with httpx.AsyncClient(timeout=900) as c:
            r = await c.post(f"{LLAMA}/v1/chat/completions", json=body)
        return JSONResponse(r.json(), status_code=r.status_code)

    async def gen():
        async with httpx.AsyncClient(timeout=None) as c:
            async with c.stream("POST", f"{LLAMA}/v1/chat/completions", json=body) as r:
                if r.status_code != 200:
                    err = (await r.aread()).decode(errors="replace")
                    yield f"data: {{\"error\": {__import__('json').dumps(err[:500])}}}\n\n".encode()
                    return
                async for chunk in r.aiter_raw():
                    yield chunk
    return StreamingResponse(gen(), media_type="text/event-stream")
