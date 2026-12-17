/* ============================================================================
   KNOBS -- the numbers to change. Edit here, save, reload.
   Nothing else in this file. To read the live values while it runs, see
   window.atmosphere in app.js.
   ========================================================================= */

/* ---- TEMPERATURE (°C) ---------------------------------------------------- */

const START_C = -100;         // Where the planet starts, cold, at dawn: on page
                              // load, on switching tab, on picking Low/Medium/High.

const MOON_NIGHT_LOSS = 7.5;  // How cold a Moon night gets. After dusk the Moon's
                              // ground radiates this many times harder than the
                              // physics says (on purpose), so its night reaches
                              // about -250 °C within the short Moon day.
                              // Higher = colder nights. Daytime is untouched.

/* Where each planet SETTLES is not a single knob: it follows from the rates in
   model.js. As shipped, in steady sun:
       bare 150 °C   Low 192 °C   Medium 228 °C   High 268 °C
   and under a cycle (runAtmosphereTests() in the console prints these):
       Moon 144 / -251 °C        Earth Low/Med/High  90/21  115/46  143/74 °C */

/* ---- THE RED ARROW OFF THE GROUND ------------------------------------------ */

const GROUND_ARROW_WIDTH = 1; // Width multiplier for the red IR arrow leaving the
                              // ground: straight to space with no atmosphere, up
                              // into the air with one. 1 = true to scale (same
                              // scale as the sunlight arrow). 1.5 = half again as
                              // wide. Drawing only; the physics is untouched.

/* ---- DAY AND NIGHT --------------------------------------------------------- */

/* Seconds for one full day + night; the sun is up for the first half.
   Not to scale: the real Moon day is 29.5 Earth days. */
const MOON_DAY  = 24;         // Moon checkbox  (No atmosphere tab)
const EARTH_DAY = 10;         // Earth checkbox (Atmosphere tab)

/* ---- SUN ON / OFF ---------------------------------------------------------- */

const SUN_STARTS_ON = true;   // Is the sun on at the start (page load, new tab,
                              // new level). After that the button flips it; with
                              // Moon or Earth ticked the day/night cycle drives
                              // it. The live value is sunOn in model.js, or
                              // atmosphere.sunOn from outside.
