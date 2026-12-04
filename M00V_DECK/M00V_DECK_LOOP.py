#!/usr/bin/env python3
"""M00V loop: a source goes in, a spatial knowledge graph comes out.

Forked from AEYR (aeyr.py) — same primitives (NTRY / ACX / LYST), same MYND,
same append-only file, same loop. Domain-specific to spatial reconstruction.

The loop itself is also a card: every tool, every process step, every verification
method is an entry in the MYND. The process that evaluates sources is a source.

See AEYR README.md for the original.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.request
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

TYPES = ("NTRY", "ACX", "LYST")
HERE = Path(__file__).resolve().parent
SYLFS = HERE / "systems"

# ── evidence weights (from BIOSYS convergence policy, adapted for spatial) ───
# Higher weight = more trustworthy. No score until two methods have spoken.
EVIDENCE_WEIGHTS = {
    "assessment":             0.1,   # AI reasoning (capped at one per claim)
    "vision_model":           0.3,   # object detection / classification from photo
    "neural_reconstruction":  0.5,   # VGGT / Fast3R / DUSt3R point cloud
    "photogrammetry":         0.7,   # COLMAP / Meshroom traditional SfM
    "lidar_scan":             0.8,   # phone LiDAR (Polycam / Scaniverse)
    "spatial_check":          0.9,   # computed clearance / collision / sight-line
    "source":                 1.0,   # the original photo/video (it exists, it shows this)
    "manual_measurement":     2.0,   # tape measure (experiment-grade)
}


def score(evidence: list[dict]) -> int | None:
    """Confidence 0-100 from weighted agreement. None until two non-assessment entries."""
    scoreable = [e for e in evidence if e.get("kind") in EVIDENCE_WEIGHTS
                 and e.get("agrees") is not None]
    if sum(1 for e in scoreable if e["kind"] != "assessment") < 2:
        return None
    # cap assessment: only the newest one counts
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


# ── the MYND: one file, appended to, never edited ────────────────────────────

def tick() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def put(mynd: Path, rec: dict) -> dict:
    if rec.get("t") not in TYPES or not rec.get("id"):
        raise ValueError(f"a record needs t ({'|'.join(TYPES)}) and id: {rec!r}")
    rec = {**rec, "tick": tick()}
    with open(mynd, "a", encoding="utf-8") as f:
        f.write(json.dumps(rec, ensure_ascii=False) + "\n")
    return rec


def load(mynd: Path) -> dict[str, dict]:
    """The MYND as it stands: the newest line for an id wins, a gone line retires it."""
    recs: dict[str, dict] = {}
    if not Path(mynd).exists():
        return recs
    with open(mynd, encoding="utf-8") as f:
        for n, line in enumerate(f, 1):
            if not line.strip():
                continue
            try:
                rec = json.loads(line)
                rid = rec["id"]
            except (json.JSONDecodeError, KeyError, TypeError) as e:
                raise ValueError(f"{mynd}:{n}: not a record ({type(e).__name__}: {e})") from e
            if rec.get("gone"):
                recs.pop(rid, None)
            else:
                recs[rid] = rec
    return recs


# ── names ────────────────────────────────────────────────────────────────────

def slug(s: str) -> str:
    out = re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFKC", s).lower()).strip("-")
    if not out:
        raise ValueError(f"nothing to name this by: {s!r}")
    return out


def key(name: str) -> str:
    words = unicodedata.normalize("NFKC", name).split()
    return " ".join(w.lower() if w[:1].isupper() and w[1:].islower() else w for w in words)


def hint(sylf: str) -> str:
    f = SYLFS / f"{sylf}.md"
    if not f.exists():
        raise FileNotFoundError(f"no system {sylf!r}: {f} is missing")
    return f.read_text(encoding="utf-8")


def only_sylf() -> str:
    names = sorted(f.stem for f in SYLFS.glob("*.md"))
    if len(names) != 1:
        raise ValueError(f"name the system with --system, one of: {', '.join(names) or '(none)'}")
    return names[0]


# ── the model ────────────────────────────────────────────────────────────────

PROMPT = """You transcribe a source into the observations it contains, as JSON.

An OBSERVATION is one thing seen: a surface identified, an object detected, a dimension
measured, a spatial relationship noted. Transcribe every observation the source provides,
in the order it provides them. Leave out anything that is not about the physical space or
the things in it.

Later observations often refer to earlier ones. When an observation is about something an
earlier observation identified, put that observation's number in "uses".

Rules:
- Use only what the source states or shows. Never add an object, dimension, or relationship
  it does not contain.
- "act": a short phrase for what is observed or measured.
- "takes": external inputs this observation requires that did NOT come from an earlier
  observation (a tool, a reference, a measurement device), each named plainly.
- "uses": the numbers of earlier observations this one builds on. [] if none.
- "gives": what the observation produces — an identified object, a measured dimension,
  a spatial relationship. Usually one; more only if the source gives more.
- "quote": for text sources, the sentence(s) describing this. For images/video, a description
  of what is seen. Copied or described exactly.
- "confidence": how certain this observation is, 0.0 to 1.0. A tape measurement is 1.0.
  An AI detection is lower. Use the source's own certainty if it provides one.
- Output only the JSON object.

