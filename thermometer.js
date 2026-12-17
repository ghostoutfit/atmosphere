/* ============================================================================
   THERMOMETER -- optional. Reads the SURFACE (ground, and oceans at the same
   level), by its level like the containers: tick marks, no numbers.

   TO REMOVE IT: delete its <script> line in index.html. Nothing else refers
   to it by name; view.js draws it only when this file is loaded, and narrows
   the stage to close the gap it leaves.

   ITS LEVEL: atmosphere.surfaceFill, 0 (empty, -273 °C) to 1 (full, 294 °C)
   -- the same number the GROUND box is filled to. Ticks go at
   atmosphere.fillForC(°C). Another thermometer reading those two lines up
   with the containers exactly.

   Loads before view.js (so view.js can see it), but only uses view.js's
   helpers (ctx, roundRect, label, SHELL_COLOR) when it draws.
   ========================================================================= */

const THERMOMETER = {
  stageW: 180,          // how much wider the stage is with the thermometer
  x:     1060,          // centre of the tube, stage px
  top:    250,          // top of the tube
  bulb:   900,          // centre of the bulb
  r:       48,          // bulb radius
  fluid: 'rgb(230,52,40)',
  ticksC: [-250, -200, -150, -100, -50, 0, 50, 100, 150, 200, 250],   // longer every 100

  draw() {
    const x = this.x, top = this.top, by = this.bulb, r = this.r;
    const tubeW = 34, tubeBot = by - r * 0.3, tubeTop = top + tubeW / 2;
    const f = atmosphere.surfaceFill;

    // the glass
    ctx.beginPath();
    ctx.moveTo(x - tubeW / 2, tubeBot);
    ctx.lineTo(x - tubeW / 2, tubeTop);
    ctx.arc(x, tubeTop, tubeW / 2, Math.PI, 0);
    ctx.lineTo(x + tubeW / 2, tubeBot);
    ctx.strokeStyle = SHELL_COLOR; ctx.lineWidth = 4;
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, by, r, 0, 6.2832);
    ctx.fill(); ctx.stroke();

    // the fluid
    const colTop = tubeBot - (tubeBot - tubeTop) * f;
    ctx.fillStyle = this.fluid;
    ctx.beginPath(); ctx.arc(x, by, r - 7, 0, 6.2832); ctx.fill();
    roundRect(x - tubeW / 2 + 7, colTop, tubeW - 14, tubeBot - colTop + 10, (tubeW - 14) / 2);
    ctx.fill();

    // the ticks
    ctx.lineWidth = 3;
    for (const c of this.ticksC) {
      const y = tubeBot - (tubeBot - tubeTop) * atmosphere.fillForC(c);
      const long = c % 100 === 0;
      ctx.beginPath();
      ctx.moveTo(x + tubeW / 2 + 8, y);
      ctx.lineTo(x + tubeW / 2 + (long ? 30 : 18), y);
      ctx.strokeStyle = 'rgba(255,255,255,' + (long ? 0.38 : 0.22) + ')';
      ctx.stroke();
    }

    label('SURFACE', x, by + r + 44, 20, 'rgba(160,172,210,0.8)');
  }
};
