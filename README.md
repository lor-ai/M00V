<p align="center"><img src="assets/m00v-sigil-blueprint.svg" width="220" alt="M00V sigil: a sketched cow with V horns, slashed-zero eyes and an M nose"></p>

# MØØV

**Matter Øut Øf View** · organize the space around you.

Those are zeros, not the letter O: M-zero-zero-V. In plain text the name is written `M00V`.

M00V is a room blocking tool that runs in the browser. You lay out a room from measurements, drop in furniture and appliances as simple blocks, and move things around to see what fits, what gets in the way, and what happens to the light.

## What it does

- **Block out a room** in inches: walls, doors, windows, fixtures, furniture. Plan view and 3D view of the same layout.
- **Move things** by dragging; measure between any two points; group, hide and lock pieces.
- **Sketch import**: drop in a photo of a hand drawing, click the two ends of one line you measured and type its length to set the scale, then trace walls and blocks over it.
- **Trunk**: a chest outside the floor plan that holds things you have taken out of the room, and puts them back where they were.
- **Render styles**: Realistic, Blueprint (white line, hand-lettered callouts with arrows), Architectural (white model, three coloured lights), Technical (flat with black outlines).
- **Light Study**: sun position by hour and season, daylight traced through the windows, and an A/B compare of two layouts from a standing viewpoint.
- **Ray tracing**: a WebGPU path tracer where the browser supports it, with a WebGL path tracer as the fallback.
- **Model browser**: load STL, OBJ, GLB/glTF, FBX, 3MF or PLY files from a local folder and use one as the look of any block.

## Run it

It is a static site with no build step. Serve this folder with any static file server and open it in a current Chrome or Edge:

```
python3 -m http.server 8000
```

then open `http://localhost:8000/`. Opening `index.html` straight from disk will not work, because browsers block module loading from `file://`.

## Layout of this repository

| Path | What it is |
| --- | --- |
| `index.html` | The page: top bar, panels, styles |
| `editor/app.js` | The whole editor |
| `data/kitchen-shell.json` | The sample room shell (a 132 × 156 in kitchen) |
| `three-d-stage.js` | The 3D viewport element |
| `assets/` | The M00V sigil, plain and blueprint versions |
| `textures/` | Surface photos (CC0, see `textures/CREDITS.txt`) |
| `vendor/` | Third-party libraries, each under its own licence |
| `_ds/` | The stylesheet the interface is built on |

## Status

Working, and still changing. The sample room is one real kitchen, measured by hand; a start screen offering an empty room or the furnished sample, and drawing your own room from scratch, are next.

## Licence

No licence has been chosen for M00V's own code yet. Third-party code in `vendor/` and the photos in `textures/` keep their own licences.
