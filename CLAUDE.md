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
| a bucket's **width** | its heat capacity |
| its **fill height** | its temperature |
| the **shaded area** | its energy |

    temperature = energy / capacity          (height = area / width)

Two buckets at the same height hold wildly different *amounts* at the same
*temperature* — which is exactly why a thick atmosphere makes a night less cold
without making the day less bright. "They exchange until they are at the same
temperature" is then literally what the picture does: connected vessels level off,
and they level off at the same **height**, not the same amount.

## The buckets stand side by side, and that is not a diagram

Stacked the way the sky really is — air above ground — the two buckets would have had
different pixel heights, so the same temperature would have drawn at two different
heights and "they level off" would have been invisible. Side by side on one baseline,
with one height-per-degree axis drawn down the left, the claim is something the
picture backs up rather than something the caption asserts.

The cost is that the scene is no longer a cross-section of a planet. **That trade is
intentional. This is a dashboard, not a diagram.** Do not "fix" it by stacking them.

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

## The colour ramp goes through cream, not green

Both obvious shortcuts go green in the middle. A straight line in RGB from blue to
yellow passes through a muddy grey-green; sweeping hue from 205 to 12 passes through
120, which is green at full saturation — a 50° planet came out the colour of a lawn.
`T_STOPS` picks the midpoints by hand and goes through a **pale warm cream**, which is
what a real thermal scale does and what nothing mistakes for a temperature it isn't.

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

Nothing reaches the top of the 90° scale, which is why the readouts can sit inside the
buckets' always-empty tops. Above the buckets they sat exactly where the two space
pipes leave, and a number with a pipe running through it is not a readout.

## Dev panel

Type **dev** anywhere on the page. Transfer rates first, because they are what gets
tuned against the behaviour; bucket sizes second.
