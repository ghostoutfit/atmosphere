# Atmosphere

One file, `index.html`: no build, no dependencies, deployed to GitHub Pages from
`main` at `/`. Two state variables (`surfaceE`, `airE`) and a handful of rates.
**Keep it small.** (The previous model, `old.html`, was removed; it is in git history.)

## The key numbers

They sit together in the **KNOBS** block at the top of the script. To change one,
edit it there, save, and reload. There is no dev panel.

| what | constant | as shipped |
| --- | --- | --- |
| Starting temperature (load, tab, level) | `START_C` | −100 °C |
| How cold a Moon night gets | `MOON_NIGHT_LOSS` | 7.5 → about −250 °C |
| Width of the red arrow off the ground | `GROUND_ARROW_WIDTH` | 1 (true to scale) |
| Moon day + night length | `MOON_DAY` | 24 s |
| Earth day + night length | `EARTH_DAY` | 10 s |
| Is the sun on | `sunOn` (state) | the button, or the cycle under Moon/Earth |

Where a planet settles is not a knob. It follows from the **RATES** (`SUN_POWER`,
`K_SURF`, `AIR_LEVELS`), and the comment under KNOBS lists the results.

**Reading the values live:** `window.atmosphere` provides `surfaceC` and `airC`
(°C, unrounded), `groundArrowWidth` (stage px, 0 when not drawn), `sunOn`
(get/set; setting it is ignored while a day/night cycle runs), `dayLength` and
`cycleOn`.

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
`flowUp` keeps the boost, because the energy audit reads it.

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
