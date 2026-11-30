<p align="center"><img src="assets/m00v-sigil-blueprint.svg" width="200" alt="M00V: a sketched cow with V horns"></p>

# M00V

**Your movements belong to you.**

A **m00v** is a bowel movement. M00V lets you take control of yours: package them, analyse them for protein, and work out exactly how big your septic system needs to be.

Because we are what we eat. We eat meat. And that means your movements have momentum.

For too long the answer has been to step aside: eat less, flush twice, apologise to the plumber. No more. Take back your m00v.

**Don't m00v over. M00v forward.**

It is a personal tool, built by someone with a freezer full of brisket, one bathroom, and a plumber on first-name terms.

## Contents

1. [What we believe](#what-we-believe)
2. [The problem](#the-problem)
3. [Who this is for](#who-this-is-for)
4. [What a m00v is](#what-a-m00v-is)
5. [How it works](#how-it-works)
6. [The room](#the-room)
7. [Fixtures and blocks](#fixtures-and-blocks)
8. [Measuring the runs](#measuring-the-runs)
9. [Recalculating the pipework](#recalculating-the-pipework)
10. [M00V Packer and the .move file](#m00v-packer-and-the-move-file)
11. [Working from the plumber's sketch](#working-from-the-plumbers-sketch)
12. [Views and drawing styles](#views-and-drawing-styles)
13. [Daylight](#daylight)
14. [The trunk](#the-trunk)
15. [Running it](#running-it)
16. [Repository layout](#repository-layout)
17. [Frequently asked questions](#frequently-asked-questions)
18. [Limitations](#limitations)
19. [Status](#status)

## What we believe

1. **Your movements belong to you.** Not to the water company, not to the building code of 1904, and not to whoever specified a three-inch line and called it a day.
2. **You are what you eat.** If what you eat is a rib roast, then what you are is substantial, and so is everything that follows.
3. **Mass times velocity is momentum.** A m00v has both. Infrastructure that ignores this is infrastructure in denial.
4. **A movement should be packaged.** Bagged, sealed, labelled and analysed. What gets measured gets managed.
5. **The system should fit the person.** You do not shrink the appetite to suit the tank. You size the tank.
6. **Forward is the only direction.** A m00v that goes any other way is a plumbing emergency.

## The problem

Domestic plumbing is designed around an assumption nobody says out loud: that the people in the house eat a mixed diet in moderate amounts. Every pipe diameter, every bend and every low-flow fixture in your walls quietly depends on it.

Then someone in the house discovers the reverse sear.

What follows is well known to anyone who has lived it. The m00vs become fewer, larger and more decisive. The plumbing, sized for a gentler era, begins to object. There is a plunger that now lives beside the fixture instead of under the sink. There is a household rule about flushing twice. There is the plumber's number, saved under a first name.

The conventional advice is to eat less meat and m00v over. M00V rejects the premise. The diet is not the problem. The pipes are the problem, and behind the pipes, the tank. Size them for the life you actually lead, and m00v forward.

## Who this is for

- People on a carnivore, keto or simply committed diet who are tired of negotiating with their own house.
- People who smoke their own brisket and no longer pretend it is for guests.
- Anyone who has stood over a fixture holding a plunger and thought, there must be a way to engineer around this.
- Anyone sharing one bathroom with any of the above.

## What a m00v is

One m00v is one movement. M00V treats it as what it is from the building's point of view: a load, with a size, arriving at a time, that the fixture and everything downstream of it must carry away in one go.

Two numbers describe a household's m00vs well enough to plan around:

- **Peak m00v.** The largest single event the system will ever be asked to pass. This sets diameters.
- **M00v interval.** How long the system rests between events. This sets how much can go wrong unnoticed.

A beef-forward household has a high peak and a long interval, which is the worst combination a drain can be given, and the reason this tool exists.

## How it works

1. **Draw the room** to scale, in inches.
2. **Place the fixtures** as blocks: the seat, the basin, the heater, the cabinet.
3. **Measure the runs** from each fixture to the stack.
4. **Recalculate.** Move things over until the runs are short and straight and the room suits the way it is really used.
5. **Size the system.** Follow the run past the stack and out to the tank, and give it the capacity your momentum calls for.
6. **Package it.** Seal the whole thing into a single `.move` file, labelled and analysed, and hand it to the person holding the pipe wrench.

M00V once stood for *Move Over*, back when that seemed like the polite thing to do. It is the furniture that moves over now. The vanity moves over so the door can open. The seat moves over so the run to the stack loses a bend. The old three-inch line moves over for something with ambition. You do not move over for anybody. You m00v forward.

## The room

The drawing starts with a floor, walls, a ceiling and the openings in them. Doors and windows sit in their openings and can be opened, shut, curtained or lifted out to see how the room would be without them.

The sample that loads by default is a service room of 132 × 156 inches (11 × 13 feet) with a 126 inch ceiling, two windows, several doors, a sink cabinet, an old tank water heater and two tankless units on the wall. It was measured by hand in an old building where no wall is quite straight, which is exactly the kind of building whose drains were never meant for this.

Walls and fixtures can be hidden one at a time, and a cut height slices the room off at any level so you can look straight down into it.

## Fixtures and blocks

Everything movable is a block with a width, a depth, a height, a name and a position.

- **Block.** A plain box. Size it to the fixture in question, or to the one you are thinking of upgrading to.
- **Sink cabinet, base cabinet, shelving.** Storage, including somewhere for the plunger to retire to.
- **Water heater and tankless units.** A long sitting is followed by a long wash. The hot water has to keep up.
- **Clearance zone.** Floor that must stay empty: knee room, door swing, standing room at the basin.
- **Scale figure.** A six foot person, to check that a human being fits where you have put one, comfortably, for some time.
- **Wall.** A partition of any length, for the day the answer turns out to be a second room.
- **Door and curtain.** Privacy is half the engineering.

Blocks drag across the floor, snap to a grid step, rotate by a fixed step, stack, group, lock and hide. Anything that would pass through a wall stops at the wall. If you have a 3D model file of a real fixture (STL, OBJ, GLB/glTF, FBX, 3MF or PLY), a block can wear it at the right size.

## Measuring the runs

Pick the measure tool and click two points. Corners catch the pointer so you land on them exactly. Holding Shift locks the line to one axis, which is how you take a true horizontal run.

| Measure | What it decides |
| --- | --- |
| Fixture to stack | The length of the waste run. Shorter is always better |
| Number of turns in that run | Every bend is a place for a m00v to reconsider |
| Seat centre to side wall | Elbow room over a long sitting |
| Seat front to door | Knee room, and whether the door can open at all |
| Seat to towel rail | Reach, without standing |
| Heater to furthest tap | How long the hot water takes to arrive |
| Door to hall | Where the queue forms |

Every measure keeps its length and its across, along and vertical parts, has a name you can change, and is saved with the plan.

## Recalculating the pipework

This is the point of the exercise. With the fixtures placed and the runs measured, you can see what the house is being asked to do and change it:

- **Shorten the run.** Drag the fixture toward the stack and watch the measure fall.
- **Take out the bends.** A fixture turned through ninety degrees often saves a turn in the pipe behind it.
- **Go up a size.** Draw the larger line in as a block and check that it clears the joists, the heater and the cabinet. If it does not, something moves over.
- **Compare before and after.** Save the house as it is and the house as it should be as two plans, and put them side by side.

- **Size the septic system.** A tank is sized for the people it serves and what they send it. Mark the tank and the field out as blocks at the scale of the rest of the plan, measure the run to them, and see what your momentum demands of the ground outside. If it will not fit in the yard, that is useful to know before the excavator arrives.

The result is a house laid out around its real load, from the seat to the soil, and a drawing a tradesperson can price from. After that, the menu is your own business.

## M00V Packer and the .move file

Taking control of your m00vs starts with packaging them. A movement left loose belongs to nobody. A movement that is bagged, sealed and labelled is yours.

**M00V Packer** is a small command-line utility that takes everything in a folder, seals it into one file with the extension `.move`, and labels the bag. With no folder named, it bags this whole repository: the application, the sample room, everything.

```
npm run pack                                   # bag this repository
node packer/m00v-pack.mjs pack some/folder     # bag a folder
node packer/m00v-pack.mjs analyze sample.move  # read the label and analyse the contents
node packer/m00v-pack.mjs unpack sample.move   # empty the bag into a folder
```

A `.move` file is a sealed sample. On the way in, the packer runs an analysis of what you have produced and reports its **protein content**:

```
Bagged and sealed: M00V_0.1.0-preview.1_202611302043.move (5.57 MB)
  sample        M00V 0.1.0-preview.1
  contents      111 pieces, 13.80 MB
  protein       78%   (code)
  fat           20%   (pictures, fonts, models)
  fibre         2%   (everything else)
  verdict       a high-protein movement
```

Protein is the part that does the work. Fat is dense and slow to move. Fibre is everything else, and as in life there is rarely enough of it. A sample that comes back under thirty percent protein is marked **needs more meat**.

Technically, a `.move` file is an ordinary zip archive with one extra file inside, `MOVEMENT.json`, which lists every piece in the bag with its size and a checksum. Any unzip tool will open one. When the packer empties a bag it checks each piece against the label and refuses anything that does not match, so what comes out is what went in. The packer has no dependencies and runs on Node 18 or later.

Please label your samples. Nobody wants to open an unlabelled bag.

## Working from the plumber's sketch

Tradespeople draw on whatever is to hand. M00V can take a photograph of that drawing and lay it under the room at true size:

1. Bring the photo in with the Sketch button, or drop it on the floor.
2. Click the two ends of any one line whose real length is written on the sketch, and type that length. Feet and inches, plain inches and metric all work.
3. The page is stretched to scale and, if that line was nearly level or upright, turned to square it up.
4. Trace walls and blocks over it. Each traced piece becomes an ordinary wall or block.

One line fixes scale and rotation only, so photograph the page from straight above.

## Views and drawing styles

Four views of the same room: 3D, plan from above, front and side. The plan and elevations are true parallel views, so lengths can be compared by eye.

Four ways of drawing it:

- **Realistic.** Surfaces, materials and shadows.
- **Blueprint.** White line on blue, every piece named in hand lettering with an arrow to it. Print this one for the plumber.
- **Architectural.** All white, lit from three sides in three colours.
- **Technical.** Flat colour with black outlines.

## Daylight

A room where a person may spend some time deserves decent light and a window that opens. The light study places the sun for an hour of the day and a season, traces daylight in through the openings, and shows where it lands. Two plans can be compared from the same standing, or sitting, position.

## The trunk

Beside the room sits a chest. Drag something onto it and it is put away; open the chest to see what is inside, and unpack a piece to put it back exactly where it was. It is for trying the room without the laundry basket, the scales, or the exercise bike somebody put in there in January.

## Running it

M00V is a static site with no build step. Serve the folder with any static file server and open it in a current Chrome or Edge:

```
python3 -m http.server 8000
```

then open `http://localhost:8000/`. Opening `index.html` straight from disk does not work, because browsers will not load script modules from a file path.

A desktop wrapper is included:

```
npm install
npm start
```

Plans are kept in the browser's own storage on the machine you are using, and nowhere else. Nothing about your m00vs leaves your computer unless you bag it yourself.

## Repository layout

| Path | Contents |
| --- | --- |
| `index.html` | The page |
| `editor/app.js` | The application |
| `packer/m00v-pack.mjs` | M00V Packer |
| `data/` | The sample room |
| `three-d-stage.js` | The 3D viewport |
| `assets/` | The mark and icons |
| `textures/` | Surface photographs (see `textures/CREDITS.txt`) |
| `vendor/` | Third-party libraries, each under its own licence |
| `desktop/` | The desktop wrapper |
| `_ds/` | Interface stylesheet |

## Frequently asked questions

**Why is the logo a cow?**
You know why.

**Why are those zeros and not the letter O?**
The name is M, zero, zero, V. Two zeros, side by side. Draw your own conclusions.

**Who owns my m00vs?**
You do. Nothing leaves your machine unless you package it yourself.

**Will it tell me to eat more vegetables?**
Never. It has no opinion about your plate. Its position is that the house should cope.

**How much meat is too much?**
That is a pipe diameter question, and after that a tank capacity question.

**Should I m00v over?**
No. Forward.

**What is in the bag?**
Open it and see. It is labelled.

**Can it handle more than one person?**
It plans rooms, not people. Two enthusiasts and one bathroom is a scheduling problem, though a second door has been known to help.

**Is this a joke?**
It is a room planner with a tape measure and a packing utility. The room is real, the measurements are real and so, regrettably, is the problem.

## Limitations

- M00V draws rooms and measures straight lines between two points. Pipe sizes, falls, venting, fixture ratings and septic design are for licensed trades and the code where you live.
- The packer analyses files. It has not met you and knows nothing about your health; anything that worries you is a matter for a doctor.
- Blocks are boxes. A box the size of a fixture shows the space it needs and little more.
- Everything is stored on one machine until you bag it.

## Status

Working, unfinished and changed often. No licence has been chosen for M00V's own code; third-party code in `vendor/` and the photographs in `textures/` keep their own.