{"steps": [{"n": 1, "act": "...", "takes": ["..."], "uses": [], "gives": ["..."], "quote": "...", "confidence": 1.0}]}
"""

NO_THINK = "/no_think "


def _http(path: str, body: dict | None = None) -> dict:
    url = os.environ.get("M00V_LLM_URL", os.environ.get("AEYR_LLM_URL", "http://127.0.0.1:8888/v1")) + path
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body else None,
                                 headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=int(os.environ.get("M00V_LLM_TIMEOUT", 1800))) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{url} answered {e.code}: {e.read()[:500].decode('utf-8', 'replace')}") from e


def call_model(system: str, text: str, max_tokens: int = 8000) -> tuple[str, dict]:
    model = os.environ.get("M00V_LLM_MODEL", os.environ.get("AEYR_LLM_MODEL"))
    if not model:
        models = _http("/models")["data"]
        model = next((m["id"] for m in models if m.get("loaded")), models[0]["id"])
    t0 = time.time()
    choice = _http("/chat/completions", {
        "model": model, "temperature": 0.1, "max_tokens": max_tokens,
        "response_format": {"type": "json_object"},
        "messages": [{"role": "system", "content": NO_THINK + system}, {"role": "user", "content": text}],
    })["choices"][0]
    if choice.get("finish_reason") == "length":
        if max_tokens >= 32000:
            raise RuntimeError(f"{model} ran out of room at {max_tokens} tokens; the answer is cut off")
        return call_model(system, text, max_tokens * 4)
    return choice["message"]["content"], {"model": model, "seconds": round(time.time() - t0, 1)}


def parse_json(content: str) -> dict:
    content = re.sub(r"<think>.*?</think>", "", content or "", flags=re.S)
    i, j = content.find("{"), content.rfind("}")
    if i < 0 or j <= i:
        raise ValueError(f"no JSON object in the model's answer: {content[:200]!r}")
    try:
        return json.loads(content[i:j + 1])
    except json.JSONDecodeError as e:
        raise ValueError(f"the model's answer is not JSON ({e}): {content[:200]!r}") from e


def _listed(v) -> list:
    return v if isinstance(v, list) else [] if v is None else [v]


def _names(v) -> list[str]:
    flat = (" ".join(str(x).split()) for x in _listed(v) if isinstance(x, (str, int, float)))
    return [s for s in flat if any(c.isalnum() for c in s)]


def _steps(raw) -> list[dict]:
    if not isinstance(raw, list) or not all(isinstance(s, dict) for s in raw):
        raise ValueError(f"the model's answer has no list of steps: {str(raw)[:200]!r}")
    where = {str(s.get("n", i)): i for i, s in enumerate(raw, 1)}
    steps = []
    for i, s in enumerate(raw, 1):
        uses = _listed(s.get("uses"))
        followed = {where[str(u)] for u in uses if where.get(str(u), i) < i}
        step = {"n": i, "act": " ".join(str(s.get("act") or "").split()), "takes": _names(s.get("takes")),
                "uses": sorted(followed), "gives": _names(s.get("gives")), "quote": str(s.get("quote") or "").strip(),
                "confidence": min(1.0, max(0.0, float(s.get("confidence", 0.5))))}
        lost = [u for u in uses if where.get(str(u), i) >= i]
        if lost:
            step["unfollowed"] = lost
        steps.append(step)
    return steps


# ── the loop ─────────────────────────────────────────────────────────────────

def _source(recs: dict[str, dict], source_id: str) -> dict:
    src = recs.get(source_id)
    if not src or src.get("kind") != "source":
        raise ValueError(f"no source {source_id} in the MYND")
    return src


def add(mynd: Path, file: Path, sylf: str) -> dict:
    """1. Take a source."""
    hint(sylf)
    f = Path(file).resolve()
    rec = {"t": "NTRY", "id": "source:" + slug(f.stem), "kind": "source", "name": f.stem, "sylf": sylf,
           "path": str(f), "sha": hashlib.sha256(f.read_bytes()).hexdigest()}
    was = load(mynd).get(rec["id"])
    if was and all(was.get(k) == rec[k] for k in ("sha", "path", "sylf")):
        return was
    return put(mynd, rec)


def read(mynd: Path, source_id: str, call=call_model, max_chars: int | None = None) -> dict:
    """2. Convert it to a card: transcribe the source's observations."""
    src = _source(load(mynd), source_id)
    limit = max_chars or int(os.environ.get("M00V_MAX_CHARS", 200_000))
    text = Path(src["path"]).read_text(encoding="utf-8", errors="replace")
    content, meta = call(PROMPT + "\n" + hint(src["sylf"]), text[:limit])
    card = {"steps": _steps(parse_json(content).get("steps")), "truncated": len(text) > limit, **meta}
    return put(mynd, {**src, "card": card})


def _flat(s: str) -> str:
    return " ".join(unicodedata.normalize("NFKC", s).split()).casefold()


def _bare(rec: dict) -> dict:
    return {k: v for k, v in rec.items() if k != "tick"}


def _write(mynd: Path, recs: dict[str, dict], new: dict[str, dict]) -> int:
    changed = [r for i, r in new.items() if i not in recs or _bare(recs[i]) != _bare(r)]
    for r in changed:
        put(mynd, r)
    return len(changed)


def _retire(mynd: Path, rec: dict) -> None:
    put(mynd, {"t": rec["t"], "id": rec["id"], "gone": True})


