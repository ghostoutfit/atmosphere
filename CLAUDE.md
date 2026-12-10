# Atmosphere

Single-file sims, no build, no dependencies, deployed to GitHub Pages from `main` at `/`.

- `index.html` — the current model: tabs **No atmosphere**, **Atmosphere**, **Old**.
- `old.html` — the previous model, **frozen**. Shown inside the Old tab via an iframe;
  its only change is a snippet at the end that hides its title and posts its height
  to the parent when embedded. Do not develop it further.

**Keep it small.** Two state variables (`surfaceE`, `airE`) and a handful of rates.

---

# The current model (`index.html`)

Sunlight in (yellow), infrared out (red). Size = capacity, fill level = temperature.

- **No atmosphere** — one narrow ground box. It fills fast; its IR arrow to space
  widens with the fill level until it matches the Sun. **Moon** checkbox: a long
  day/night cycle → huge swings.
- **Atmosphere** — air above the ground. The air **catches** a share of the surface's
  IR; the rest goes straight to space through a **window** (drawn behind the air box,
  so it vanishes into the atmosphere and re-emerges). The air radiates `K_AIR × tAir`:
  a share **down** to the surface, the rest up to space — so both air arrows track the
  air's temperature, and the down arrow is always the wider (down > 50%).
  **Low / Medium / High** raise catch (0.15 / 0.25 / 0.33), down (0.60 / 0.62 / 0.66)
  and the air's capacity (taller box). **Earth** checkbox: adds an **oceans** box
  joined to the ground (one shared level, one state variable) and a short day/night
  cycle → moderate swings.
- This **is** the greenhouse effect — a deliberate change from the old model.
- **Graph** checkbox shows/hides the graph; **off by default**. The thermometer reads the **surface**.

Resting surface temperature: `SUN / (K_SURF × (1 − catch × down))` → bare 100,
Low 110, Medium 118, High 128. **Bare rock in a steady sun must read as HOT** —
`T_SCALE` (134) puts it 3/4 full — and every atmosphere sits above it, High just under
the lid (95%). **The window is what makes "down > up" possible:** if the air caught
everything and sent more than half back, the surface would rest at over double bare
rock, off the top of the box. Keep `catch × down` under ~0.22 or the fills clip.
**All arrows are drawn at `ARROW_THICKNESS` (1.6×)** the shared width scale — one
multiplier on every shaft, so width-is-rate still holds. The sunlight elbow (~93px)
still clears `ELBOW_R` at half-width; above ~1.75 it folds. Dev slider.
The sunlight arrowhead's wings reach 30% further than the others' (`SUN_WING`, 1.3) —
head only; its shaft stays on the shared scale. Dev slider.

**The down arrow is boosted with the amount of air** — drawing only: width ×
`1 + DOWN_BOOST × level/2` (1× / 1.5× / 2× at the default 1). Its real flow at rest
(99 / 183 / 278) can't grow without heating the planet past the lid, since the down
flow at rest is `catch × down × SUN / (1 − catch × down)` — fixed by the same product
that sets the temperature. Like the window, it's off the shared width scale. Above ~2
at High it starts to crowd the up arrow. Dev slider.

**The window is scaffolding, not a lesson.** It is drawn at `WINDOW_WIDTH_SCALE`
(0.35) of its true width in a dark red (`WINDOW_COLOR`) so it fades into the
background — the one arrow not on the shared width scale. Don't teach from it.
**Ground leads, air lags, and they end level.** The air's radiating rate is not a free
constant: `airK() = catch × K_SURF`, exactly the rate it catches surface IR, so at rest
`tAir == tSurface`. The air's only heat source is the ground, so from cold the ground
always warms first. The lag is set by the air's capacity: at caps 30/60/100 it took
45–80 s to come within 10 °C and read as stuck; at **10/20/33** it is 18–30 s.
(`airPxPerCap` went 2 → 6 so the boxes kept their on-screen height.)

