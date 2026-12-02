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
the sun, **and no degree readings**. Four names and some arrows. Each thing removed
repeated what the picture already said; if a change wants to add a caption, the honest
question is why the drawing is not carrying it.

**The numbers went last and were the hardest to give up.** The fill level already says
how warm a container is, and a degree reading beside it turns a comparison into an
arithmetic question — people start subtracting the two instead of seeing which is
fuller. The degrees are arbitrary units; there was never anything to look up. The
measured values live in `runAtmosphereTests()`, where they belong.

**The state lives on its own control.** The button reads `DAYTIME` / `NIGHTTIME`, so
the state and the switch that changes it are the same object and the stage stays free
of text.

**The fill is flat.** A sloshing surface said *liquid*, and the one thing a container
here is not holding is a liquid — it is holding energy, which has no top to ripple.

**At night the sun is not there.** A dimmed sun still occupies the corner and still
looks like a source, so the eye keeps checking it. The word `NIGHTTIME` sits where it
was, so nothing else on the stage moves.

## The arrows

Every transfer is an arrow, and **an arrow carrying nothing is not drawn at all**. An
earlier build drew idle routes as hollow dashed outlines, on the theory that the set
of available paths is itself worth teaching. In practice the ghost read as a fifth
thing happening — faint, dotted, but present — and at night an empty sky makes the
point better than a dotted line to a sun that is not there.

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
- **Ground → Space** — direct, and **only at None**. Any atmosphere at all closes it
  completely; it does not narrow. It is drawn as **the same arrow** as Ground → Air:
  same column, same direction, same colour, just carrying on past where the air would
  have been. Energy leaving the ground upward is one idea, and the only question a
  notch asks is what it runs into.

### Known consequence: the ground↔air arrow never reverses

`arrow()` reverses on a negative rate, and the mechanism works — it flipped in the
build that still had gradual blocking. It cannot flip now, and that is structural
rather than a bug:

    dTg/dt = −(k/Cg)(Tg − Ta)

At the instant `Tg == Ta` the ground's rate of change is exactly zero while the air is
still losing to space, so the air falls away beneath it. **A body whose only exit is
into another body cannot get colder than it.** Measured over 600 s of night at every
notch, `min(Tg − Ta)` is exactly 0 and never negative.

In reality the ground *does* fall below the air overnight, and the mechanism is
precisely the direct ground→space path this model closes. Restoring the reversal means
re-opening that path at every atmosphere — and then its arrow has to be drawn, which
is the instruction this chapter's first bullet records.

### The direct pipe is all-or-nothing, and the exhaust carries the gradient

Blocking used to be gradual — the ground kept radiating directly in proportion to how
little air there was. That is the softer and arguably truer model, and it was dropped
because a route that is half open is a route the diagram has to keep drawing at half
width. **"The air intercepts it" is worth being able to watch happen in one step**, so
the arrow is there at None and gone at Thin, and that single comparison is what the
notches exist to make.

Closing it that way removed what used to create the warming gradient, so something
else has to: the exhaust **slows as the blanket thickens**.

    airSpaceK() = K_AIR_SPACE − K_AIR_SPACE_SLOPE × thickness

A thicker atmosphere is a longer way out. Set the slope to 0 in the dev panel and all
three atmospheres settle at the same temperature, differing only in how long they take
— which is a useful thing to show a class, and not the default.

Keep `K_AIR_SPACE` below `K_GROUND_SPACE`, or an atmosphere will *cool* the planet.

### The ground is warmer than the air in daylight, and that is correct

`Ground ↔ Air` is wide but not infinite, and the gap it leaves is real: in daylight
energy is flowing *through* the ground into the air, and a pipe only carries a flow
when its two ends differ. The levels meet exactly at night, when there is nothing
left to carry. Do not raise the rate to hide the gap.

## Four notches, and changing one jumps straight to its answer

The slider's value is a notch index — **None, Thin, Medium, Thick** — not a
percentage. A continuous slider invited reading the number as the quantity that
matters; it isn't, and four named atmospheres are four cases to compare.

Changing the notch **jumps to that atmosphere's resting state** rather than letting it
settle. The question a notch asks is *what kind of planet is this?*, and several
minutes of transient on the way to the answer buries it — worse, the transient right
after a change looks like a result and is not one.

