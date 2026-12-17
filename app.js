/* ============================================================================
   APP -- wires the page together: the buttons and checkbox, the frame loop,
   and window.atmosphere for anything outside that wants the live values.
   Loads last; starts the sim at the bottom.
   ========================================================================= */

/* ============================================================================
   CONTROLS
   ========================================================================= */

const sunBtn     = document.getElementById('sunBtn');
const tabBtns    = document.querySelectorAll('button.tab');
const lvlBtns    = document.querySelectorAll('button.lvl');
const levelBlock = document.getElementById('levelBlock');
const planetChk  = document.getElementById('planetChk');
const planetName = document.getElementById('planetName');

sunBtn.addEventListener('click', () => setSun(!sunOn));

/* Says what pressing it DOES; under a cycle it just reports. */
let btnWas = null;
function syncSunBtn() {
  const cyc = cycleOn();
  const want = cyc ? (sunOn ? 'DAYTIME' : 'NIGHTTIME')
                   : (sunOn ? 'SWITCH TO NIGHTTIME' : 'SWITCH TO DAYTIME');
  if (want + cyc === btnWas) return;
  btnWas = want + cyc;
  sunBtn.textContent = want;
  sunBtn.classList.toggle('off', !sunOn);
  sunBtn.classList.toggle('readonly', cyc);
}

/* One control row for both tabs. The level picker is hidden IN PLACE on No
   atmosphere, so nothing else moves. The checkbox keeps its slot and changes
   its name: Moon on the bare tab, Earth on the atmosphere tab. */
function syncControls() {
  tabBtns.forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  lvlBtns.forEach(b => b.classList.toggle('on', +b.dataset.level === level));
  levelBlock.classList.toggle('hidden', tab !== 'air');
  planetName.textContent = tab === 'none' ? 'Moon' : 'Earth';
  planetChk.checked = tab === 'none' ? moonOn : earthOn;
  btnWas = null; syncSunBtn();
}

tabBtns.forEach(b => b.addEventListener('click', () => {
  if (b.dataset.tab === tab) return;
  changePlanet(() => { tab = b.dataset.tab; }, true);
  syncControls();
}));
lvlBtns.forEach(b => b.addEventListener('click', () => {
  if (+b.dataset.level === level) return;
  changePlanet(() => { level = +b.dataset.level; }, true);
  syncControls();
}));
planetChk.addEventListener('change', () => {
  changePlanet(() => {
    if (tab === 'none') moonOn = planetChk.checked; else earthOn = planetChk.checked;
  });
  syncControls();
});

/* ============================================================================
   window.atmosphere -- the live values, for whatever embeds this.
       atmosphere.surfaceC          surface temperature now, °C
       atmosphere.airC              air temperature now, °C (null with no air)
       atmosphere.surfaceFill       how full the GROUND box is drawn, 0-1: the
                                    level for any thermometer (0 = -273 °C,
                                    1 = 294 °C, linear in °C)
       atmosphere.airFill           same for the AIR box (0 with no air)
       atmosphere.fillForC(c)       where c °C sits on that 0-1 scale (ticks)
       atmosphere.emptyC/fullC      the °C at fill 0 and fill 1
       atmosphere.groundArrowWidth  red arrow off the ground, stage px (0 = not drawn)
       atmosphere.sunOn             is the sun shining; set it to turn the sun
                                    on/off (ignored while a cycle runs)
       atmosphere.dayLength         seconds per day+night for this tab's
                                    checkbox (MOON_DAY or EARTH_DAY)
       atmosphere.cycleOn           is the Moon/Earth day/night cycle running
   Temperatures are unrounded; Math.round() them for display.
   ========================================================================= */

window.atmosphere = {
  get surfaceC()         { return toC(tempSurface()); },
  get airC()             { return hasAir() ? toC(tempAir()) : null; },
  get surfaceFill()      { return surfaceFill(); },
  get airFill()          { return airFill(); },
  fillForC,
  emptyC: C_OFFSET,
  fullC:  FULL_C,
  get groundArrowWidth() { return groundArrowWidth(); },
  get sunOn()            { return sunOn; },
  set sunOn(on)          { setSun(on); },
  get dayLength()        { return dayLength(); },
  get cycleOn()          { return cycleOn(); }
};

/* ============================================================================
   LOOP -- each frame: advance the model, then draw it.
   ========================================================================= */

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  tick(dt);
  syncSunBtn();
  draw(dt);
  requestAnimationFrame(frame);
}

changePlanet(() => {}, true);
syncControls();
requestAnimationFrame(frame);