**Layout.** The air box is **twice the ground's width** on its own, hanging out over the
empty space where the oceans go; with Earth it spans ground + oceans (its capacity
scales with that width). Over the ground, left to right: the window (far left), the
air's IR down (middle), surface IR up (right). With Earth the up arrow rises from the
**border between ground and oceans** — it belongs to both — and the oceans get their own
down arrow. The air's exit to space leaves from the middle of the air box; the AIR
label sits at its right end.

**The graph reads °C; the thermometer has no numbers**, only tick marks (every
50 °C, longer every 100), like the containers. The °C scale still sets where the
ticks fall and is what `runAtmosphereTests()` reports. The
model's temperatures are arbitrary, so the mapping is a calibration, not physics:
`°C = 4.23 × T − 273` — an **empty box is absolute zero**, bare rock in steady sun is
150 °C, the lid is 294 °C. (It used to floor at −200 °C, which left no room for a
−250 °C Moon night.) The time axis stays unlabelled because the days are not to scale.

No sun disc and no DAYTIME on the stage: the yellow arrow is labelled **SUNLIGHT**, and
at night both are gone. The button still names day/night.

Day lengths are **not to scale** (Earth 10 s, Moon 24 s). The air's capacity scales
with the surface width, so Earth's air box is wider *and* holds more.

### Measured (`runAtmosphereTests()`, °C, RAD_POWER 2)

| | hi | lo | mean |
| --- | --- | --- | --- |
| None, steady sun | 150 | 150 | 150 |
| None + Moon | 144 | −251 | −83 |
| Low / Medium / High, steady sun | 192 / 227 / 268 | | |
| Low / Medium / High + Earth | 90 / 115 / 144 | 21 / 46 / 74 | 55 / 80 / 109 |

**Air level does not change the Earth swing** — within a 10 s day the air barely
moves, so its back-radiation is nearly constant. Air raises the mean; the oceans and
the short day set the swing.

**Heat loss goes as a power of temperature** (`RAD_POWER`, dev slider at the top,
default 2): every IR flow is `rate × rad(T)`, `rad(T) = Tref·(T/Tref)^n`, with `Tref`
the planet's own power-1 resting temperature. At `T = Tref` it equals `Tref` for any n,
so **resting temperatures don't move with the slider — only the curve's shape does.**
At 1 the warm-up has a long rounded shoulder; at 4 it climbs nearly straight and bends
sharply (bare: 98% of the rise in 6.7 s vs 19.6 s). The price is the other end: a cold
body barely radiates, so night cooling drags. **So the Moon cheats:** with Moon on,
the ground radiates `MOON_NIGHT_LOSS` (7.5×) harder while the sun is down —
unnatural, on purpose — so a Moon night reaches **−250 °C** inside the short Moon day.
Daytime is untouched, so noon (144 °C) and all resting temperatures stay put. **The
boost is physics only, not drawn:** the IR arrow is drawn at `flowUp / surfLossBoost()`,
so at dusk it keeps narrowing with the ground's temperature instead of jumping to full
width (it used to sit at the arrow cap for ~1 s after dusk). `flowUp` keeps the boost
because `runEnergyAudit` reads it. Dev slider, second in the list. Cycles no longer centre exactly on half power, so
`restingAt()` goes through `radInv()` and `settleCycle()` runs RAD_POWER× longer.

**Opening a tab, loading the page, or picking Low/Medium/High starts cold**: surface and air at `START_C`
(−100 °C), at dawn, so the first thing you see is the planet warming up. Toggling
Earth/Moon still jumps to its resting state (half power + silent settle under
a cycle), exactly as the old model did, for the same reasons below.

---

# The Old tab (`old.html`) — previous model, frozen

Everything below documents `old.html`. Its UI was a None/Thin/Medium/Thick slider.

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
arrows of equal width would mean different things.

**Every rate is a temperature times a constant** — except the Sun's, which is flat,
because a star does not care how warm you are. So arrows narrow as things cool, and
that is the point:

    ground → space  =  groundWindowK() × tGround
    air    → space  =  airSpaceK()     × tAir
    ground ↔ air    =  kGA × (tGround − tAir)

