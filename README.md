# Atmosphere

A small sim of the greenhouse effect: plain HTML + JS, no build, no dependencies.
Open `index.html` in a browser. Deployed to GitHub Pages from `main`.

## What each file is for

| file | for | touches the page? |
| --- | --- | --- |
| `knobs.js` | **The numbers to change.** Nothing else. | no |
| `model.js` | The physics: rates, state, `tick(dt)`, `changePlanet()`, °C conversion, console checks. | no — lift it out with `knobs.js` |
| `photons.js` | **Optional.** The photons that travel along every arrow. Swap in your own art here (see below). Delete its `<script>` line and the arrows draw plain. | canvas only |
| `thermometer.js` | **Optional.** Draws the thermometer, reading `atmosphere.surfaceFill`. Delete its `<script>` line to remove it; the stage narrows to match. | canvas only |
| `view.js` | Draws the model on the canvas: layout, arrows, containers. Reads the model, never changes it. | canvas only |
| `app.js` | Buttons and checkbox, the frame loop, `window.atmosphere`. Starts the sim. | yes |
| `index.html` | Page markup; loads the scripts in order. | — |
| `style.css` | Page styling. | — |

Scripts are plain `<script>` tags sharing globals, so **load order matters**:
knobs → model → photons → thermometer → view → app.

## The key numbers (`knobs.js`)

Edit, save, reload.

| what | constant | as shipped |
| --- | --- | --- |
| Starting temperature (load, tab, level) | `START_C` | −100 °C |
| How cold a Moon night gets | `MOON_NIGHT_LOSS` | 7.5 → about −250 °C |
| Width of the red arrow off the ground | `GROUND_ARROW_WIDTH` | 1 (true to scale) |
| Moon day + night length | `MOON_DAY` | 24 s |
| Earth day + night length | `EARTH_DAY` | 10 s |
| Is the sun on at the start | `SUN_STARTS_ON` | true |

Where a planet settles is not a knob. It follows from the rates at the top of
`model.js` (`SUN_POWER`, `K_SURF`, `AIR_LEVELS`); `knobs.js` lists the results.

## Reading the live values (`window.atmosphere`, in `app.js`)

| property | meaning |
| --- | --- |
| `surfaceC` | surface temperature now, °C (unrounded) |
| `airC` | air temperature now, °C (`null` with no atmosphere) |
| `surfaceFill` | **how full the ground box is drawn, 0–1 — the level for any thermometer** |
| `airFill` | same for the air box (0 with no air) |
| `fillForC(c)` | where `c` °C sits on that 0–1 scale, for tick marks |
| `emptyC` / `fullC` | the °C at fill 0 (−273) and fill 1 (≈294); the scale is linear between |
| `groundArrowWidth` | red arrow off the ground, stage px (0 = not drawn) |
| `sunOn` | is the sun shining; **set it** to turn the sun on/off (ignored while a day/night cycle runs) |
| `dayLength` | seconds per day + night for this tab's checkbox |
| `cycleOn` | is the Moon/Earth cycle running |

**Lining up another thermometer:** set its level from `atmosphere.surfaceFill`
and place its ticks at `atmosphere.fillForC(°C)`. That is exactly what the ground
box and `thermometer.js` use, so all three agree. (In model units the fill is
`T / T_SCALE`, with `T_SCALE = 134` in `model.js`.)

**Using your own photons:** `view.js` calls `PHOTONS.draw(x, y, angle, kind, width)`
once per photon per frame, where `kind` is `'sunlight'`, `'ir'` or `'window'` (IR
escaping through the air, drawn faint). Either set an image per kind,
`PHOTONS.images.ir = someImage`, which is drawn centred and rotated to the direction
of travel, `PHOTONS.imageSize` px across; or replace `PHOTONS.draw` with your own
function. `PHOTONS.spacing` and `PHOTONS.speed()` set how dense and how fast they
are.

## Driving the model without the page

`model.js` needs only `knobs.js`. Set `tab` (`'none'` or `'air'`), `level` (0–2),
`moonOn` / `earthOn` through `changePlanet(() => { ... }, cold)`, call
`tick(dt)` every frame, and read `tempSurface()` / `tempAir()` (model units; `toC()`
for °C) and the `flow*` variables (energy per second along each arrow).

