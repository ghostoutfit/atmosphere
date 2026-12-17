/* ============================================================================
   MODEL -- the physics. No drawing, no page: nothing here touches the DOM or
   the canvas, so this file can be lifted into another sim on its own (with
   knobs.js, which it reads).

   Energy arrives from the Sun as sunlight and leaves as infrared (IR). Each
   thing that holds energy has a CAPACITY, and

       temperature = energy / capacity

   NO ATMOSPHERE (tab 'none'). One store, the ground. Sunlight in at a constant
   rate; IR out at a rate that grows with temperature. The ground warms until
   its IR carries exactly what the Sun delivers, and rests there.
   Moon on: a long day/night cycle, so huge swings.

   ATMOSPHERE (tab 'air'). Air above the ground catches a share of the
   surface's IR (the rest escapes through a WINDOW). The air radiates in
   proportion to its own temperature; a share comes back DOWN to the surface,
   the rest goes to space. More air (Low / Medium / High) catches more, sends
   more down, holds more.
   Earth on: adds oceans (a big store joined to the ground, one shared
   temperature) and a short day/night cycle, so moderate swings.

   Two numbers of state: surfaceE (ground, plus oceans) and airE.

   Contents: RATES, STATE, STEP, CHANGING THE PLANET, TEMPERATURE SCALE, CHECKS.
   ========================================================================= */

/* ============================================================================
   RATES -- per second, per degree. Changing these moves every temperature.
   ========================================================================= */

const SUN_POWER = 1000;     // energy/second of sunlight. Not per degree: a star
                            // does not care how warm you are.

const K_SURF = 10;          // SURFACE -> up, as IR. Sets bare rock's resting
                            // temperature: SUN_POWER / K_SURF = 100 (= 150 °C).

/* HOW HEAT LOSS GROWS WITH TEMPERATURE. Every IR flow is rate x rad(T):
       1 = straight proportion (a long, rounded warm-up)
       4 = real radiation (climbs fast, bends sharply; cooling drags when cold)
   rad(T) = Tref * (T / Tref)^n, with Tref this planet's own resting
   temperature, so the power changes only the SHAPE of the curve, never where
   a planet rests. */
const RAD_POWER = 2;

/* The three amounts of air:
     catch  -- share of the surface's IR the air absorbs; the rest goes
               straight to space through the WINDOW
     down   -- share of the air's own IR that goes back down (over half)
     cap    -- the air's capacity
   Resting surface temperature: SUN = K_SURF * tS * (1 - catch * down),
   so catch * down sets it. Keep that product under ~0.22 or High runs past
   the top of the scale (T_SCALE). */
const AIR_LEVELS = [
  { name: 'Low',    catch: 0.15, down: 0.60, cap: 10 },
  { name: 'Medium', catch: 0.25, down: 0.62, cap: 20 },
  { name: 'High',   catch: 0.33, down: 0.66, cap: 33 }
];

/* ---- CAPACITIES ---- */
const C_GROUND = 50;          // the ground: small, fills quickly
const C_OCEAN  = 100;         // Earth's oceans, joined to the ground

/* AIR -> out, as IR, up and down. Pinned to the rate the air catches the
   surface's IR, so at rest the air and the ground sit at the same temperature.
   The air's only heat source is the ground, so warming from cold the ground
   leads and the air follows, closing the gap in 18-30 s. */
function airK() { return catchShare() * K_SURF; }

/* ============================================================================
   STATE
   ========================================================================= */

let tab      = 'air';       // 'none' | 'air'
let level    = 1;           // index into AIR_LEVELS
let moonOn   = false;       // No atmosphere tab: long day/night cycle
let earthOn  = false;       // Atmosphere tab: oceans + short day/night cycle
let sunOn    = SUN_STARTS_ON; // is the sun shining right now

let surfaceE = 0;
let airE     = 0;
let cyclePhase = 0;

/* The flows from the last step, energy per second. The drawing reads these. */
let flowSun = 0;            // sunlight onto the ground
let flowUp = 0;             // surface IR: to space (no air), or into the air
let flowWindow = 0;         // surface IR straight through the air to space
let flowDown = 0;           // air IR back down to the surface
let flowAirSpace = 0;       // air IR up to space

function hasAir()     { return tab === 'air'; }
function hasOcean()   { return hasAir() && earthOn; }
function cycleOn()    { return tab === 'none' ? moonOn : earthOn; }
function dayLength()  { return tab === 'none' ? MOON_DAY : EARTH_DAY; }
function catchShare() { return hasAir() ? AIR_LEVELS[level].catch : 0; }
function downShare()  { return hasAir() ? AIR_LEVELS[level].down  : 0; }
/* the share of the surface's IR that comes back to it: what sets the warming */
function returned()   { return catchShare() * downShare(); }

function capSurface() { return C_GROUND + (hasOcean() ? C_OCEAN : 0); }
function capAir()     { return hasAir() ? AIR_LEVELS[level].cap : 0; }
function tempSurface(){ return surfaceE / capSurface(); }
function tempAir()    { return hasAir() ? airE / capAir() : 0; }