**The range is deliberately huge** (3px to 78px). An earlier pass ran 7–34px, which
made a tenfold drop in flow a threefold change in width — true, and nearly invisible.
Watching a bare planet cool, the arrow went 34px → 11px and read as "still going". The
same cooling now runs 75px → 15px and reads as the thing shutting off, which is what
it is.

**The cap must never be reached**, so `ARROW_PER_UNIT` is not chosen freely — it is
pinned to `SUN_POWER`. Width stops being the rate the moment two different flows draw
the same pixels, and the largest flow the model can produce *is* `SUN_POWER`, because
at rest every joule the Sun delivers is leaving again through one pipe or another. It
currently clips above 1050 against a Sun of 1000.

`ELBOW_R` is a *centreline* radius, so it has to clear half the widest shaft: at 26 a
78px arrow had a negative inner-edge radius and folded in on itself.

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

## The window, and why the night-time reversal needs it

With the direct path shut, the ground's only exit is the air, and **a body whose only
exit is into another body cannot get colder than it**:

    dTg/dt = −(k/Cg)(Tg − Ta)

At the instant `Tg == Ta` the ground's rate of change is exactly zero while the air is
still losing to space, so the air falls away beneath it. They touch and never cross.
Measured over 600 s of night at every notch, `min(Tg − Ta)` is exactly 0. So the
ground↔air arrow can never reverse and **the air never warms the ground at night** —
which it does in reality, by exactly the mechanism this model had closed.

So there is a **UI toggle**: *Ground can radiate past the air*. It opens a second,
narrow route out of the ground that stays open with air above it. It is in the UI
rather than in dev because both readings are worth teaching, and it defaults **off**,
which is the one-arrow model.

### The reversal is a capacity race, and that is the lesson

It happens only where the ground can cool faster than the air, per unit of what each
can hold:

    GROUND_WINDOW × K_GROUND_SPACE / C_GROUND  >  airSpaceK() / capAir()

A thick atmosphere holds a lot and sheds it slowly, so it wins that comparison easily;
a thin one has little capacity and loses fast, so it cannot. At the shipped constants
`GROUND_WINDOW` of **0.34** reverses at Medium and Thick but not at Thin, which is the
honest version of the lesson: *a thick blanket gives warmth back overnight and a thin
one has none to give.*

The band is narrow at both ends and **the thresholds move whenever the rates do**, so
re-measure after any retune. Too low and the crossing is a hair — at one setting
Medium crossed by 0.11°, and an arrow that flips by that much and then sits nearly
idle does not read as a reversal at all. Too high and the window swamps the greenhouse
effect: at 0.5, Thin once came out *colder than bare rock*.

### Opening the window costs daytime warmth, and it should

| | None | Thin | Medium | Thick |
| --- | --- | --- | --- | --- |
| window shut, day ground | 100° | 200° | 200° | 200° |
| window open, day ground | 100° | 119° | 119° | 119° |
| window open, reverses at night? | — | no | no | yes |

A planet with a leak holds less heat; that is not a bug to tune away. With the slope
at 0 the reversal now only reaches **Thick** — the race is unchanged, but the air no
longer radiates more slowly when thick, so it keeps more of its own advantage and
Medium falls back on the wrong side of the line.

### Drawing it behind the air

The direct route is drawn **before the containers**, so the air box covers it where
they overlap: it leaves the ground, vanishes into the atmosphere, and re-emerges above
it. That is the whole claim the window makes, in one picture.

For this to read, the containers are **fully opaque** — solid objects, not tinted
glass. At 0.88 and 0.9 the arrow showed faintly through both the empty part and the
fill, which looks like a rendering accident rather than depth.

## The day/night cycle, and why day length is the other half

A planet's swing is not set by its atmosphere alone. It is set by **how the length of
its day compares with how long it takes to heat and cool.** Long enough in the dark
and it reaches the bottom whatever it is made of; short enough and it never gets near.