**Console checks:** `runAtmosphereTests()` prints every planet's hi/lo/mean in °C;
`runEnergyAudit(seconds)` must show drift ≈ 0 (it reads ~1e−10).

## The model

Sunlight in (yellow), infrared out (red). Size = capacity, fill level = temperature.

- **No atmosphere** — one narrow ground box. It fills fast; its IR arrow widens
  until it matches the Sun. **Moon** checkbox: a long day/night cycle → huge swings.
- **Atmosphere** — air above the ground **catches** a share of the surface's IR; the
  rest escapes through a **window** (drawn behind the air box). The air radiates a
  share **down** and the rest to space. **Low / Medium / High** raise catch
  (0.15/0.25/0.33), down (0.60/0.62/0.66) and capacity. **Earth** checkbox: adds
  **oceans** joined to the ground (one shared level) and a short day/night cycle.
  This is the greenhouse effect.
- The thermometer reads the **surface**, with tick marks and no numbers.

Resting surface temperature: `SUN / (K_SURF × (1 − catch × down))`. Keep
`catch × down` under ~0.22, or High runs past `T_SCALE` (the full mark) and the fills
clip. The window is what lets "down > up" hold without that happening.

The air's radiating rate is pinned to `catch × K_SURF` (`airK()`), so air and ground
rest at the same temperature. From cold the ground leads and the air follows. That
lag (18–30 s) is set by the air's capacity.

Heat loss goes as `rad(T) = Tref·(T/Tref)^RAD_POWER` (power 2). Resting temperatures
don't depend on the power, only the shape of the warm-up curve does. Because a cold
body barely radiates, a Moon night would never get cold in a short day, so the Moon
radiates `MOON_NIGHT_LOSS`× harder after dusk. That boost is **physics only**: the
red arrow is drawn without it, so at dusk it keeps narrowing instead of jumping wider.
`flowUp` keeps the boost, because the energy audit reads it (`groundArrowRate()` in view.js divides it out).

**°C is a calibration, not physics:** `°C = 4.23 × T − 273`. An empty box is
absolute zero, bare rock in steady sun is 150 °C, and the full mark is 294 °C.

## Drawing rules

- **Width is the rate**, on one scale for every arrow, pinned so the largest flow
  never hits the cap. `ARROW_THICKNESS` (1.6) multiplies every shaft; above ~1.75
  the sunlight elbow folds.
- Exceptions, drawing only: `SUN_WING` (sunlight head), `DOWN_BOOST` (the down arrow
  grows 1×/1.5×/2× with the amount of air), `WINDOW_WIDTH_SCALE` (the window is
  scaffolding, thin and dark; don't teach from it), and `GROUND_ARROW_WIDTH`.
- An arrow carrying nothing is not drawn. At night there is no sunlight arrow and
  no SUNLIGHT label.
- One quantity, one encoding: containers say temperature with fill height only. No
  colour, no numbers.

## Behaviour to keep

- **A tab, a level, or page load starts cold** (`START_C`, at dawn), so you watch
  the planet warm up.
- **Ticking Moon/Earth jumps to the cycle's settled state.** It lands on the
  half-power resting state, then `settleCycle()` runs the cycle silently (at the
  live step size, 0.01) and hands over at dawn. Without that, the first minutes are
  a drift, not an oscillation.
- **Layout landmarks don't move.** The level picker hides in place on No atmosphere,
  and the checkbox keeps its slot (named Moon or Earth). Buttons are sized for
  their widest label.
- Day lengths are **not to scale** (the real Moon day is 29.5 Earth days); the
  comparison is the point.

### Measured (`runAtmosphereTests()`, °C)

| | hi | lo | mean |
| --- | --- | --- | --- |
| None, steady sun | 150 | 150 | 150 |
| None + Moon | 144 | −251 | −83 |
| Low / Medium / High, steady sun | 192 / 228 / 268 | | |
| Low / Medium / High + Earth | 90 / 115 / 143 | 21 / 46 / 74 | 55 / 80 / 109 |

Air level doesn't change the Earth swing: within a 10 s day the air barely moves.
Air raises the mean; the oceans and the short day set the swing.
