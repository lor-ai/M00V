#!/usr/bin/env python3
"""
M00V-MYND <-> 3D Scene Graph Compiler (scene_manifest_to_m00v-v2.py)

Writes native M00V-MYND append-only JSONL records using exact AEYR/M00V primitives:
  - t: "NTRY" | "ACX" | "LYST"
  - id: deterministic slug
  - evidence: list of {"kind": <EVIDENCE_WEIGHTS key>, "agrees": bool, ...}
  - uses / gives / takes: causal dependency links rendered by M00V-MYND_view.html
"""
from __future__ import annotations

import argparse
import json
import re
import unicodedata
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


# Exact weights mirrored from M00V-MYND_loop.py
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
    """Exact weighted agreement scorer from M00V-MYND_loop.py."""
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


def put_record(mynd_path: Path, rec: dict[str, Any]) -> dict[str, Any]:
    if rec.get("t") not in ("NTRY", "ACX", "LYST") or not rec.get("id"):
        raise ValueError(f"Invalid M00V record: {rec!r}")
    stamped = {**rec, "tick": tick()}
    mynd_path.parent.mkdir(parents=True, exist_ok=True)
    with open(mynd_path, "a", encoding="utf-8") as f:
        f.write(json.dumps(stamped, ensure_ascii=False) + "\n")
    return stamped


def build_card_evidence(meta: dict[str, Any], source_id: str) -> list[dict[str, Any]]:
    """Maps 3D Card verification signals into M00V's multi-method EVIDENCE_WEIGHTS."""
    conf = float(meta.get("confidence", 0.5))
    iou = float(meta.get("iou_verified", 0.0))
    notes = meta.get("provenance_notes", "")

    evidence = [
        {
            "kind": "source",
            "agrees": True,
            "ref": source_id,
            "detail": "Walkthrough video keyframes ingested",
        },
        {
            "kind": "vision_model",
            "agrees": conf >= 0.70,
            "confidence": round(conf, 3),
            "detail": "Open-vocab detection + SAM 2 mask propagation",
        },
        {
            "kind": "neural_reconstruction",
            "agrees": conf >= 0.75,
            "detail": "MASt3R / VGGT metric 3D pointmap backprojection",
        },
    ]

    if iou > 0.0:
        evidence.append({
            "kind": "spatial_check",
            "agrees": iou >= 0.80,
            "iou": round(iou, 4),
            "detail": f"Render-and-Compare Mask IoU = {iou:.3f}",
        })

    if "manual" in notes.lower() or "tape" in notes.lower() or "amazon" in notes.lower():
        evidence.append({
            "kind": "manual_measurement",
            "agrees": True,
            "detail": "Verified against physical spec / catalog dimensions",
        })

    return evidence


def compile_manifest_to_mynd(
    manifest_path: Path,
    mynd_path: Path,
    video_source_name: str = "walkthrough-video-01",
    iou_threshold: float = 0.80,
) -> dict[str, int]:
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    # 1. Register the video capture source NTRY
    src_id = f"ntry-{slug(video_source_name)}"
    put_record(mynd_path, {
        "t": "NTRY",
        "id": src_id,
        "name": video_source_name,
        "kind": "source",
        "quote": f"3D scene manifest ({manifest.get('coordinate_system', 'Y_UP_METERS')})",
    })

    # 2. Register the 3D pipeline process itself as an ACX card (per M00V philosophy)
    pipe_acx_id = "acx-mast3r-sam2-spatial-compiler"
    put_record(mynd_path, {
        "t": "ACX",
        "id": pipe_acx_id,
        "act": "Reconstruct metric 3D Cards and verify via Render-and-Compare IoU",
        "takes": ["MASt3R", "SAM 2", "GroundingDINO", "WebGPU Manifest"],
        "uses": [src_id],
        "gives": ["scene_manifest.json"],
    })

    all_card_ids: list[str] = []
    refinement_acx_ids: list[str] = []

    def emit_card(card_id: str, tier: str, pos: list[float], dims: list[float], meta: dict[str, Any]):
        label = meta.get("label", card_id)
        ntry_id = f"ntry-{slug(card_id)}"
        evidence = build_card_evidence(meta, src_id)
        computed_score = m00v_score(evidence)

        put_record(mynd_path, {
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

        iou = float(meta.get("iou_verified", 0.0))
        if (computed_score is not None and computed_score < 80) or (0 < iou < iou_threshold):
            ref_id = f"acx-rescan-{slug(card_id)}"
            put_record(mynd_path, {
                "t": "ACX",
                "id": ref_id,
                "act": f"Capture close-up video pass to resolve low-agreement Card: {label}",
                "takes": ["handheld camera", "close-up pass"],
                "uses": [ntry_id],
                "gives": [f"{ntry_id}-refined"],
                "status": "pending",
            })
            refinement_acx_ids.append(ref_id)

    # 3. Emit room & furniture nodes
    for node in manifest.get("nodes", []):
        emit_card(
            card_id=node["id"],
            tier=node.get("tier", "furniture"),
            pos=node.get("transform", {}).get("position", [0.0, 0.0, 0.0]),
            dims=node.get("dimensions_m", [0.5, 0.5, 0.5]),
            meta=node.get("card_metadata", {}),
        )

    # 4. Emit GPU-instanced prop clusters & items
    for group in manifest.get("instanced_groups", []):
        group_ntry_id = f"ntry-{slug(group['group_id'])}"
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

        put_record(mynd_path, {
            "t": "LYST",
            "id": f"lyst-{slug(group['group_id'])}",
            "name": f"Instanced Cluster: {group['group_id']}",
            "items": child_ids,
            "uses": [pipe_acx_id],
        })

    # 5. Emit master LYST index for the spatial scene graph
    put_record(mynd_path, {
        "t": "LYST",
        "id": f"lyst-scene-{slug(video_source_name)}",
        "name": f"Spatial Scene Graph ({video_source_name})",
        "items": all_card_ids,
        "pending_refinements": refinement_acx_ids,
    })

    print(
        f"[M00V Compiler] Appended {len(all_card_ids)} NTRY Cards and "
        f"{len(refinement_acx_ids)} refinement ACX tasks to {mynd_path}."
    )
    return {"cards": len(all_card_ids), "refinements": len(refinement_acx_ids)}


def main():
    parser = argparse.ArgumentParser(description="Compile scene_manifest.json into native M00V-MYND JSONL")
    parser.add_argument("--manifest", type=Path, default=Path("scene_manifest.json"))
    parser.add_argument("--mynd", type=Path, default=Path("M00V-MYND/M00V-MYND_data.jsonl"))
    parser.add_argument("--source", type=str, default="victorian-unit-walkthrough-01")
    parser.add_argument("--iou-thresh", type=float, default=0.80)
    args = parser.parse_args()

    compile_manifest_to_mynd(args.manifest, args.mynd, args.source, args.iou_thresh)


if __name__ == "__main__":
    main()