/* Turns the sun on or off. Does nothing while a day/night cycle is running:
   the cycle owns the sun. */
function setSun(on) { if (!cycleOn()) sunOn = !!on; }

/* The Moon's night boost (MOON_NIGHT_LOSS). Physics only: the drawing divides
   it back out so the arrow doesn't jump wider at dusk. */
function surfLossBoost() { return (tab === 'none' && moonOn && !sunOn) ? MOON_NIGHT_LOSS : 1; }

/* ============================================================================
   STEP -- advance the model by dt seconds. Explicit Euler, substepped against
   the fastest time constant.
   ========================================================================= */

function radRef() { return SUN_POWER / (K_SURF * (1 - returned())); }
function rad(t, ref)    { return ref * Math.pow(Math.max(0, t) / ref, RAD_POWER); }
function radInv(r, ref) { return ref * Math.pow(Math.max(0, r) / ref, 1 / RAD_POWER); }
/* the steepest d(rad)/dT anywhere on the scale -- sets the substep count */
function radSlopeMax()  { return RAD_POWER * Math.pow(T_SCALE / radRef(), RAD_POWER - 1); }

/* Sun up for the first half of each cycle. */
function advanceCycle(dt) {
  if (!cycleOn()) return;
  const p = dayLength();
  cyclePhase = (cyclePhase + dt) % p;
  sunOn = cyclePhase < p / 2;
}

function step(dt) {
  const air = hasAir(), cat = catchShare(), dn = downShare();
  const cs = capSurface(), ca = capAir(), boost = surfLossBoost();
  const fastest = (K_SURF * boost / cs + (air ? 2 * airK() / ca : 0)) * radSlopeMax();
  const ref = radRef();
  const n = Math.max(1, Math.min(400, Math.ceil(dt * fastest / 0.1)));
  const h = dt / n;

  let fS = 0, fU = 0, fW = 0, fD = 0, fA = 0;
  for (let i = 0; i < n; i++) {
    const tS = surfaceE / cs;
    const tA = air ? airE / ca : 0;

    const sun    = sunOn ? SUN_POWER : 0;
    const ir     = K_SURF * boost * rad(tS, ref);        // surface IR, all of it
    const caught = air ? cat * ir : 0;                   // ... what the air absorbs
    const airOut = air ? airK() * rad(tA, ref) : 0;      // everything the air radiates
    const down   = dn * airOut;                          // ... the share that comes back

    surfaceE += (sun - ir + down) * h;
    if (air) airE += (caught - airOut) * h;
    if (surfaceE < 0) surfaceE = 0;
    if (airE < 0) airE = 0;

    fS += sun; fD += down; fA += airOut - down;
    if (air) { fU += caught; fW += ir - caught; } else fU += ir;
  }
  flowSun = fS / n; flowUp = fU / n; flowWindow = fW / n;
  flowDown = fD / n; flowAirSpace = fA / n;
}

/* One frame of the live sim: the clock, then the physics. */
function tick(dt) {
  advanceCycle(dt);
  step(dt);
}

/* ============================================================================
   CHANGING THE PLANET. Call changePlanet with a function that edits tab,
   level, moonOn or earthOn.

   A new tab or a new atmosphere (cold = true) starts at START_C at dawn, so
   the first thing you see is the planet warming up. Ticking Moon/Earth
   instead jumps straight to the planet's own day/night pattern: land on the
   half-power resting state (the centre of the swing), then run the cycle
   silently until it has settled, handing over at dawn. Unticking jumps to
   the steady-sun resting state.
   ========================================================================= */

/* Where this planet RESTS at a given sun power, solved rather than simulated:
       power = K_SURF * rad(tS) * (1 - catch * down),   tA = tS  */
function restingAt(power) {
  const tS = radInv(power / (K_SURF * (1 - returned())), radRef());
  return { s: tS, a: hasAir() ? tS : 0 };
}

function changePlanet(mutate, cold) {
  mutate();

  if (cold) {
    surfaceE = fromC(START_C) * capSurface();
    airE     = hasAir() ? fromC(START_C) * capAir() : 0;
    cyclePhase = 0;
    sunOn = cycleOn() || SUN_STARTS_ON;
    return;
  }

  if (!cycleOn()) sunOn = true;
  if (cycleOn()) cyclePhase = 0;
  const eq = cycleOn() ? restingAt(SUN_POWER / 2) : restingAt(SUN_POWER);
  surfaceE = eq.s * capSurface();
  airE     = hasAir() ? eq.a * capAir() : 0;
  settleCycle();
}

/* Runs at the live loop's step size, or explicit Euler lands somewhere the
   running sim then walks away from. Above power 1 a cold planet responds
   slowly, so the settle is RAD_POWER times the linear time constant. */
function settleCycle() {
  if (!cycleOn()) return;
  const p = dayLength();
  const tau = (capSurface() / (K_SURF * (1 - returned())) + (hasAir() ? capAir() / airK() : 0)) * RAD_POWER;
  const cycles = Math.min(600, Math.max(1, Math.ceil(8 * tau / p)));
  const h = 0.01, N = Math.max(1, Math.round(p / h));
  cyclePhase = 0; sunOn = true;
  for (let c = 0; c < cycles; c++) for (let i = 0; i < N; i++) tick(h);
  cyclePhase = 0; sunOn = true;
}

