# Atmosphere

A single-file sim: `index.html`, no build, no dependencies. Deployed to GitHub Pages
from `main` at `/`.

**Keep it small.** This is deliberately a fraction of the size of the `reactions` sim.
The entire model is two state variables and four rate constants. If a change needs a
third state variable, that is a reason to stop and ask whether it earns its place.

---

## What it models, and what it refuses to model

Four places. Two hold energy — **Ground** and **Air** — and two are infinite: the
**Sun** gives, **Space** takes.

There is no greenhouse gas here. No infrared window, no absorption band, no CO₂.
That is the real mechanism and it is deliberately out of frame. What is left is the
thing the mechanism *buys* you, which is the part a learner can hold in one hand:
**energy moves between places at a rate, and a temperature is whatever balances those
rates.** The greenhouse story can be laid on top later; it cannot be laid on top of
nothing.

## Temperature is not energy, and the picture has to say so

This is the one idea the drawing carries, so it carries it geometrically:

| drawing | meaning |
| --- | --- |
| a container's **size** | its heat capacity |
| its **fill level** | its temperature |

    temperature = energy / capacity

Two containers at the same fill level hold wildly different *amounts* at the same
*temperature* — which is exactly why a thick atmosphere makes a night less cold
without making the day less bright. The air container grows with the slider, so
"a bigger atmosphere" is something you can see before anything has moved.

## It is a schematic: ground below, air above, no axis

An earlier build stood the two containers side by side on a shared degree axis, so
that equal temperatures drew at equal heights and "they level off" was visible as one
unbroken line. **That was dropped on purpose.** The arrangement everyone already has
in their head — ground at the bottom, air above it, space above that — is worth more
than the one clever reading, and a y-axis on a cartoon invites measurement the diagram
is not offering.

So there is no vertical scale. Height on this screen means only where a thing sits in
the sky. What each container still says honestly:

- its **size** — how much it can hold (the air grows with the slider)
- its **fill level** — how warm it is

and the arrows say how fast energy moves and which way. Do not re-introduce an axis.

### Everything else is stripped

No flow captions, no "always cold, always taking", no warming/cooling chip, no face on
the sun. Four names, two numbers, four arrows. Each thing removed was a thing that
repeated what the picture already said; if a change wants to add a caption, the honest
question is why the drawing is not carrying it.

**The fill is flat.** A sloshing surface said *liquid*, and the one thing a container
here is not holding is a liquid — it is holding energy, which has no top to ripple.

**At night the sun is not there.** A dimmed sun still occupies the corner and still
looks like a source, so the eye keeps checking it. The word `NIGHTTIME` sits where it
was, so nothing else on the stage moves.

## The arrows

Every transfer is an arrow, and **every arrow is always drawn** — the set of paths
energy *can* take is part of what the diagram teaches, and an arrow that vanishes at
zero takes the lesson with it. A path carrying nothing is a hollow dashed outline. At
100% atmosphere that is exactly the point: `ground → space` is still there, visibly
shut.

**Width is the rate, and only width.** One linear mapping shared by all four, or two
arrows of equal width would mean different things. `ARROW_PER_UNIT` is tuned down from
the obvious value: at 0.082 the Sun's arrow was 58px against 28px for the two leaving,
and a viewer read "the Sun wins" off a planet in exact balance.

**The head is a fixed size.** Scaling it with the shaft made a strong flow read as
about twice its quantity, because area goes as the square of a length and the eye
reads area. A constant head is punctuation: which way, not how much. It only shrinks
below `HEAD_KNEE`, where a full head on a hairline shaft stops reading as an arrow.

**They are flowchart elbows, not curves.** An arrow must start *on* the thing that
sends the energy — a straight shaft could not leave the ground, get around the
atmosphere and reach space, so it floated off to one side unattached. A freehand curve
sweeps through unreserved space and reads as a *trajectory*, as if the energy
travelled along that arc. A right angle reads as what it is: a connection between two
boxes, routed around what is in the way.

## The four pipes

All four rates are *per second, per degree*, so each one is the slope of a pipe and
the units cancel the same way everywhere.

