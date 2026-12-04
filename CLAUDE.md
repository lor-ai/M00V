# M00V — CLAUDE.md

## What this is

M00V (Matter 0ut 0f View) is a room layout editor that reconstructs physical
spaces from photos and video using multiple CV/ML tools, then lets users
rearrange furniture in a 3D view. It shares architecture with BIOSYS and AEYR:
typed cards, append-only JSONL store, convergence scoring.

## README.md is SATIRICAL

The `README.md` presents M00V as a fake BM/protein tracking app. This is
intentional. **Do not change it, reference it for what the app does, or
"fix" it.** It is not a bug.

## Naming conventions

All project folders and files use **UPPERCASE** with underscores.

Pattern: `PROJECT_CATEGORY_SUBCATEGORY`

| Example | Meaning |
|---------|---------|
| `M00V_DECK/` | Card/graph database (the Deck) |
| `M00V_DECK_LOOP.py` | BIOSYS loop implementation |
| `M00V_DECK_CATALOG.py` | Tool/representation catalog writer |
| `M00V_DECK_DATA.jsonl` | Append-only card store |
| `M00V_MYND_VIEW.html` | MYND directed-hypergraph viewer |
| `M00V_DECK_LAUNCH.sh` | Viewer launcher script |
| `M00V_DATA/` | Source data (scans, photos) |
| `M00V_DATA_KITCHEN/` | Kitchen-specific source data |
| `M00V_DESIGN-SYSTEM/` | CSS design system |
| `M00V_INFO/` | Notes, references, archived scripts |

**Why this matters:** If a file appears with lowercase or hyphenated naming
(e.g. `m00v-mynd_pipeline.py`), it was created by an agent that didn't read
this file. Rename it to match the convention before proceeding.

Exceptions: `index.html`, `vendor/`, `editor/`, `assets/`, `build/`,
`package.json`, and other web-standard names keep their standard casing.

## Folder structure

```
M00V/
  CLAUDE.md              ← you are here
  README.md              ← SATIRICAL, do not use as reference
  index.html             ← editor entry point (PWA)
  M00V.html              ← editor (non-PWA variant)
  M00V_DECK/             ← card graph (tools, representations, ACXs)
    M00V_DECK_LOOP.py    ← full 9-step BIOSYS loop
    M00V_DECK_CATALOG.py ← registers 73 tools + 27 representations
    M00V_DECK_DATA.jsonl  ← append-only card store
    M00V_MYND_VIEW.html ← MYND directed-hypergraph viewer (Nocturne theme)
    M00V_DECK_LAUNCH.sh  ← starts viewer server
    M00V_DECK_SYSTEMS/   ← system hints for LLM steps
  M00V_DATA/             ← source data
    M00V_DATA_KITCHEN/   ← Polycam scans, photos
  M00V_DESIGN-SYSTEM/    ← Nocturne CSS theme
  M00V_PROXY/            ← tool lifecycle manager (port 5180)
    M00V_PROXY_MCP.cjs   ← stdio MCP server
    M00V_PROXY_MCP_MASTER-CONFIG.json  ← all 73 tools
    M00V_PROXY_TOOLS-CONFIG.json       ← active tools
    M00V_PROXY_TOOLSET-CONFIGS/        ← saved presets
  M00V_INFO/             ← notes, references, archive
    M00V_INFO_BIOSYS-REFS/
    M00V_INFO_REFS/
    M00V_INFO_ARCHIVE/
  editor/                ← 3D editor JS modules
  vendor/                ← Three.js, Phosphor icons
  assets/                ← icons, sigils
```

## Architecture

**DECK vs MYND:** The **DECK** is *content* — cards, modules, slots, data.
Things whose type is Architecture/Furniture/Appliance/Item show in the
Laydown and Lockbox (spatial + informational). The **MYND** is *process* —
the directed hypergraph viewer/runner that creates tools, figures out spaces,
populates Cards, and builds deterministic pipelines. Do not confuse the two.

- Everything is a **Card** (NTRY) in a shared graph
- Tools, representations, room objects, and stages are all Cards
- **ACX** hyperedges connect them (tool takes/gives representation)
- **LYST** cards define ordered flows
- Append-only JSONL: newest line for an ID wins, `gone` field retires
- No fixed pipeline — the graph structure reveals possible paths
- Convergence across independent methods IS the confidence score
- LiDAR is supplemental only (not everyone has an iPhone with LiDAR)

## BIOSYS loop (9 steps)

1. Take source (photo, video, scan)
2. Card — LLM reads source into structured card
3. Set — decompose card into constituent parts
4. Flows — connect cards via ACX edges
5. Find tools — catalog tools that could add evidence
6. Score — convergence scoring across methods
7. What-if — hypothetical ACXs for gaps
8. Search sources — prioritize next captures/runs
9. Repeat

## Proxy (M00V_PROXY)

The proxy manages tool lifecycle — loading/unloading CV/ML tools from a master
config of all 73 registered tools into an active config, spawning their
processes, measuring load times, and organizing them into toolset presets.
Ported from BIOSYS-PROXY.

- `M00V_PROXY_MCP.cjs` — stdio MCP server (zero deps, Node.js)
- `M00V_PROXY_MCP_MASTER-CONFIG.json` — all 73 tools with command/args/category/tags/cardId
- `M00V_PROXY_TOOLS-CONFIG.json` — currently loaded tools (starts empty)
- `M00V_PROXY_TOOLSET-CONFIGS/` — saved presets

Each master config entry has a `cardId` linking back to the DECK Card (e.g.
`"cardId": "tool:vggt"`). The `ready` field marks which tools have verified
install commands vs placeholders.

Port: **5180** (BIOSYS uses 3007)

## Running

```bash
# write/update tool catalog to JSONL
python3 M00V_DECK/M00V_DECK_CATALOG.py write

# view the graph
bash M00V_DECK/M00V_DECK_LAUNCH.sh

# steps 5-9 (pure graph, no LLM needed)
python3 M00V_DECK/M00V_DECK_LOOP.py --mynd M00V_DECK/M00V_DECK_DATA.jsonl scores
python3 M00V_DECK/M00V_DECK_LOOP.py --mynd M00V_DECK/M00V_DECK_DATA.jsonl next

# steps 1-4 require a local LLM on port 8888
python3 M00V_DECK/M00V_DECK_LOOP.py add <source-file> --system M00V_DECK/M00V_DECK_SYSTEMS/M00V.md
```

## Log

| Date | What |
|------|------|
| 2026-12-04 | Registered 73 tools + 27 representations as MYND Cards; implemented BIOSYS loop steps 5-9; reorganized folder structure to BIOSYS UPPERCASE conventions; created CLAUDE.md; ported BIOSYS-PROXY → M00V_PROXY with all 73 tools in master config |
| 2026-12-04 | Rewrote MYND viewer (M00V_MYND_VIEW.html) with Nocturne design system, M00V-style topbar/sidebar/stage/status layout, sigil-003 branding, deck loading/download, breadcrumb nav; clarified DECK vs MYND distinction in CLAUDE.md; added "New blank" layout button |