/* ============================================================================
   TEMPERATURE SCALE. The model's temperatures are arbitrary units; °C maps
   them linearly: zero energy is absolute zero (-273 °C) and bare rock in
   steady sun (100 units) is 150 °C.
   ========================================================================= */

const C_PER_UNIT = 4.23;
const C_OFFSET   = -273;
function toC(t)   { return t * C_PER_UNIT + C_OFFSET; }
function fromC(c) { return (c - C_OFFSET) / C_PER_UNIT; }

/* THE TOP OF THE SCALE: a container drawn full. Bare rock in steady sun (100)
   is 3/4 of it; High (128) sits just under it. Retune the rates and this has
   to move with them. 134 units = 294 °C. */
const T_SCALE = 134;
function fillFrac(t) { return Math.max(0, Math.min(1, t / T_SCALE)); }

/* HOW FULL A CONTAINER IS DRAWN, 0 = empty to 1 = full: the "depth" of its
   fill. The containers draw exactly this, so ANY thermometer that reads it
   lines up with them. Empty = -273 °C, full = FULL_C (294 °C). */
function surfaceFill() { return fillFrac(tempSurface()); }
function airFill()     { return hasAir() ? fillFrac(tempAir()) : 0; }
/* Where a temperature in °C sits on that same 0-1 scale (for tick marks). */
function fillForC(c)   { return fillFrac(fromC(c)); }
const FULL_C = toC(T_SCALE);

/* ============================================================================
   CHECKS -- run from the browser console.
   ========================================================================= */

/* Every planet the two tabs can make: where it rests in steady sun, and the
   swing it settles into under its cycle. Measured by running the real model,
   in °C. */
window.runAtmosphereTests = function () {
  const save = { tab, level, moonOn, earthOn, surfaceE, airE, sunOn, cyclePhase };
  const rows = [];
  const configs = [{ tab: 'none', level: 0, name: 'None' }]
    .concat(AIR_LEVELS.map((l, i) => ({ tab: 'air', level: i, name: l.name })));

  for (const c of configs) {
    for (const cyc of [false, true]) {
      tab = c.tab; level = c.level;
      moonOn = earthOn = cyc;
      sunOn = true; cyclePhase = 0;
      const eq = cyc ? restingAt(SUN_POWER / 2) : restingAt(SUN_POWER);
      surfaceE = eq.s * capSurface(); airE = eq.a * capAir();
      settleCycle();

      let hi = -1e9, lo = 1e9, sum = 0, k = 0;
      const N = Math.round((cyc ? dayLength() : 20) / 0.01);
      for (let i = 0; i < N; i++) {
        tick(0.01);
        const t = tempSurface();
        hi = Math.max(hi, t); lo = Math.min(lo, t); sum += t; k++;
      }
      rows.push({
        planet: c.name + (cyc ? (c.tab === 'none' ? ' + Moon' : ' + Earth') : ''),
        'day (s)': cyc ? dayLength() : '—',
        'hi °C': Math.round(toC(hi)), 'lo °C': Math.round(toC(lo)),
        'mean °C': Math.round(toC(sum / k)),
        'fill hi %': Math.round(100 * fillFrac(hi))
      });
    }
  }
  tab = save.tab; level = save.level; moonOn = save.moonOn; earthOn = save.earthOn;
  surfaceE = save.surfaceE; airE = save.airE; sunOn = save.sunOn; cyclePhase = save.cyclePhase;

  console.log('MOON_DAY', MOON_DAY, '| EARTH_DAY', EARTH_DAY, '| MOON_NIGHT_LOSS', MOON_NIGHT_LOSS,
              '| SUN', SUN_POWER, '| K_SURF', K_SURF, '| RAD_POWER', RAD_POWER,
              '| catch', AIR_LEVELS.map(l => l.catch).join('/'), '| down', AIR_LEVELS.map(l => l.down).join('/'),
              '| C_GROUND', C_GROUND, '| C_OCEAN', C_OCEAN, '| air cap', AIR_LEVELS.map(l => l.cap).join('/'));
  console.table(rows);
  return rows;
};

/* Sun in minus space out must equal the change in stored energy. */
window.runEnergyAudit = function (seconds) {
  const secs = seconds || 30;
  const save = { s: surfaceE, a: airE };
  let inSun = 0, out = 0;
  const before = surfaceE + airE, h = 0.01;
  for (let i = 0; i < secs / h; i++) { step(h); inSun += flowSun * h; out += (hasAir() ? flowAirSpace + flowWindow : flowUp) * h; }
  const after = surfaceE + airE, drift = after - (before + inSun - out);
  console.table([{ seconds: secs, start: +before.toFixed(3), end: +after.toFixed(3),
                   'sun in': +inSun.toFixed(3), 'space out': +out.toFixed(3), drift: +drift.toFixed(6) }]);
  surfaceE = save.s; airE = save.a;
  return drift;
};