def split(mynd: Path, source_id: str) -> dict[str, dict]:
    """3. Deconstruct the card into a set: one ACX per step and an NTRY for all it touches."""
    recs = load(mynd)
    src = _source(recs, source_id)
    if "card" not in src:
        raise ValueError(f"{source_id} has no card yet: read it first")
    skey, base = source_id.split(":", 1)[1], {"sylf": src["sylf"]}
    text = _flat(Path(src["path"]).read_text(encoding="utf-8", errors="replace"))
    new: dict[str, dict] = {}
    named: dict[str, str] = {}
    gave: dict[int, list[str]] = {}
    for s in src["card"]["steps"]:
        frm = []
        for name in s["takes"]:
            nid = named.get(key(name))
            if not nid:
                nid = "thing:" + key(name)
                new.setdefault(nid, recs.get(nid) or {"t": "NTRY", "id": nid, "kind": "thing", "name": name, **base})
            frm.append(nid)
        for u in s["uses"]:
            if not set(gave[u]) & set(frm):
                frm.append(gave[u][0])
        to = []
        for name in s["gives"] or [f"result of step {s['n']}"]:
            nid = f"state:{skey}:{s['n']}:{key(name)}"
            new[nid] = {"t": "NTRY", "id": nid, "kind": "state", "name": name, "src": source_id, **base}
            if not s["gives"]:
                new[nid]["unnamed"] = True
            to.append(nid)
        to = list(dict.fromkeys(to))
        named.update({key(new[i]["name"]): i for i in to})
        gave[s["n"]] = to
        aid = f"acx:{skey}:{s['n']}"
        said = {"kind": "source", "id": source_id, "agrees": True, "quote": s["quote"],
                "quote_found": bool(s["quote"]) and _flat(s["quote"]) in text,
                "confidence": s.get("confidence", 0.5)}
        kept = [e for e in recs.get(aid, {}).get("evidence", []) if (e.get("kind"), e.get("id")) != ("source", source_id)]
        new[aid] = {"t": "ACX", "id": aid, "n": s["n"], "act": s["act"], "from": list(dict.fromkeys(frm)),
                    "to": to, "src": source_id, **base, "evidence": [said] + kept}

    mine = [r for r in recs.values() if r.get("src") == source_id]
    old = [r for r in mine if r["t"] != "LYST" and r["id"] not in new]
    if _write(mynd, recs, new) + len(old):
        old += [r for r in mine if r["t"] == "LYST"]
    for r in old:
        _retire(mynd, r)
    after = {i: r for i, r in {**recs, **new}.items() if r not in old}
    refs = lambda rs: {i for r in rs if r["t"] == "ACX" for i in r["from"] + r["to"]}
    for i in refs(mine) - refs(after.values()):
        if after.get(i, {}).get("kind") == "thing":
            _retire(mynd, after[i])
    return new


def flow(mynd: Path) -> list[dict]:
    """4. Make flows: ACX that hand results to one another, in causal order, are one LYST."""
    recs = load(mynd)
    by_src: dict[str, list[dict]] = {}
    for r in recs.values():
        if r["t"] == "ACX" and r.get("src"):
            by_src.setdefault(r["src"], []).append(r)
    new: dict[str, dict] = {}
    for src, acxs in by_src.items():
        acxs.sort(key=lambda a: a["n"])
        maker = {i: a["id"] for a in acxs for i in a["to"]}
        needs = {a["id"]: {maker[i] for i in a["from"] if i in maker} - {a["id"]} for a in acxs}
        chain = {a["id"]: a["id"] for a in acxs}

        def top(x: str) -> str:
            while chain[x] != x:
                x = chain[x]
            return x

        for a, before in needs.items():
            for b in before:
                chain[top(a)] = top(b)
        groups: dict[str, list[dict]] = {}
        for a in acxs:
            groups.setdefault(top(a["id"]), []).append(a)
        for members in groups.values():
            if len(members) < 2:
                continue
            order: list[dict] = []
            while len(order) < len(members):
                done = {a["id"] for a in order}
                ready = [a for a in members if a["id"] not in done and needs[a["id"]] <= done]
                if not ready:
                    raise ValueError(f"{src}: steps wait on each other: {sorted(set(a['id'] for a in members) - done)}")
                order.append(ready[0])
            lid = f"lyst:{src.split(':', 1)[1]}:{order[0]['n']}"
            end = recs.get(order[-1]["to"][0], {})
            new[lid] = {"t": "LYST", "id": lid, "name": end.get("name") or order[-1]["act"],
                        "acx": [a["id"] for a in order], "src": src, "sylf": order[-1]["sylf"]}
    _write(mynd, recs, new)
    for r in recs.values():
        if r["t"] == "LYST" and r.get("src") and r["id"] not in new:
            _retire(mynd, r)
    return list(new.values())


def run(mynd: Path, file: Path, sylf: str, call=call_model, again: bool = False) -> dict:
    """Loop steps 1 to 4 on one source."""
    src = add(mynd, file, sylf)
    if again or "card" not in src:
        src = read(mynd, src["id"], call=call)
    split(mynd, src["id"])
    lysts = flow(mynd)
    acxs = [r for r in load(mynd).values() if r["t"] == "ACX" and r.get("src") == src["id"]]
    steps = src["card"]["steps"]
    scores = [score(a["evidence"]) for a in acxs]
    scored = [s for s in scores if s is not None]
    return {"source": src["id"], "steps": len(steps), "actions": len(acxs),
            "lists": [l["id"] for l in lysts if l["src"] == src["id"]],
            "quotes_found": f"{sum(a['evidence'][0]['quote_found'] for a in acxs)} of {len(acxs)}",
            "unfollowed": sum(len(s.get("unfollowed", [])) for s in steps),
            "truncated": src["card"]["truncated"],
            "scores": f"{len(scored)} of {len(acxs)} scored, avg {round(sum(scored)/len(scored)) if scored else '-'}"}


# ── step 5: find tools to simulate the flows ──────────────────────────────

