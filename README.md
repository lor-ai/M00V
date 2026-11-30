<p align="center"><img src="assets/m00v-sigil-blueprint.svg" width="200" alt="M00V: a sketched cow with V horns"></p>

# M00V

**Move Over.** A planning tool for people who eat a great deal of beef, and for the plumbing that has to live with them.

M00V does two jobs that turn out to be the same job. It helps you keep an honest record of what a beef-forward diet is doing to your schedule, and it helps you lay out the room where the consequences arrive, to scale, in inches, so that the fixtures, the pipe runs and the people waiting in the hall can all be moved over to make room.

It is a personal tool, made by someone with a freezer full of brisket and one bathroom. It is not a medical device, a nutrition app or a plumbing code reference.

## Contents

1. [The problem](#the-problem)
2. [Who this is for](#who-this-is-for)
3. [How it works](#how-it-works)
4. [The room](#the-room)
5. [Fixtures and blocks](#fixtures-and-blocks)
6. [Measuring runs](#measuring-runs)
7. [The log](#the-log)
8. [Working from the plumber's sketch](#working-from-the-plumbers-sketch)
9. [Views and drawing styles](#views-and-drawing-styles)
10. [Daylight](#daylight)
11. [The trunk](#the-trunk)
12. [Running it](#running-it)
13. [Repository layout](#repository-layout)
14. [Frequently asked questions](#frequently-asked-questions)
15. [Limitations](#limitations)
16. [Status](#status)

## The problem

A household that moves from an ordinary diet to one built around beef finds out two things, in this order.

First, the timetable changes. Visits become less frequent, less predictable and considerably more of an event. Nobody writes this down, so nobody can say whether Tuesday was unusual or whether Tuesday is simply what happens after a tomahawk.

Second, the house was not designed for it. The bathroom in most homes was laid out by someone who assumed a brisk turnover: in, out, next. A long sitting changes everything. The door swings into the knees. The towel rail is in the wrong place. There is nowhere to put a book. The old low-flow unit, specified in a more innocent time, is not equal to what is being asked of it. And there is a queue in the hall, and the queue has opinions.

The usual response is to do nothing and call the plumber after the third incident. M00V is for the people who would prefer to plan.

## Who this is for

- People on a carnivore, keto, or simply enthusiastic diet who want a clear picture of their own rhythm.
- People who smoke their own brisket and have stopped pretending it is for guests.
- Anyone sharing one bathroom with such a person.
- Anyone about to redo a bathroom who suspects the standard layout will not serve.

## How it works

You draw the room. You put the fixtures in it as simple scaled blocks. You measure the distances that matter. Then you move things until the room works for the way it is really used, which is the part most layouts skip.

**Move Over** is the whole method. The vanity moves over so the door can open fully. The seat moves over so there is elbow room. The towel rail moves over so it can be reached from where you actually are. And, on a good day, the person in the hall is told to move over because the room is free.

## The room

The drawing starts with a floor, walls, a ceiling, and the openings in them. Doors and windows sit in their openings and can be opened, closed, curtained or taken off entirely to see what the room would be like without them.

The sample that loads by default is a service room of 132 × 156 inches (11 × 13 feet) with a 126 inch ceiling, two windows, several doors, a sink cabinet, an old tank water heater and two tankless units on the wall. It was measured by hand in an old building where none of the walls are quite straight, which is the kind of room these problems usually live in.

Walls and fixtures can be hidden one at a time, and a cut height slices the whole room off at any level so you can look straight down into it.

## Fixtures and blocks

Everything movable is a block with a width, a depth, a height, a name and a position. The library includes:

- **Block.** A plain box. Size it to the thing in question. The seat, the bidet you are thinking about, the magazine rack you are no longer embarrassed to want.
- **Sink cabinet, base cabinet, shelving.** Storage, which matters more than people admit.
- **Water heater and tankless units.** Because the hot water run is always part of the conversation once a plumber is in the house.
- **Clearance zone.** A flat marker for floor that has to stay empty: knee room, door swing, the standing space in front of a basin.
- **Scale figure.** A six foot person, so you can see at a glance whether a human being fits where you have put one.
- **Wall.** A partition of any length, for the day you decide the answer is a second room.
- **Door and curtain.** For privacy, which is the other half of the problem.

Blocks drag on the floor, snap to a grid step, rotate by a fixed step, stack, group, lock and hide. Anything that would pass through a wall stops at the wall. If you have a 3D model file of a real fixture (STL, OBJ, GLB/glTF, FBX, 3MF or PLY), a block can wear it at the right size.

## Measuring runs

Pick the measure tool and click two points. Corners catch the pointer so you land exactly on them. Holding Shift locks the line to one axis.

The measures worth taking in this kind of room:

| Measure | Why it matters |
| --- | --- |
| Seat centre to side wall | Elbow room over a long sitting |
| Seat front to facing wall or door | Knee room, and whether the door can open |
| Seat to towel rail | Reach, without standing |
| Seat to nearest shelf | Somewhere to put things down |
| Fixture to stack | The length of the waste run a plumber will have to deal with |
| Heater to furthest tap | How long the hot water takes to arrive |
| Door to hall | Where the queue stands |

Every measure keeps its length and its across, along and vertical parts, has a name you can change, and is saved with the layout.

## The log

M00V keeps your layouts, measures and notes in the browser's own storage on the machine you are using, and nowhere else. Name your saved layouts by date and you have a record of how the room changed as your understanding of the problem improved.

The diary itself, meaning what was eaten and what followed and when, is yours to keep in whatever form you can face. A notebook on the shelf you measured for is traditional. Nothing about you leaves your computer, there are no accounts, and nobody else will ever see a chart of it. That is a design decision.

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
- **Blueprint.** White line on blue, with every piece named in hand lettering and an arrow to it. Print this one and hand it to the plumber.
- **Architectural.** All white, lit from three sides in three colours.
- **Technical.** Flat colour with black outlines.

## Daylight

A room where a person may spend some time ought to have decent light, and a window that works. The light study places the sun for an hour of the day and a season, traces daylight in through the openings, and shows where it lands. Two layouts can be compared from the same standing, or sitting, position.

The sun is worked out for one fixed latitude and the surroundings outside the windows are estimates. Use it to compare one layout with another, not as a lighting calculation.

## The trunk

Beside the room sits a chest. Drag something onto it and it is put away; open the chest to see what is inside, and unpack a piece to put it back exactly where it was. It is for trying the room without the laundry basket, the scales, or the exercise bike that somebody put in there in January.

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

## Repository layout

| Path | Contents |
| --- | --- |
| `index.html` | The page |
| `editor/app.js` | The application |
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
Because the name is M, zero, zero, V. Two zeros. Draw your own conclusions.

**Does it tell me to eat more vegetables?**
No. It has no opinion about your plate. It only notes that the room has to cope.

**Does it size pipes?**
No. It measures how far apart things are. What goes between them is a matter for a licensed plumber and your local code.

**Can it track more than one person?**
It tracks rooms, not people. A household with two enthusiasts and one bathroom has a scheduling problem that no drawing will fix, though a second door has been known to help.

**Is this a joke?**
It is a room planner. The room is real, the tape measure is real, and so, regrettably, is the problem.

## Limitations

- It is not medical advice. A lasting change in habits, pain, or anything else that worries you is a matter for a doctor, not a floor plan.
- It is not plumbing or building advice. Clearances, falls, venting and fixture ratings come from the code that applies where you live.
- It measures straight lines between two points and nothing else.
- Blocks are boxes. A box the size of a fixture shows the space it needs and little more.
- Everything is stored on one machine. Export a layout as a file to keep it or move it.

## Status

Working, unfinished and changed often. No licence has been chosen for M00V's own code; third-party code in `vendor/` and the photographs in `textures/` keep their own.
