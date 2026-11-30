<p align="center"><img src="assets/m00v-sigil-blueprint.svg" width="200" alt="M00V: a sketched cow with V horns"></p>

# M00V

**Measurement Of Ordinary Vaccae** · a bench tool for laying out and measuring cattle and the spaces they stand in.

M00V is a small browser application for people who need to record how big an animal is, how big the place it stands is, and whether the first fits comfortably in the second. It draws a stall, pen, crush or trailer bay to scale in inches, lets you place simple scaled blocks for animals, feeders, gates and equipment, and gives you a tape measure that works between any two points in the drawing.

It is a personal working tool. It is not a herd management system, it does not talk to scales or tag readers, and it does not store records anywhere except the machine it runs on.

## Contents

1. [Why this exists](#why-this-exists)
2. [What it measures](#what-it-measures)
3. [The standing bay](#the-standing-bay)
4. [Blocks](#blocks)
5. [Taking measurements](#taking-measurements)
6. [Working from a field sketch](#working-from-a-field-sketch)
7. [Views and drawing styles](#views-and-drawing-styles)
8. [Daylight in the shed](#daylight-in-the-shed)
9. [The tack trunk](#the-tack-trunk)
10. [Units and conventions](#units-and-conventions)
11. [Running it](#running-it)
12. [Repository layout](#repository-layout)
13. [Limitations](#limitations)
14. [Glossary](#glossary)
15. [Status](#status)

## Why this exists

Anyone who has tried to write down the size of a cow knows the problem. The animal moves, the tape sags, the notebook gets wet, and the numbers that come back to the office are a column of figures with no picture attached. Three weeks later nobody remembers whether "54" was height at the withers or height at the hip.

M00V takes the opposite approach: draw first, measure on the drawing. You block out the bay the animal stands in, drop in a block the size of the animal, and every measurement you take is a line in that drawing with its two ends and its length saved together. The picture and the numbers cannot drift apart, because they are the same thing.

The same drawing answers the other half of the question, which is usually the one that matters: does it fit. A stall that is long enough on paper can still be too tight once the feed barrier, the water bowl and the gate swing are drawn in.

## What it measures

M00V records straight-line distances between two points. In stock work that covers the usual set:

| Measurement | Taken between |
| --- | --- |
| Height at withers | Ground and the top of the shoulder |
| Height at hip | Ground and the top of the hook bones |
| Body length | Point of shoulder and pin bone |
| Chest depth | Top of the withers and the floor of the chest |
| Width at hooks | Left and right hook bones |
| Width at pins | Left and right pin bones |
| Standing length | Nose and tail head, animal standing square |
| Bay width | Inside face to inside face of the partitions |
| Bay length | Kerb to head rail |
| Head rail height | Floor and underside of the rail |

Each measure keeps its length and also its three components: across, along and vertical. That matters for an animal that is not standing square, where the tape reading and the true height are different numbers.

Girth is a measurement round the animal, not across it, so M00V does not take it. Record it by hand and keep it with your notes.

## The standing bay

The drawing starts with a room: a floor, walls, openings, and anything fixed to them. In stock terms that is the bay, with its partitions, its gate and its window or vent openings. The sample that loads by default is a bay of 132 × 156 inches (11 × 13 feet) with a 126 inch ceiling, measured by hand, with two door openings and two windows. It is roughly the footprint of a generous calving pen and is there so the tool opens on something real instead of an empty grid.

Walls and fixtures can be hidden one at a time when they are in the way of the thing you are looking at, and a cut height slices the whole drawing off at any level so you can look down into it.

## Blocks

Everything movable is a block: a box with a width, a depth and a height, a name, and a position. The library has a plain block, a wall, shelving, a cabinet, a tall narrow figure for scale, and a clearance zone that marks floor that must stay empty.

For stock work the useful ones are:

- **Block.** Set it to the animal's standing length, width at hooks and height at withers. It is a box, not a cow, and that is the point: the box is the space the animal occupies.
- **Clearance zone.** A flat marker for the lunge space in front of a lying animal, the swing of a gate, or the strip a handler needs to walk behind.
- **Scale figure.** A six foot standing figure, so a drawing can be read at a glance without looking at any numbers.
- **Wall.** A partition of any length, 4.5 inches thick by default.

Blocks drag on the floor, snap to a grid step you choose, rotate by a fixed step, and can be stacked, grouped, locked and hidden. Anything that would pass through a wall stops at the wall.

If you have a 3D model file, a block can wear it: the model browser reads STL, OBJ, GLB/glTF, FBX, 3MF and PLY from a folder on your machine and scales the model to the block's height.

## Taking measurements

Pick the measure tool, click the first point, click the second. Corners and edges catch the pointer so you land on the exact corner and not near it. Holding Shift locks the line to one axis, which is how you take a true vertical height off a block that is turned at an angle.

Measures are listed with their names and lengths, can be renamed (do this: "withers, cow 14" is worth more than "Measure 6"), hidden, and deleted singly or all at once. They are saved with the layout and travel with it when you export.

Lengths display in feet and inches with fractions to the nearest quarter inch.

## Working from a field sketch

Most measuring starts on paper. M00V can take a photograph of a hand sketch and put it under the drawing at true size:

1. Bring the photo in with the Sketch button, or drop it on the floor.
2. Click the two ends of any one line on the sketch whose real length you know, and type that length. Feet and inches, plain inches and metric are all accepted.
3. The page is stretched to scale and, if that line was nearly level or upright, turned to square it up.
4. Trace partitions and blocks over the sketch. Each traced piece becomes an ordinary wall or block.

One line fixes scale and rotation only. A photo taken at an angle will be out toward its far edge, so photograph the page from straight above.

## Views and drawing styles

There are four views of the same drawing: a 3D perspective, a plan from above, and front and side elevations. The plan and elevations are true parallel views with no perspective, so lengths can be compared by eye.

There are four ways of drawing it:

- **Realistic.** Surfaces, materials and shadows.
- **Blueprint.** White line on blue, with every piece named in hand lettering in the margin and an arrow to it. This is the one to print and pin up.
- **Architectural.** Everything white, lit from three sides in three colours, which shows shape and nothing else.
- **Technical.** Flat colour with black outlines.

## Daylight in the shed

Light matters in a building that animals live in, and it is hard to judge from a plan. The light study places the sun for an hour of the day and a season, traces daylight in through the openings, and shows where it lands. You can save one arrangement of partitions and compare it with another from the same standing position, which answers the practical question of whether a new partition will put the back of the bay in the dark.

The sun position is worked out in solar time for one fixed latitude, and the surroundings outside the openings are rough estimates. Treat the result as a comparison between two arrangements, not as a lighting calculation.

## The tack trunk

Beside the drawing sits a chest. Drag a block onto it and the block is put away; open the chest to see what is in it, and unpack a piece to put it back exactly where it came from. It is for the things you want out of the bay for a moment without losing where they were. The chest can be moved, hidden, and is drawn in whichever style the rest of the drawing is in.

## Units and conventions

- All stored dimensions are inches. Plan coordinates run x to the right and y away from you, with height as z.
- A block's position is the centre of its footprint at floor level.
- Rotation is in degrees about the vertical.
- "Square" for an animal means standing with weight on all four feet and the head level. Measurements taken on an animal that is not square should be named so.

## Running it

M00V is a static site with no build step. Serve the folder with any static file server and open it in a current Chrome or Edge:

```
python3 -m http.server 8000
```

then open `http://localhost:8000/`. Opening `index.html` straight from disk does not work, because browsers will not load script modules from a file path.

A desktop wrapper is included for use where there is no browser to hand:

```
npm install
npm start
```

Layouts are kept in the browser's own storage on the machine you are using. Export a layout as a file to move it or back it up.

## Repository layout

| Path | Contents |
| --- | --- |
| `index.html` | The page |
| `editor/app.js` | The application |
| `data/` | The sample bay |
| `three-d-stage.js` | The 3D viewport |
| `assets/` | The mark and icons |
| `textures/` | Surface photographs (see `textures/CREDITS.txt`) |
| `vendor/` | Third-party libraries, each under its own licence |
| `desktop/` | The desktop wrapper |
| `_ds/` | Interface stylesheet |

## Limitations

- It measures straight lines. Girth, and anything else that goes round a curve, is not supported.
- Blocks are boxes. A box the size of a cow is a good stand-in for the space a cow needs and a poor stand-in for a cow.
- It does not estimate weight, condition or anything else about the animal. It records lengths that you supply or take off the drawing.
- Nothing here is veterinary, welfare or building advice. Stall and pen dimensions should come from the guidance that applies where you are.
- Records live on one machine. There are no accounts and no sync.

## Glossary

- **Bay.** The space one animal stands in.
- **Crush.** A narrow restraining stall for handling.
- **Hooks.** The hip bones, at the front corners of the rump.
- **Pins.** The pin bones, either side of the tail head.
- **Withers.** The ridge between the shoulder blades; the usual point for height.
- **Square.** Standing evenly on all four feet.
- **Lunge space.** The room in front of a lying animal that it needs to swing its head forward when it gets up.

## Status

Working, unfinished, and changed often. No licence has been chosen for M00V's own code; third-party code in `vendor/` and the photographs in `textures/` keep their own.