def tools_for(mynd: Path) -> dict:
    """5. For each card/edge that lacks evidence, find catalog tools that could provide it.

    Reads the catalog (tool and representation NTRYs + their ACXs) and matches
    against cards that need more evidence. Returns {card_id: [tool_ids]}.
    """
    recs = load(mynd)

    # catalog: tools with their takes/gives
    catalog_tools = {i: r for i, r in recs.items() if r.get("kind") == "tool"}
    # catalog: what each tool gives (from ACXs)
    tool_gives: dict[str, list[str]] = {}
    tool_takes: dict[str, list[str]] = {}
    for r in recs.values():
        if r["t"] != "ACX":
            continue
        aid = r["id"]
        if ":gives:" in aid:
            tool_id = aid.split(":gives:")[0].replace("acx:", "")
            rep_id = aid.split(":gives:")[1]
            tool_gives.setdefault(tool_id, []).append(rep_id)
        elif ":takes:" in aid:
            tool_id = aid.split(":takes:")[0].replace("acx:", "")
            rep_id = aid.split(":takes:")[1]
            tool_takes.setdefault(tool_id, []).append(rep_id)

    # find cards (non-catalog NTRYs) and ACXs with evidence
    data_acxs = [r for r in recs.values()
                 if r["t"] == "ACX" and r.get("src") and ":gives:" not in r["id"] and ":takes:" not in r["id"]]

    # which cards need more evidence?
    needs = {}
    for acx in data_acxs:
        s = score(acx.get("evidence", []))
        ev_kinds = {e["kind"] for e in acx.get("evidence", []) if e.get("kind") in EVIDENCE_WEIGHTS}
        # needs evidence if: score is None (< 2 non-assessment), or score < 70
        if s is None or s < 70:
            for card_id in acx.get("to", []):
                needs[card_id] = {"acx": acx["id"], "score": s, "has_kinds": ev_kinds}

    # for each needy card, find tools that could produce relevant evidence
    suggestions: dict[str, list[dict]] = {}
    for card_id, info in needs.items():
        card = recs.get(card_id, {})
        # what representations does this card's data currently come from?
        available_reps = set()
        # infer from evidence kinds what representations exist
        if "neural_reconstruction" in info["has_kinds"]:
            available_reps.add("rep:pointcloud")
        if "vision_model" in info["has_kinds"]:
            available_reps.update(["rep:photos", "rep:2d-boxes"])
        if "photogrammetry" in info["has_kinds"]:
            available_reps.add("rep:pointcloud")
        if not available_reps:
            available_reps.add("rep:photos")  # always have photos

        # find tools that take what we have and give something new
        for tool_id, t in catalog_tools.items():
            t_takes = set(tool_takes.get(tool_id, []))
            t_gives = set(tool_gives.get(tool_id, []))
            # tool is relevant if: it takes something we have, and its evidence kind
            # is not already on this card
            if t_takes & available_reps and t.get("evidence_kind") not in info["has_kinds"]:
                suggestions.setdefault(card_id, []).append({
                    "tool": tool_id, "name": t["name"],
                    "would_add": t.get("evidence_kind"),
                    "takes": list(t_takes & available_reps),
                })

    return {"needs_evidence": len(needs), "suggestions": suggestions}


# ── step 6: score each edge ────────────────────────────────────────────────
# (score() already exists above — step 6 is applying it across the graph)

def score_all(mynd: Path) -> dict:
    """6. Score every ACX in the MYND by evidence convergence."""
    recs = load(mynd)
    out = {}
    for r in recs.values():
        if r["t"] == "ACX" and r.get("evidence"):
            s = score(r["evidence"])
            out[r["id"]] = {"act": r.get("act"), "score": s,
                            "evidence_count": len(r["evidence"]),
                            "kinds": list({e["kind"] for e in r["evidence"] if e.get("kind")})}
    scored = [v["score"] for v in out.values() if v["score"] is not None]
    return {"edges": len(out), "scored": len(scored),
            "avg": round(sum(scored) / len(scored)) if scored else None,
            "details": out}


# ── step 7: ask "what if" and record it as a connection ────────────────────

def what_if(mynd: Path) -> list[dict]:
    """7. Look at the current graph, find gaps, and generate questions.

    Each question becomes an ACX with kind='what_if' — a hypothesis to be tested.
    The question points from what we know to what we'd learn if we ran a tool or
    acquired a new source.

    Returns the questions generated.
    """
    recs = load(mynd)
    suggestions = tools_for(mynd)["suggestions"]
    questions: list[dict] = []

    for card_id, tools in suggestions.items():
        card = recs.get(card_id, {})
        card_name = card.get("name") or card_id

        for t in tools[:3]:  # cap at 3 suggestions per card
            qid = f"acx:whatif:{card_id.replace(':', '-')}:{t['tool'].replace(':', '-')}"
            if qid in recs:
                continue  # already asked

            q = {
                "t": "ACX", "id": qid,
                "act": f"what if we run {t['name']} on {card_name}?",
                "from": [card_id], "to": [t["tool"]],
                "sylf": recs.get(card_id, {}).get("sylf", "M00V"),
                "evidence": [{
                    "kind": "assessment", "agrees": True,
                    "quote": f"would add {t['would_add']} evidence (currently missing)",
                }],
                "what_if": True,
            }
            put(mynd, q)
            questions.append(q)

    # also ask about cards with no geometry
    for r in recs.values():
        if r["t"] == "NTRY" and r.get("kind") in ("thing", "state") and not r.get("geometry"):
            # does it look like a physical object?
            name = (r.get("name") or "").lower()
            if any(w in name for w in ("wall", "floor", "door", "window", "fridge", "oven",
                                       "table", "chair", "shelf", "cabinet", "counter", "sink")):
                qid = f"acx:whatif:needs-geometry:{r['id'].replace(':', '-')}"
                if qid in recs:
                    continue
                q = {
                    "t": "ACX", "id": qid,
                    "act": f"what if we measured {r['name']}?",
                    "from": [r["id"]], "to": ["tool:convergence"],
                    "sylf": r.get("sylf", "M00V"),
                    "evidence": [{
                        "kind": "assessment", "agrees": True,
                        "quote": f"{r['name']} has no geometry yet — needs reconstruction or measurement",
                    }],
                    "what_if": True,
                }
                put(mynd, q)
                questions.append(q)

    return questions