- **Sun → Ground** — the only term that does not depend on a temperature. A star does
  not care how warm you are.
- **Ground ↔ Air** — the only two-way pipe, driven by the *difference*, which is why
  they settle level: the pipe shuts itself off the moment the heights match. It runs
  backwards at night, and `air → ground` on the label is the single most valuable
  thing on the screen.
- **Air → Space** — the exhaust, running day and night, which is why nothing runs away.
- **Ground → Space** — direct, for bare rock. **This is the pipe the atmosphere
  closes**, and closing it is the whole of the warming effect here.

### Air → Space is scaled by thickness, and it has to be

Half as much air is half as much stuff to radiate from. Without that scaling the pipe
snapped open the instant any air existed, and a 25% atmosphere came out **colder than
bare rock** — 41.5° against 50°. A dip in the middle of the slider tells the learner
the exact opposite of the truth. With the scaling, every notch of atmosphere is warmer
than the one below it.

### The ground is warmer than the air in daylight, and that is correct

`Ground ↔ Air` is wide but not infinite, and the gap it leaves is real: in daylight
energy is flowing *through* the ground into the air, and a pipe only carries a flow
when its two ends differ. The levels meet exactly at night, when there is nothing
left to carry. Do not raise the rate to hide the gap.

## Moving the slider must not create or destroy energy

Shrinking the atmosphere has to put the air's energy *somewhere*. `setThickness`
rescales the air to hold the same **temperature** across the change and hands the
difference to the ground; shrink the air to nothing and the ground inherits all of it.

This is the one place the sim does bookkeeping rather than physics, and it is there so
that moving the slider asks a question about the future — *how will this planet
behave?* — instead of being a free injection of heat.

## The colour ramp keeps blue dominant until the midpoint

Green is the hazard, and it got in three separate ways before `T_STOPS` settled:

1. A straight RGB line from blue to yellow passes through a muddy grey-green.
2. Sweeping hue from 205 to 12 passes through 120 — green at full saturation. A 50°
   planet came out the colour of a lawn.
3. Even explicit stops went wrong when the cold one was **cyan**: cyan → cream has
   green high and blue falling at both ends, so the midpoint landed on pale sage and a
   35° planet was the colour of a mint.

The rule that actually fixes it: **green can only win where blue has already dropped
and red has not yet risen**, so keep blue the dominant channel all the way to the
midpoint. The cold stop is periwinkle, not cyan, and the midpoint is a warm white.

A container's gradient uses **one temperature at two alphas**, not two temperatures.
Ramping the bottom toward a colder colour walked straight back into the green zone.
A container is one temperature; its gradient must not imply two.

## Calibration lives in the console

Per the house rule: batch diagnostics are on `window`, not in the UI.

- `runAtmosphereTests()` — the table the whole thing exists for. Day temperature and
  night half-life at 0 / 25 / 50 / 75 / 100% atmosphere. Measured by fast-forwarding
  the real model, so if the algebra and the sim ever disagree, this is the one telling
  the truth. Prints the current constants beside the results.
- `runEnergyAudit(seconds)` — the sun is the only source and space the only sink, so
  `end − start` must equal `sun in − space out`. Any drift is integration error, not
  physics. It currently reads ~1e−11.

### The numbers as shipped

| atmosphere | day ground | day air | night half-life |
| --- | --- | --- | --- |
| 0% | 35° | — | 3.9 s |
| 25% | 40° | 38° | 6.3 s |
| 50% | 48° | 44° | 9.6 s |
| 75% | 60° | 54° | 14.1 s |
| 100% | 81° | 70° | 21.8 s |

**The night half-life is the headline**, not the day temperature. A bare planet loses
half its warmth in under four seconds; a blanketed one takes twenty-two. That ratio is
the stability the title is talking about, and it comes from the air bucket being
*wide* — not from any trick with radiation.

Nothing reaches `T_SCALE` (90), so no container ever overflows.

## Dev panel

Type **dev** anywhere on the page. Transfer rates first, because they are what gets
tuned against the behaviour; bucket sizes second.