That is the Moon. Its day is 29.5 Earth days, so each face has a fortnight to come to
rest in the sun and another to come to rest in the dark — and with nothing to hold
heat, it gets all the way to both ends. Earth, with a 24-hour day and an ocean and an
atmosphere, never gets close to either.

So the toggle is a **real ratio**: `CYCLE_MONTH = CYCLE_24H × 29.5`, not a label.

### Starting a cycle has to land on the cycle's own resting state

Switching the cycle on used to leave the planet at its **full-daylight** resting state
and then give it sun only half the time, so it spent minutes sliding down to a new
mean. At Thick the time constant is ~110 s: what you saw was not an oscillation about
a steady average but a long downward trend with a ripple on it.

Two things fix it, and **both are needed**:

1. **Land on half power.** Under a cycle the sun is on half the time, and every flux
   in the model is linear in temperature, so the time-average of the response to a
   square wave is exactly the response to the average input. `SUN_POWER / 2` is the
   true centre of the oscillation, not an approximation of it.

2. **Then settle it silently.** Landing on the mean is still wrong, because the cyclic
   resting state *at dawn* is the oscillation's **minimum**, not its mean — start at
   the mean and the whole first cycle runs hot by roughly the amplitude. That measured
   as 6–10° of drift. For one body that minimum has a closed form; for two coupled
   bodies it does not, so `settleCycle()` just runs the cycle for eight time constants
   (rounded up to whole cycles, so it ends at daybreak) and hands over.

`settleCycle()` must integrate at **the same step size as the live loop**. At 0.02
against the loop's 0.01 it landed somewhere explicit Euler then walked away from, worth
a last half-degree of drift.

Result: ≤0.05° of drift over thirty cycles, at a cost of ~2 ms when a control is
touched. **If a change ever makes the average trend again, check these three things in
this order.**

### The matrix this produces

Ground temperature over a settled cycle. Settling must be measured against the
*thermal time constant*, not a fixed number of cycles — at Thick that constant is
~110 s against a 2.7 s day, and an early measurement that settled for ten cycles
reported a Thick planet 36° colder than it really runs.

| | noon | midnight | **swing** | mean |
| --- | --- | --- | --- | --- |
| **None + month — the Moon** | **98** | **2** | **96** | 50 |
| Thin + month | 80 | 30 | 50 | 55 |
| Medium + month | 72 | 38 | 34 | 55 |
| Thick + month | 68 | 42 | 26 | 55 |
| None + 24 h | 53 | 47 | 7 | 50 |
| any air + 24 h | 58 | 52 | 6 | 55 |

**Every mean is 50–55. Only the swing moves** — by a factor of sixteen. The bare
planet under a long day is both the hottest noon and the coldest midnight of anything
on the table, which is exactly the Moon's +120 °C / −170 °C.

### `K_GROUND_AIR` has to be wide, and that is not cosmetic

The gap between ground and air is `SUN_POWER / K_GROUND_AIR`. At 10 that gap was
**100** — an atmosphere *doubled* the resting temperature, which handed the air twice
the range to swing through, and under a month-long day a thin atmosphere then swung
**more** than a bare planet (110 against 96). Exactly backwards from the point.

At 100 the gap is 10, every planet rests at about the same temperature, and the only
thing an atmosphere changes is how fast it gets there. If a retune makes the Moon stop
being the extreme case, this is the first constant to check.

## Thickness changes TIMING, not temperature — and that is the point

**Two separate effects live here, and only one is earned by the model.**

*Earned: air makes the ground hotter.* At equilibrium the ground must push the whole
budget through a finite pipe into the air, and a pipe only carries flow when its ends
differ. Adding air inserts a **resistance in series**, so the upstream end runs hotter
— 100° bare, 200° with any atmosphere at all. That is a real blanket, honestly
derived. A blanket makes no heat; it makes your skin run hotter by sitting between you
and the sink.

*Earned: thicker air is more stable.* Night half-life 7 s → 19 → 25 → 32, purely from
capacity.