# ── step 8: search for more sources ────────────────────────────────────────

def next_actions(mynd: Path) -> list[dict]:
    """8. Based on what-if questions and tool suggestions, produce a prioritized
    list of concrete actions to take next.

    Actions are ranked by: how much evidence they'd add × how many cards they'd help.
    Each action is one of:
      - run_tool: execute a catalog tool on existing data
      - capture: request new photos/video from a specific angle or of a specific thing
      - measure: ask the user to tape-measure a specific dimension
      - identify: search for product specs for a detected object
    """
    recs = load(mynd)
    suggestions = tools_for(mynd)["suggestions"]

    actions: list[dict] = []

    # 1. tools we could run on existing data
    tool_counts: dict[str, int] = {}  # tool_id → number of cards it would help
    for card_id, tools in suggestions.items():
        for t in tools:
            tool_counts[t["tool"]] = tool_counts.get(t["tool"], 0) + 1

    for tool_id, count in sorted(tool_counts.items(), key=lambda x: -x[1]):
        t = recs.get(tool_id, {})
        actions.append({
            "action": "run_tool",
            "tool": tool_id,
            "name": t.get("name", tool_id),
            "helps_cards": count,
            "would_add": t.get("evidence_kind"),
            "priority": count * EVIDENCE_WEIGHTS.get(t.get("evidence_kind", "assessment"), 0.1),
        })

    # 2. cards with low scores that could benefit from re-capture
    for r in recs.values():
        if r["t"] == "ACX" and r.get("evidence"):
            s = score(r["evidence"])
            if s is not None and s < 50:
                for card_id in r.get("to", []):
                    card = recs.get(card_id, {})
                    if card.get("kind") in ("thing", "state"):
                        actions.append({
                            "action": "capture",
                            "target": card_id,
                            "name": card.get("name", card_id),
                            "current_score": s,
                            "suggestion": f"photograph {card.get('name', 'this')} from a different angle",
                            "priority": (100 - s) * 0.01 * EVIDENCE_WEIGHTS["source"],
                        })

    # 3. unidentified objects → product search
    for r in recs.values():
        if r["t"] == "NTRY" and r.get("kind") in ("thing",) and not r.get("product_id"):
            name = (r.get("name") or "").lower()
            if any(w in name for w in ("fridge", "refrigerator", "oven", "stove", "microwave",
                                       "dishwasher", "washer", "dryer")):
                actions.append({
                    "action": "identify",
                    "target": r["id"],
                    "name": r.get("name", r["id"]),
                    "suggestion": f"identify make/model of {r.get('name')} for manufacturer specs",
                    "priority": EVIDENCE_WEIGHTS.get("manual_measurement", 2.0) * 0.5,
                })

    # 4. highest-uncertainty dimensions → tape measure
    for r in recs.values():
        if r["t"] == "ACX" and r.get("evidence"):
            s = score(r["evidence"])
            if s is not None and 30 < s < 70:
                for card_id in r.get("to", []):
                    card = recs.get(card_id, {})
                    if card.get("geometry"):
                        actions.append({
                            "action": "measure",
                            "target": card_id,
                            "name": card.get("name", card_id),
                            "current_score": s,
                            "suggestion": f"tape-measure {card.get('name')} — one measurement would resolve the disagreement",
                            "priority": EVIDENCE_WEIGHTS["manual_measurement"],
                        })

    actions.sort(key=lambda a: -a["priority"])
    return actions


# ── step 9: the full loop ──────────────────────────────────────────────────

def loop_once(mynd: Path, file: Path | None = None, sylf: str = "M00V",
              call=call_model, threshold: int = 70) -> dict:
    """One full iteration of the BIOSYS loop adapted for spatial data.

    1-4: Take source, read, split, flow (if file given)
    5: Find tools for open edges
    6: Score everything
    7: Ask what-if
    8: Prioritize next actions
    9: Return — caller decides whether to repeat
    """
    result: dict = {"iteration": tick()}

    # steps 1-4: process a source if provided
    if file:
        result["run"] = run(mynd, file, sylf, call=call)

    # step 5: find tools
    result["tools_for"] = tools_for(mynd)

    # step 6: score all
    scores = score_all(mynd)
    result["scores"] = {
        "edges": scores["edges"], "scored": scores["scored"], "avg": scores["avg"],
    }

    # step 7: what-if
    questions = what_if(mynd)
    result["what_if"] = len(questions)

    # step 8: next actions
    actions = next_actions(mynd)
    result["next_actions"] = actions[:10]  # top 10

    # should we keep going?
    if scores["avg"] is not None and scores["avg"] >= threshold:
        result["status"] = "converged"
    elif not actions:
        result["status"] = "stuck"  # nothing left to try
    else:
        result["status"] = "continue"
        result["top_action"] = actions[0] if actions else None

    return result


