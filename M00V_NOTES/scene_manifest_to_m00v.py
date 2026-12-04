#!/usr/bin/env python3
"""
M00V-MYND <-> 3D Scene Graph Adapter (scene_manifest_to_m00v.py)
Translates verified 3D Cards from `scene_manifest.json` into fractal
decomposition nodes and edges in `M00V-MYND_data.jsonl`, and maps
low-confidence/low-IoU Cards into active refinement sub-tasks.
"""
import os
import json
import time
import argparse
from typing import Dict, Any, List


def make_m00v_record(
    record_type: str,
    node_id: str,
    label: str,
    parent_id: str | None = None,
    layer: str = "L3_SPATIAL_MEMORY",
    status: str = "VERIFIED",
    fitness: float = 1.0,
    payload: Dict[str, Any] | None = None,
) -> Dict[str, Any]:
    """Builds a standardized JSONL event record compatible with M00V-MYND_loop.py & 3d-force-graph."""
    return {
        "ts": round(time.time(), 3),
        "event": record_type,
        "id": node_id,
        "parent_id": parent_id,
        "label": label,
        "layer": layer,
        "status": status,
        "fitness": round(float(fitness), 4),
        "payload": payload or {},
    }


def compile_manifest_to_m00v_jsonl(
    manifest_path: str,
    jsonl_out_path: str,
    iou_threshold: float = 0.80,
    conf_threshold: float = 0.85,
) -> Dict[str, int]:
    """Reads scene_manifest.json and appends hierarchical Card nodes + refinement tasks to M00V-MYND_data.jsonl."""
    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    records: List[Dict[str, Any]] = []
    root_id = "scene_root_001"
    records.append(
        make_m00v_record(
            record_type="NODE_UPSERT",
            node_id=root_id,
            label=f"3D Scene Graph ({manifest.get('coordinate_system', 'Y_UP_METERS')})",
            parent_id=None,
            layer="L3_AUTONOMOUS_LOOP",
            status="ACTIVE",
            fitness=1.0,
            payload={"schema_version": manifest.get("schema_version", "1.0")},
        )
    )

    stats = {"verified_cards": 0, "refinement_tasks": 0}

    # 1. Process Room & Furniture Nodes
    for node in manifest.get("nodes", []):
        card_id = node["id"]
        tier = node.get("tier", "furniture")
        meta = node.get("card_metadata", {})
        conf = float(meta.get("confidence", 0.5))
        iou = float(meta.get("iou_verified", 0.0))
        needs_rescan = (conf < conf_threshold) or (iou > 0 and iou < iou_threshold)

        records.append(
            make_m00v_record(
                record_type="NODE_UPSERT",
                node_id=card_id,
                label=meta.get("label", card_id),
                parent_id=root_id,
                layer=f"L3_CARD_{tier.upper()}",
                status="NEEDS_REFINEMENT" if needs_rescan else "VERIFIED",
                fitness=iou if iou > 0 else conf,
                payload={
                    "tier": tier,
                    "position": node.get("transform", {}).get("position"),
                    "dimensions_m": node.get("dimensions_m"),
                    "confidence": conf,
                    "iou_verified": iou,
                    "provenance_notes": meta.get("provenance_notes", ""),
                },
            )
        )

        if needs_rescan:
            stats["refinement_tasks"] += 1
            records.append(
                make_m00v_record(
                    record_type="TASK_SPAWN",
                    node_id=f"task_refine_{card_id}",
                    label=f"Re-scan / Refine: {meta.get('label', card_id)}",
                    parent_id=card_id,
                    layer="L2_EVOLUTION_TASK",
                    status="QUEUED",
                    fitness=conf,
                    payload={
                        "action": "REQUEST_CLOSEUP_PASS",
                        "target_card_id": card_id,
                        "reason": f"conf={conf:.2f} (<{conf_threshold}) or iou={iou:.2f} (<{iou_threshold})",
                    },
                )
            )
        else:
            stats["verified_cards"] += 1

    # 2. Process GPU-Instanced Prop Groups & Child Cards
    for group in manifest.get("instanced_groups", []):
        group_id = group["group_id"]
        records.append(
            make_m00v_record(
                record_type="NODE_UPSERT",
                node_id=group_id,
                label=f"Instanced Cluster: {group_id}",
                parent_id=root_id,
                layer="L3_CARD_CLUSTER",
                status="VERIFIED",
                fitness=0.95,
                payload={"instance_count": len(group.get("instances", []))},
            )
        )

        for inst in group.get("instances", []):
            card_id = inst["card_id"]
            meta = inst.get("card_metadata", {})
            conf = float(meta.get("confidence", 0.5))
            iou = float(meta.get("iou_verified", 0.0))
            needs_rescan = (conf < conf_threshold) or (iou > 0 and iou < iou_threshold)

            records.append(
                make_m00v_record(
                    record_type="NODE_UPSERT",
                    node_id=card_id,
                    label=meta.get("label", card_id),
                    parent_id=group_id,
                    layer="L3_CARD_PROP",
                    status="NEEDS_REFINEMENT" if needs_rescan else "VERIFIED",
                    fitness=iou if iou > 0 else conf,
                    payload={
                        "position": inst.get("position"),
                        "scale": inst.get("scale"),
                        "confidence": conf,
                        "iou_verified": iou,
                        "provenance_notes": meta.get("provenance_notes", ""),
                    },
                )
            )
            if needs_rescan:
                stats["refinement_tasks"] += 1
            else:
                stats["verified_cards"] += 1

    os.makedirs(os.path.dirname(os.path.abspath(jsonl_out_path)), exist_ok=True)
    with open(jsonl_out_path, "a", encoding="utf-8") as out_f:
        for rec in records:
            out_f.write(json.dumps(rec) + "\n")

    print(
        f"[M00V-MYND Bridge] Appended {len(records)} events to {jsonl_out_path} "
        f"({stats['verified_cards']} verified Cards, {stats['refinement_tasks']} refinement tasks)."
    )
    return stats


def main():
    parser = argparse.ArgumentParser(description="Compile scene_manifest.json into M00V-MYND JSONL stream")
    parser.add_argument("--manifest", type=str, default="scene_manifest.json", help="Input 3D scene manifest")
    parser.add_argument("--jsonl", type=str, default="M00V-MYND/M00V-MYND_data.jsonl", help="Target M00V-MYND JSONL file")
    parser.add_argument("--iou-thresh", type=float, default=0.80, help="Minimum Render-and-Compare IoU before spawning refinement task")
    parser.add_argument("--conf-thresh", type=float, default=0.85, help="Minimum Card confidence before spawning refinement task")
    args = parser.parse_args()

    compile_manifest_to_m00v_jsonl(
        manifest_path=args.manifest,
        jsonl_out_path=args.jsonl,
        iou_threshold=args.iou_thresh,
        conf_threshold=args.conf_thresh,
    )


if __name__ == "__main__":
    main()