`steadyState()` solves it instead of simulating it. At rest everything the Sun
delivers is leaving again, so each exit carries exactly `SUN_POWER`:

    bare:  SUN = K_GROUND_SPACE × tGround
    air:   SUN = airSpaceK()    × tAir               (the only way out)
           SUN = kGA × (tGround − tAir)              (all of it passes through)

Solved and simulated agree to two decimals, and 20 s of stepping after a jump moves
nothing — which is also a standing check that the algebra still matches the model.

**At night there is no resting state above zero**, so a notch change there keeps both
temperatures and only resizes the container, holding the air's *temperature* across
the change rather than its energy. Jumping to the real night steady state would crash
the planet to zero — correct, and useless to look at.

## Three columns: schematic, thermometer, graph

The schematic says *where* the energy is. The thermometer says what it adds up to.
The graph says where it has been — the only way a night reads as a shape rather than
as a slow surprise.

**The thermometer is the whole planet**, and it is not the average of the two numbers:
that would weigh a sliver of atmosphere the same as the entire ground. It is total
energy over total capacity, so each container counts for as much as it can hold.

    tempAll() = (groundE + airE) / (C_GROUND + capAir())

**The graph samples on a fixed interval** (`HIST_DT`), not per frame, so the trace
means the same thing on a fast display as on a slow one. One sample is always the same
width, so time never rescales: the trace fills **left to right** and only scrolls once
the buffer starts dropping its oldest sample. Anchoring it to the right instead left
the panel empty for the first minute and a half. `HIST_SPAN` is 90 s because a night's
half-life is around 15 s — a longer window squashes the one shape worth looking at.

**Neither has numbers on it**, for the reason the containers don't.

## The containers are half as thick, but the gap between them is not

At rest the ground↔air arrow carries the *whole* budget, so it is as wide as any arrow
on screen and needs a run long enough to read as a flow rather than a blob. The
containers shrank; the gap stayed.

**Container names sit above, not inside.** Inside, a name had to be legible against
both the dark empty part and the light filled part, and the fill line crosses the
middle at some point in every run — there is no one colour that works on both.

## Colour is gone from the containers

Temperature used to drive the fill colour. With colour *and* height both tracking
temperature, the two containers were being compared on two channels at once, and
colour is the louder one — a full orange air beside a full orange ground looked like a
match whatever their levels were doing. Height is the honest channel because it is the
one that also shows capacity. **One quantity, one encoding.**

### If colour ever comes back, this is what it cost last time

Green was the hazard, and it got in three separate ways:

1. A straight RGB line from blue to yellow passes through a muddy grey-green.
2. Sweeping hue from 205 to 12 passes through 120 — green at full saturation. A 50°
   planet came out the colour of a lawn.
3. Even explicit stops went wrong when the cold one was **cyan**: cyan → cream has
   green high and blue falling at both ends, so the midpoint landed on pale sage and a
   35° planet was the colour of a mint.

The rule that actually fixes it: **green can only win where blue has already dropped
and red has not yet risen**, so keep blue the dominant channel all the way to the
midpoint — periwinkle, not cyan, with a warm white at the midpoint.

## Calibration lives in the console

Per the house rule: batch diagnostics are on `window`, not in the UI.

- `runAtmosphereTests()` — the table the whole thing exists for, and now the only
  place the degrees appear. Day temperature and night half-life at each of the four
  notches. Measured by fast-forwarding
  the real model, so if the algebra and the sim ever disagree, this is the one telling
  the truth. Prints the current constants beside the results.
- `runEnergyAudit(seconds)` — the sun is the only source and space the only sink, so
  `end − start` must equal `sun in − space out`. Any drift is integration error, not
  physics. It currently reads ~1e−11.

### The numbers as shipped

| atmosphere | day ground | day air | night half-life |
| --- | --- | --- | --- |
| None | 35° | — | 3.9 s |
| Thin | 62° | 49° | 9.7 s |
| Medium | 69° | 59° | 14.6 s |
| Thick | 82° | 72° | 22.4 s |

The None → Thin step is the biggest, and that is the direct pipe closing rather than
a tuning artefact. The three atmospheres then spread more gently.

**The night half-life is the headline**, not the day temperature. A bare planet loses
half its warmth in under four seconds; a blanketed one takes twenty-two. That ratio is
the stability the title is talking about, and it comes from the air bucket being
*wide* — not from any trick with radiation.

Nothing reaches `T_SCALE` (90), so no container ever overflows.

## Dev panel

Type **dev** anywhere on the page. Transfer rates first, because they are what gets
tuned against the behaviour; bucket sizes second.