# ── register the loop itself as cards ────────────────────────────────────────

def register_process(mynd: Path, sylf: str = "M00V") -> dict:
    """Write the loop's own steps as entries in the MYND, so the process is data."""
    base = {"sylf": sylf}
    process_cards = [
        {"t": "NTRY", "id": "process:capture", "kind": "process", "name": "capture",
         "act": "acquire photos or video of the space", **base,
         "takes": ["camera", "space"], "gives": ["photos", "video"]},
        {"t": "NTRY", "id": "process:reconstruct", "kind": "process", "name": "reconstruct",
         "act": "build 3D representation from captures", **base,
         "takes": ["photos or video"], "gives": ["point cloud", "mesh", "depth maps"],
         "tools": ["VGGT", "Fast3R", "DUSt3R", "COLMAP", "Polycam"]},
        {"t": "NTRY", "id": "process:segment", "kind": "process", "name": "segment",
         "act": "separate architecture from objects from items", **base,
         "takes": ["point cloud", "photos"], "gives": ["architecture mask", "object masks", "item masks"],
         "tools": ["SAM2", "SAM2Point", "SceneSplat"]},
        {"t": "NTRY", "id": "process:block-out", "kind": "process", "name": "block-out",
         "act": "fit bounding boxes to segmented clusters", **base,
         "takes": ["object masks", "point cloud"], "gives": ["cards with id type name x y z rot w d h"]},
        {"t": "NTRY", "id": "process:verify", "kind": "process", "name": "verify",
         "act": "compare results across methods and score confidence", **base,
         "takes": ["cards from multiple methods"], "gives": ["scored cards"]},
    ]
    # the flow connecting them
    process_flow = [
        {"t": "ACX", "id": "acx:process:capture-to-reconstruct", "n": 1,
         "act": "feed captures to reconstruction", **base,
         "from": ["process:capture"], "to": ["process:reconstruct"],
         "evidence": [{"kind": "assessment", "agrees": True, "quote": "photos are ground truth"}]},
        {"t": "ACX", "id": "acx:process:reconstruct-to-segment", "n": 2,
         "act": "feed reconstruction to segmentation", **base,
         "from": ["process:reconstruct"], "to": ["process:segment"],
         "evidence": [{"kind": "assessment", "agrees": True, "quote": "3D structure enables spatial segmentation"}]},
        {"t": "ACX", "id": "acx:process:segment-to-block", "n": 3,
         "act": "fit blocks to segments", **base,
         "from": ["process:segment"], "to": ["process:block-out"],
         "evidence": [{"kind": "assessment", "agrees": True, "quote": "segments become cards with dimensions"}]},
        {"t": "ACX", "id": "acx:process:block-to-verify", "n": 4,
         "act": "verify blocks across methods", **base,
         "from": ["process:block-out"], "to": ["process:verify"],
         "evidence": [{"kind": "assessment", "agrees": True, "quote": "convergence is confidence"}]},
    ]
    recs = load(mynd)
    written = 0
    for rec in process_cards + process_flow:
        if rec["id"] not in recs or _bare(recs[rec["id"]]) != _bare(rec):
            put(mynd, rec)
            written += 1
    # the list
    lid = "lyst:process:pipeline"
    lyst = {"t": "LYST", "id": lid, "name": "M00V spatial reconstruction pipeline",
            "acx": [a["id"] for a in process_flow], "sylf": sylf}
    if lid not in recs or _bare(recs[lid]) != _bare(lyst):
        put(mynd, lyst)
        written += 1
    return {"registered": written, "total": len(process_cards) + len(process_flow) + 1}


# ── the view ─────────────────────────────────────────────────────────────────

def graph(recs: dict[str, dict], level: str | None = None) -> dict:
    """Graph at one level of depth. level=None is the root; level="some:id" shows children of that node.
    A record belongs to a level if its 'parent' field matches. No parent = root level."""
    at_level = {i: r for i, r in recs.items() if r["t"] in ("NTRY", "ACX") and r.get("parent") == level}
    # the level's own card sits at the centre and holds everything at this level; the top level's is "root"
    if level is None:
        center, up, up_name = {"t": "NTRY", "id": "root", "kind": "root", "name": "root"}, None, None
    else:
        center = dict(recs.get(level) or {"t": "NTRY", "id": level, "kind": "missing", "name": level})
        up = center.get("parent")
        above = recs.get(up) or {}
        up_name = "root" if up is None else (above.get("name") or above.get("act") or up)
    center["center"] = True
    # also include any node referenced by an ACX at this level but living elsewhere (as a boundary node)
    nodes = {center["id"]: center, **at_level}
    links: list[dict] = [{"source": center["id"], "target": i, "role": "holds"} for i in at_level]

    def end(i: str) -> str:
        if i not in nodes:
            nodes[i] = recs.get(i) or {"t": "NTRY", "id": i, "kind": "missing", "name": i}
        return i

    for a in [r for r in at_level.values() if r["t"] == "ACX"]:
        links += [{"source": end(i), "target": a["id"], "role": "in"} for i in a.get("from", [])]
        links += [{"source": a["id"], "target": end(i), "role": "out"} for i in a.get("to", [])]
        links += [{"source": end(e["id"]), "target": a["id"], "role": "says"}
                  for e in a.get("evidence", []) if e.get("kind") == "source"]
        s = score(a.get("evidence", []))
        if s is not None:
            a["score"] = s
    # mark which nodes have children (so the viewer knows they're expandable)
    children_of = {}
    for r in recs.values():
        p = r.get("parent")
        if p:
            children_of[p] = children_of.get(p, 0) + 1
    for n in nodes.values():
        n["has_children"] = children_of.get(n["id"], 0)
    return {"nodes": list(nodes.values()), "links": links, "level": level,
            "center": center["id"], "center_name": center.get("name") or center.get("act") or center["id"],
            "up": up, "up_name": up_name,
            "lists": [r for r in recs.values() if r["t"] == "LYST" and r.get("parent") == level]}