*NOT earned: thicker air is hotter.* That came entirely from `K_AIR_SPACE_SLOPE`, a
hand-placed assumption that a thicker atmosphere is a longer way out — which is
optical depth, which is the greenhouse effect wearing different clothes. **This sim
says it is not doing greenhouse, so it must not smuggle it in through a constant.**
The slope ships at **0**, and the slider stays only for exploring.

`airContact()` went flat for the same reason. It used to ramp (`min(1, thick × 2.5)`),
which made the exchange pipe narrower at Thin, so it needed a bigger gap to carry the
same budget — and the ground came out *hotter at Thin than at Thick*. A thin shell
still touches the whole ground; what differs between atmospheres is how much the air
can **hold**, not how well it touches.

With both gone — and with `K_GROUND_AIR` wide — every planet rests at about the same
temperature, and only its *timing* differs. That is the sim. See the matrix above.

### The direct pipe is all-or-nothing

Blocking used to be gradual — the ground kept radiating directly in proportion to how
little air there was. That is the softer and arguably truer model, and it was dropped
because a route that is half open is a route the diagram has to keep drawing at half
width. **"The air intercepts it" is worth being able to watch happen in one step**, so
the arrow is there at None and gone at Thin, and that single comparison is what the
notches exist to make.

Keep `K_AIR_SPACE` at or below `K_GROUND_SPACE`, or an atmosphere will *cool* the
planet rather than warm it.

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

**The graph clears whenever the planet changes** — a notch, or the window toggle.
What came before is a different planet's history, and leaving it on screen invites
reading the step between them as something that happened rather than as a change of
subject.

**Neither has numbers on it**, for the reason the containers don't.

**The thermometer's fluid is red, and it is the only coloured thing left** on the
stage. The containers gave up colour because they were already saying temperature
with height; a thermometer says it with height *alone*, so the colour is free — and
red is what a thermometer is, which saves a label.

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

See the day/night matrix above — that is the table the sim exists for. Held still
(no cycle), the ground rests at 100° bare and 110° under any atmosphere.

### Everything scales together — these are not four independent sliders

Three constants are *pinned* to the others and have to move when they do:

| if you change | this must follow | or |
| --- | --- | --- |
| `SUN_POWER` | `ARROW_PER_UNIT` | arrows clip and width stops meaning the rate |
| any rate, or `SUN_POWER` | `T_SCALE` | the hottest state pins against the ceiling |
| `K_GROUND_SPACE` | `K_AIR_SPACE` (keep it lower) | an atmosphere *cools* the planet |

All three bit during one retune. Setting the Sun to 1000 and the rates to 10 took
`T_SCALE` from 90 to 340 in two steps — at 120 the Thick state settled at 131.6° and
sat flat against the top — and `ARROW_PER_UNIT` from 0.115 to 0.0714, because the
largest flow the model can produce *is* `SUN_POWER`: at rest every joule the Sun
delivers is leaving again through one pipe or another.

**The night half-life is the headline**, not the day temperature. A bare planet loses
half its warmth in under four seconds; a blanketed one takes twenty-two. That ratio is
the stability the title is talking about, and it comes from the air bucket being
*wide* — not from any trick with radiation.

`T_SCALE` (340) is the top of every container, the thermometer and the graph, and it
is **headroom, not a maximum the model approaches**. A reading looks clipped long
before it actually clips: at 90 the then-hottest state filled 91% of its container and
read as pinned against the ceiling. The hottest state now (Thick, window shut, 276°)
sits at 81%.

It is **not independent** — it has to clear roughly `SUN_POWER / (K_AIR_SPACE −
K_AIR_SPACE_SLOPE)`, so it moves whenever the Sun or the exhaust rates do. `fillFrac`
clamps, so getting this wrong doesn't error, it just quietly pins the fills.

## Dev panel

Type **dev** anywhere on the page. Transfer rates first, because they are what gets
tuned against the behaviour; bucket sizes second.
