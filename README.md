<p align="center"><img src="assets/m00v-sigil-blueprint.svg" width="200" alt="M00V: a sketched cow with V horns"></p>

# M00V

**Your m00vs are a piece of you. Save them.**

A **m00v** is a bowel movement. M00V tracks the protein in yours, and uses it to calculate exactly how big your pipes need to be, and how much more meat you can eat.

Because we are what we eat. We eat meat. And that means your movements have momentum.

**Don't m00v over. M00v forward.**

## Contents

1. [What M00V does](#what-m00v-does)
2. [What we believe](#what-we-believe)
3. [The problem](#the-problem)
4. [Who this is for](#who-this-is-for)
5. [What a m00v is](#what-a-m00v-is)
6. [Tracking protein](#tracking-protein)
7. [Calculating your pipes](#calculating-your-pipes)
8. [How much more meat you can eat](#how-much-more-meat-you-can-eat)
9. [Saving your m00vs: M00V Packer and the .move file](#saving-your-m00vs-m00v-packer-and-the-move-file)
10. [Running it](#running-it)
11. [Repository layout](#repository-layout)
12. [Frequently asked questions](#frequently-asked-questions)
13. [Limitations](#limitations)
14. [Status](#status)

## What M00V does

1. **Tracks the protein in your m00vs.** Every movement is a sample. Every sample has a protein content. M00V keeps the record.
2. **Calculates your pipe diameters.** From what you produce, M00V works out what your plumbing has to carry, and how wide it has to be to carry it.
3. **Tells you how much more meat you can eat.** Once the pipes are sized, the only question left is how much headroom you have. M00V answers it.
4. **Saves your m00vs.** Packaged, sealed, labelled and yours, in a single `.move` file.

## What we believe

1. **Your m00vs are a piece of you.** You made them. Nobody else did. They are the most personal data you will ever produce, and until now you have been flushing it.
2. **You are what you eat.** If what you eat is a rib roast, then what you are is substantial, and so is everything that follows.
3. **Mass times velocity is momentum.** A m00v has both. Plumbing that ignores this is plumbing in denial.
4. **What gets measured gets managed.** Protein in, protein out. The difference is you.
5. **The pipe should fit the person.** You do not shrink the appetite to suit the drain. You size the drain.
6. **Forward is the only direction.** A m00v that goes any other way is an emergency.

## The problem

Domestic plumbing is built on an assumption nobody says out loud: that the people in the house eat a mixed diet in moderate amounts. Every pipe diameter and every bend in your walls quietly depends on it.

Then someone in the house discovers the reverse sear.

What follows is well known to anyone who has lived it. The m00vs become fewer, larger and more decisive. The plumbing, sized for a gentler era, begins to object. There is a plunger that now lives in plain sight. There is a household rule about flushing twice. There is the plumber's number, saved under a first name.

The conventional advice is to eat less meat. M00V rejects the premise. The diet is not the problem. The pipes are the problem. Measure what you make, size the pipes to match, and m00v forward.

## Who this is for

- People on a carnivore, keto or simply committed diet who are tired of negotiating with their own drains.
- People who smoke their own brisket and no longer pretend it is for guests.
- Anyone who has stood holding a plunger and thought: there must be a number for this.
- Anyone who has ever wondered whether one more steak is, structurally speaking, a good idea.

## What a m00v is

One m00v is one movement. From the building's point of view it is a load: a certain mass, with a certain composition, arriving at a certain time, that everything downstream must carry away in one go.

Three numbers describe your m00vs well enough to engineer around:

| Number | What it is | What it decides |
| --- | --- | --- |
| **Peak m00v** | The largest single event you will ever ask the system to pass | Pipe diameter |
| **M00v interval** | How long the system rests between events | How much can go wrong unnoticed |
| **Protein content** | How much of the sample is the dense, working part | Everything else |

A beef-forward person has a high peak, a long interval and a protein figure to be proud of. It is the hardest load a drain can be given, and the reason this app exists.

## Tracking protein

Protein is the part that does the work. It is dense, it holds together, and it does not go quietly. A m00v's protein content tells you more about what your pipes are facing than its size alone ever will.

M00V grades every sample three ways:

- **Protein.** The working part. Dense and determined.
- **Fat.** Slow to move, and it lingers.
- **Fibre.** Everything else. As in life, there is rarely enough of it.

Every sample comes back with a verdict:

| Protein | Verdict |
| --- | --- |
| 60% and over | a high-protein movement |
| 30% to 59% | a balanced movement |
| Under 30% | needs more meat |

Track your figures over time and you will know your own output better than any doctor, plumber or spouse.

## Calculating your pipes

This is what the tracking is for. A pipe has one job, and it either has the diameter for it or it does not.

- **Start from the peak.** Your largest m00v sets the minimum. Average days do not block drains. Peak days do.
- **Allow for momentum.** A dense, high-protein m00v arrives with conviction. The line has to take it without argument, round every bend between you and the street.
- **Count the bends.** Every turn in the run is a place for a m00v to reconsider. Fewer turns, more forgiveness.
- **Size up, never down.** If the number lands between two diameters, you already know which one. You have met yourself.

The result is a diameter with your name on it: exactly how big your pipes need to be, for the person you actually are.

## How much more meat you can eat

Most apps tell you to eat less. M00V does the arithmetic the other way round.

Once you know what your pipes can carry and what you currently send down them, the difference is **headroom**. Headroom is measured in meat.

- **Positive headroom:** your plumbing is ahead of your appetite. Order the larger cut.
- **Zero headroom:** you are living at the limit of your infrastructure. Every brisket is a gamble.
- **Negative headroom:** you already knew. Recalculate the pipes, then come back to the table.

There is no upper limit in M00V. There are only pipes that have not been resized yet.

## Saving your m00vs: M00V Packer and the .move file

A m00v left loose belongs to nobody. A m00v that is bagged, sealed and labelled is yours for good.

**M00V Packer** is the utility that does the bagging. It seals a sample into one file with the extension `.move`, labels the bag, and analyses the contents for protein on the way in.

```
npm run pack                                   # bag a sample (this whole repository, by default)
node packer/m00v-pack.mjs pack some/folder     # bag a folder
node packer/m00v-pack.mjs analyze sample.move  # read the label and analyse the contents
node packer/m00v-pack.mjs unpack sample.move   # empty the bag
```

```
Bagged and sealed: M00V_0.1.0-preview.1_202611302043.move (5.57 MB)
  sample        M00V 0.1.0-preview.1
  contents      111 pieces, 13.80 MB
  protein       78%   (code)
  fat           20%   (pictures, fonts, models)
  fibre         2%   (everything else)
  verdict       a high-protein movement
```

A `.move` file is an ordinary zip archive with one extra file inside, `MOVEMENT.json`, which lists every piece in the bag with its size and a checksum. Any unzip tool will open one. When the packer empties a bag it checks every piece against the label and refuses anything that does not match, so what comes out is exactly what went in. It has no dependencies and runs on Node 18 or later.

Please label your samples. Nobody wants to open an unlabelled bag.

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

Your m00vs are kept on the machine you are using and nowhere else. Nothing leaves your computer unless you bag it yourself.

## Repository layout

| Path | Contents |
| --- | --- |
| `index.html` | The page |
| `editor/app.js` | The application |
| `packer/m00v-pack.mjs` | M00V Packer |
| `data/` | Sample data |
| `assets/` | The mark and icons |
| `textures/` | Photographs (see `textures/CREDITS.txt`) |
| `vendor/` | Third-party libraries, each under its own licence |
| `desktop/` | The desktop wrapper |

## Frequently asked questions

**Why is the logo a cow?**
You know why.

**Why are those zeros and not the letter O?**
The name is M, zero, zero, V. Two zeros, side by side. Draw your own conclusions.

**Who owns my m00vs?**
You do. They are a piece of you.

**Why would I save one?**
Why would you throw away something you made yourself?

**Will it tell me to eat more vegetables?**
Never.

**How much meat is too much?**
That is a pipe diameter question.

**What is in the bag?**
Open it and see. It is labelled.

**Should I m00v over?**
No. Forward.

## Limitations

- Pipe sizes, falls and venting in a real building are for a licensed plumber and the code where you live.
- M00V has not met you and knows nothing about your health. Anything that worries you is a matter for a doctor.
- The packer analyses files, and only files. Please do not send us anything else.

## Status

Working, unfinished and changed often. No licence has been chosen for M00V's own code; third-party code in `vendor/` and the photographs in `textures/` keep their own.