PAGES = {"/": ("M00V_MYND_VIEW.html", "text/html; charset=utf-8")}


def server(mynd: Path, port: int) -> ThreadingHTTPServer:
    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            from urllib.parse import urlparse, parse_qs
            parsed = urlparse(self.path)
            path = parsed.path
            qs = parse_qs(parsed.query)
            try:
                if path == "/graph":
                    level = qs.get("level", [None])[0]
                    code, ctype, body = 200, "application/json", json.dumps(graph(load(mynd), level)).encode()
                elif path == "/deck":
                    code, ctype, body = 200, "application/x-ndjson", mynd.read_bytes()
                elif path == "/deck/info":
                    cards = load(mynd)
                    code, ctype, body = 200, "application/json", json.dumps({"path": str(mynd), "cards": len(cards)}).encode()
                elif path in PAGES:
                    name, ctype = PAGES[path]
                    code, body = 200, (HERE / name).read_bytes()
                elif path.startswith("/lib/"):
                    fp = HERE / "M00V_DECK_LIB" / path[len("/lib/"):]
                    if fp.exists() and fp.resolve().is_relative_to(HERE / "M00V_DECK_LIB"):
                        ext = fp.suffix
                        ctype = {".js": "text/javascript", ".css": "text/css"}.get(ext, "application/octet-stream")
                        code, body = 200, fp.read_bytes()
                    else:
                        code, ctype, body = 404, "text/plain; charset=utf-8", b"not served"
                elif path.startswith(("/assets/", "/M00V_DESIGN-SYSTEM/", "/vendor/")):
                    root = HERE.parent
                    fp = root / path.lstrip("/")
                    if fp.exists() and fp.is_file() and fp.resolve().is_relative_to(root):
                        ext = fp.suffix
                        ctype = {".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".css": "text/css", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf"}.get(ext, "application/octet-stream")
                        code, body = 200, fp.read_bytes()
                    else:
                        code, ctype, body = 404, "text/plain; charset=utf-8", b"not served"
                elif path == "/proxy/master":
                    fp = HERE.parent / "M00V_PROXY" / "M00V_PROXY_MCP_MASTER-CONFIG.json"
                    if fp.exists():
                        code, ctype, body = 200, "application/json", fp.read_bytes()
                    else:
                        code, ctype, body = 404, "application/json", b'{"error":"master config not found"}'
                elif path == "/proxy/active":
                    fp = HERE.parent / "M00V_PROXY" / "M00V_PROXY_TOOLS-CONFIG.json"
                    if fp.exists():
                        code, ctype, body = 200, "application/json", fp.read_bytes()
                    else:
                        code, ctype, body = 200, "application/json", b'{"mcpServers":{}}'
                elif path == "/proxy/toolsets":
                    td = HERE.parent / "M00V_PROXY" / "M00V_PROXY_TOOLSET-CONFIGS"
                    sets = []
                    if td.is_dir():
                        for f in sorted(td.glob("M00V_PROXY_TOOLSET-*.json")):
                            nm = f.stem.replace("M00V_PROXY_TOOLSET-", "")
                            try:
                                cfg = json.loads(f.read_text())
                                sets.append({"name": nm, "tools": len(cfg.get("mcpServers", {})), "description": cfg.get("description", "")})
                            except: pass
                    code, ctype, body = 200, "application/json", json.dumps(sets).encode()
                elif path == "/proxy/health":
                    import urllib.request
                    try:
                        r = urllib.request.urlopen("http://127.0.0.1:5180/health", timeout=2)
                        code, ctype, body = 200, "application/json", r.read()
                    except:
                        code, ctype, body = 200, "application/json", b'{"up":false}'
                else:
                    code, ctype, body = 404, "text/plain; charset=utf-8", b"not served"
            except Exception as e:
                code, ctype, body = 500, "text/plain; charset=utf-8", f"{type(e).__name__}: {e}".encode()
            self.send_response(code)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, *args):
            pass

    return ThreadingHTTPServer(("127.0.0.1", port), Handler)


# ── as a tool (MCP-shaped) ───────────────────────────────────────────────────

TOOLS = {
    "graph": ("the whole spatial graph as it stands", {}),
    "run": ("loop steps 1 to 4 on one source file", {"file": "the source's path", "system": "the system (default: M00V)"}),
    "score": ("score all actions by evidence convergence", {}),
    "tools_for": ("find catalog tools that could add evidence to cards that need it", {}),
    "what_if": ("generate what-if questions for gaps in the graph", {}),
    "next": ("prioritized list of actions to take next", {}),
    "loop": ("one full iteration: steps 1-9", {"file": "optional source file path", "system": "the system (default: M00V)"}),
    "register": ("write the loop's own steps as cards in the MYND", {}),
}


def tool_answer(mynd: Path, method: str, params: dict):
    if method == "initialize":
        return {"protocolVersion": params.get("protocolVersion", "2024-11-05"), "capabilities": {"tools": {}},
                "serverInfo": {"name": "m00v-loop", "version": "1"}}
    if method == "tools/list":
        return {"tools": [{"name": n, "description": about,
                           "inputSchema": {"type": "object", "properties": {k: {"type": "string", "description": d} for k, d in takes.items()},
                                           "required": [k for k in takes if k == "file"]}}
                          for n, (about, takes) in TOOLS.items()]}
    if method == "tools/call":
        name, args = params.get("name"), params.get("arguments") or {}
        if name == "graph":
            out = graph(load(mynd))
        elif name == "run":
            out = run(mynd, Path(args["file"]), args.get("system") or only_sylf())
        elif name == "score":
            out = score_all(mynd)
        elif name == "tools_for":
            out = tools_for(mynd)
        elif name == "what_if":
            out = what_if(mynd)
        elif name == "next":
            out = next_actions(mynd)
        elif name == "loop":
            f = Path(args["file"]) if args.get("file") else None
            out = loop_once(mynd, file=f, sylf=args.get("system") or only_sylf())
        elif name == "register":
            out = register_process(mynd)
        else:
            raise ValueError(f"the loop has no tool named {name!r}")
        return {"content": [{"type": "text", "text": json.dumps(out, ensure_ascii=False)}]}
    raise ValueError(f"the loop does not answer {method!r}")


def tool(mynd: Path, asked=sys.stdin, told=sys.stdout) -> int:
    for line in asked:
        if not line.strip():
            continue
        msg = json.loads(line)
        if "id" not in msg:
            continue
        try:
            reply = {"result": tool_answer(mynd, msg.get("method"), msg.get("params") or {})}
        except Exception as e:
            reply = {"error": {"code": -32000, "message": f"{type(e).__name__}: {e}"}}
        told.write(json.dumps({"jsonrpc": "2.0", "id": msg["id"], **reply}, ensure_ascii=False) + "\n")
        told.flush()
    return 0


# ── command line ─────────────────────────────────────────────────────────────

def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--mynd", type=Path, default=Path(os.environ.get("M00V_MYND", HERE / "M00V_DECK_DATA.jsonl")))
    sub = ap.add_subparsers(dest="cmd", required=True)
    for name, about in (("add", "1. take a source"), ("run", "loop steps 1 to 4 on one source")):
        c = sub.add_parser(name, help=about)
        c.add_argument("file", type=Path)
        c.add_argument("--system", dest="sylf", default=None)
    c.add_argument("--again", action="store_true", help="re-ask the model even if the source has a card")
    for name, about in (("read", "2. convert it to a card"), ("split", "3. deconstruct the card into a set")):
        sub.add_parser(name, help=about).add_argument("source", help="a source id")
    sub.add_parser("flow", help="4. make flows from the set")
    sub.add_parser("tools-for", help="5. find tools for edges that need evidence")
    sub.add_parser("scores", help="6. score all edges by evidence convergence")
    sub.add_parser("what-if", help="7. generate what-if questions for gaps")
    sub.add_parser("next", help="8. prioritized next actions")
    c = sub.add_parser("loop", help="9. one full iteration (steps 1-9)")
    c.add_argument("file", type=Path, nargs="?", help="optional source file")
    c.add_argument("--system", dest="sylf", default=None)
    c.add_argument("--threshold", type=int, default=70, help="convergence threshold (0-100)")
    sub.add_parser("view", help="serve the graph").add_argument("--port", type=int, default=5181)
    sub.add_parser("tool", help="speak as a tool (MCP)")
    sub.add_parser("register", help="write the loop itself as cards in the MYND").add_argument("--system", dest="sylf", default="M00V")
    a = ap.parse_args()
    if a.cmd == "tool":
        return tool(a.mynd)
    if a.cmd == "register":
        out = register_process(a.mynd, a.sylf or "M00V")
        print(json.dumps(out, indent=1))
        return 0
    if a.cmd == "tools-for":
        print(json.dumps(tools_for(a.mynd), indent=1))
        return 0
    if a.cmd == "scores":
        print(json.dumps(score_all(a.mynd), indent=1))
        return 0
    if a.cmd == "what-if":
        qs = what_if(a.mynd)
        print(json.dumps([{"id": q["id"], "act": q["act"]} for q in qs], indent=1))
        return 0
    if a.cmd == "next":
        actions = next_actions(a.mynd)
        for act in actions[:15]:
            print(f"  [{act['priority']:5.1f}] {act['action']:10s} {act.get('name', act.get('target', '?'))}")
            if act.get("suggestion"):
                print(f"         → {act['suggestion']}")
        return 0
    if a.cmd == "loop":
        out = loop_once(a.mynd, file=a.file, sylf=a.sylf or "M00V", threshold=a.threshold)
        print(json.dumps(out, indent=1, default=str))
        return 0
    if a.cmd == "view":
        srv = server(a.mynd, a.port)
        print(json.dumps({"view": f"http://127.0.0.1:{srv.server_address[1]}", "mynd": str(a.mynd)}), flush=True)
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            pass
        return 0
    if a.cmd == "add":
        out = _bare(add(a.mynd, a.file, a.sylf or only_sylf()))
    elif a.cmd == "read":
        card = read(a.mynd, a.source)["card"]
        out = {"source": a.source, **{k: (len(v) if k == "steps" else v) for k, v in card.items()}}
    elif a.cmd == "split":
        out = {"source": a.source, "set": len(split(a.mynd, a.source))}
    elif a.cmd == "flow":
        out = {"lists": [l["id"] for l in flow(a.mynd)]}
    elif a.cmd == "run":
        out = run(a.mynd, a.file, a.sylf or only_sylf(), again=a.again)
    print(json.dumps(out, ensure_ascii=False, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main())
