/* ============================================================================
   VIEW -- draws the model onto the canvas. Reads the model (temperatures,
   flows, which tab); never changes it. Call draw() once per frame.

   Size = capacity, fill level = temperature. Yellow = sunlight, red = IR.
   The stage is authored at 1000x1040 stage px and scaled by CSS; the
   thermometer (thermometer.js, optional) adds its own strip on the right.

   Contents: LAYOUT, COLOURS, ARROWS, CONTAINERS, draw().
   ========================================================================= */

const HAS_THERMOMETER = typeof THERMOMETER !== 'undefined';
const HAS_PHOTONS     = typeof PHOTONS !== 'undefined';
const cv  = document.getElementById('stage');
cv.width  = 1000 + (HAS_THERMOMETER ? THERMOMETER.stageW : 0);
cv.height = 1040;
const ctx = cv.getContext('2d');
const W = cv.width, H = cv.height;

/* ============================================================================
   LAYOUT (stage pixels)
   ========================================================================= */

const SCENE = {
  left:      300,
  groundW:   220,       // narrow: fills fast, but fits three arrows
  gap:        10,
  airBot:    650,       // the air sits here and grows UPWARD with its capacity
  airPxPerCap: 6,
  groundTop: 830,
  groundBot: 950,
  sunX:      150,
  sunlightY: 200,       // where the sunlight arrow starts; its label sits above
  skyY:      140
};

/* The air is TWICE the ground's width, Earth or not. Its right half hangs
   over the empty space where the oceans slot in with Earth on, so the
   oceans fill exactly what is left under it. */
const AIR_W   = 2 * SCENE.groundW;
const OCEAN_W = AIR_W - SCENE.groundW - SCENE.gap;   // Earth only
function airH()     { return hasAir() ? Math.min(300, AIR_LEVELS[level].cap * SCENE.airPxPerCap) : 0; }

/* ARROW COLUMNS over the ground, left to right: the window, the air's IR
   down, the surface's IR up. With Earth the up arrow rises from the border
   between ground and oceans (one shared level), and the oceans get their own
   down arrow. */
const WINDOW_X = SCENE.left + 25;
function upX()   { return hasOcean() ? SCENE.left + SCENE.groundW + SCENE.gap / 2 : SCENE.left + 190; }
function downX() { return SCENE.left + 110; }

/* ============================================================================
   COLOURS
   ========================================================================= */

const FILL_COLOR   = 'rgb(224,232,250)';
const BOX_BACK     = 'rgb(13,19,44)';
const SHELL_COLOR  = 'rgba(255,255,255,0.4)';
const SUN_COLOR    = 'rgba(255,200,64,0.95)';
const IR_COLOR     = 'rgba(255,96,70,0.95)';
const WINDOW_COLOR = 'rgba(120,52,48,0.85)';
const KIND_COLOR   = { sunlight: SUN_COLOR, ir: IR_COLOR, window: WINDOW_COLOR };

/* ============================================================================
   ARROWS. Width is the rate: one linear mapping for every arrow, pinned to
   the largest flow the model makes (High's surface IR, ~1.3x the Sun) so the
   cap is never reached. ARROW_THICKNESS multiplies every shaft, so relative
   widths still match relative rates; above ~1.75 the sunlight elbow folds.
   Exceptions, drawing only:
     SUN_WING            the sunlight arrowhead's wings reach further
     DOWN_BOOST          the air's down arrow grows with the amount of air:
                         x(1 + DOWN_BOOST * level/2) = 1x / 1.5x / 2x. Its real
                         flow can't grow without heating past the top.
     WINDOW_WIDTH_SCALE  the window is scaffolding, not a lesson: thin and dark
     GROUND_ARROW_WIDTH  in knobs.js
   ========================================================================= */

const ARROW_MIN  = 3;
const ARROW_MAX  = 78;
const ARROW_HIDE = 1.5;      // a route carrying less than this is not drawn
const ARROW_THICKNESS    = 1.6;
const SUN_WING           = 1.3;
const DOWN_BOOST         = 1;
const WINDOW_WIDTH_SCALE = 0.35;
const ELBOW_R    = 55;
const HEAD_LEN   = 54;
const HEAD_HALF  = 46;
const HEAD_KNEE  = 34;

function arrowPerUnit() {
  const maxBack = Math.max(...AIR_LEVELS.map(l => l.catch * l.down));
  return (ARROW_MAX - ARROW_MIN) / (1.05 * SUN_POWER / (1 - maxBack));
}
function arrowWidth(rate) {
  return ARROW_THICKNESS * Math.min(ARROW_MAX, ARROW_MIN + Math.abs(rate) * arrowPerUnit());
}
function downBoost() { return 1 + DOWN_BOOST * level / 2; }

/* THE RED ARROW OFF THE GROUND. Its rate leaves out the Moon's night boost,
   so at dusk it keeps narrowing with the ground's temperature instead of
   jumping wider. groundArrowWidth() is its drawn width in stage pixels
   (0 when it is not drawn). */
function groundArrowRate()  { return flowUp / surfLossBoost(); }
function groundArrowWidth() {
  const r = groundArrowRate();
  return Math.abs(r) < ARROW_HIDE ? 0 : arrowWidth(r) * GROUND_ARROW_WIDTH;
}

function headScale(w) {
  const k = (w - ARROW_MIN) / (HEAD_KNEE - ARROW_MIN);
  return 0.4 + 0.6 * Math.max(0, Math.min(1, k));
}

/* One arrow along waypoints, carrying photons (photons.js).
   kind: 'sunlight' | 'ir' | 'window' -- sets its colour, and tells the
   photons what they are. The window is drawn as background. */
function arrow(pts, rate, kind, wing, boost) {
  if (Math.abs(rate) < ARROW_HIDE) return;
  const p = rate < 0 ? pts.slice().reverse() : pts;
  const n = p.length;
  const color = KIND_COLOR[kind];
  const w = arrowWidth(rate) * (kind === 'window' ? WINDOW_WIDTH_SCALE : 1) * (boost || 1);

  let dx = p[n - 1][0] - p[n - 2][0], dy = p[n - 1][1] - p[n - 2][1];
  const runLen = Math.hypot(dx, dy);
  if (runLen < 8) return;
  dx /= runLen; dy /= runLen;
  const hs   = headScale(w);
  const head = Math.min(runLen * 0.85, HEAD_LEN * hs);
  const tipX = p[n - 1][0],        tipY = p[n - 1][1];
  const baseX = tipX - dx * head,  baseY = tipY - dy * head;
  const hw = Math.max(HEAD_HALF * hs, w * 0.5 + 12) * (wing || 1);
  const nx = -dy, ny = dx;

  ctx.lineJoin = 'round';
  ctx.lineCap  = 'butt';
  function shaft() {
    ctx.beginPath();
    ctx.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < n - 1; i++) ctx.arcTo(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], ELBOW_R);
    ctx.lineTo(baseX, baseY);
  }

  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  shaft(); ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(baseX + nx * hw, baseY + ny * hw);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(baseX - nx * hw, baseY - ny * hw);
  ctx.closePath(); ctx.fill();

  if (HAS_PHOTONS) drawPhotons(shaftPath(p, baseX, baseY), kind, w, rate);
}

/* The shaft as a polyline: its straight runs, with each elbow rounded exactly
   as ctx.arcTo rounds it (radius ELBOW_R), ending where the head begins. */
function shaftPath(p, endX, endY) {
  const out = [p[0]];
  for (let i = 1; i < p.length - 1; i++) {
    const [bx, by] = p[i];
    let ux = p[i - 1][0] - bx, uy = p[i - 1][1] - by, vx = p[i + 1][0] - bx, vy = p[i + 1][1] - by;
    const lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy);
    ux /= lu; uy /= lu; vx /= lv; vy /= lv;
    let mx = ux + vx, my = uy + vy;
    const lm = Math.hypot(mx, my);
    if (lm < 1e-6) { out.push(p[i]); continue; }        // straight through: no elbow
    mx /= lm; my /= lm;
    const half = Math.acos(Math.max(-1, Math.min(1, ux * vx + uy * vy))) / 2;
    const t = ELBOW_R / Math.tan(half), d = ELBOW_R / Math.sin(half);
    const ox = bx + mx * d, oy = by + my * d;           // the elbow's centre
    const a1 = Math.atan2(by + uy * t - oy, bx + ux * t - ox);
    let da = Math.atan2(by + vy * t - oy, bx + vx * t - ox) - a1;
    if (da > Math.PI) da -= 2 * Math.PI;
    if (da < -Math.PI) da += 2 * Math.PI;
    for (let k = 0; k <= 12; k++) {
      const a = a1 + da * k / 12;
      out.push([ox + ELBOW_R * Math.cos(a), oy + ELBOW_R * Math.sin(a)]);
    }
  }
  out.push([endX, endY]);
  return out;
}

/* Photons every PHOTONS.spacing px along the path, moving with the flow.
   Those within 8 px of either end are skipped, so none hang off the shaft. */
function drawPhotons(path, kind, w, rate) {
  const seg = [];
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const len = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]);
    seg.push(len); total += len;
  }
  let i = 0, acc = 0;
  for (let s = (tNow * PHOTONS.speed(rate)) % PHOTONS.spacing; s < total - 8; s += PHOTONS.spacing) {
    while (acc + seg[i] < s) acc += seg[i++];
    if (s < 8 || seg[i] === 0) continue;
    const [ax, ay] = path[i], [bx, by] = path[i + 1], f = (s - acc) / seg[i];
    PHOTONS.draw(ax + (bx - ax) * f, ay + (by - ay) * f, Math.atan2(by - ay, bx - ax), kind, w);
  }
}

/* ============================================================================
   CONTAINERS AND LABELS
   ========================================================================= */

function roundRect(x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y,     x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x,     y + h, rr);
  ctx.arcTo(x,     y + h, x,     y,     rr);
  ctx.arcTo(x,     y,     x + w, y,     rr);
  ctx.closePath();
}

function label(text, x, y, size, color, align) {
  ctx.font = '800 ' + size + 'px ui-rounded, "SF Pro Rounded", Nunito, system-ui, sans-serif';
  ctx.fillStyle = color;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.textAlign = 'left';
}

/* Size is how much it holds; fill level is how warm it is. Surface names go
   BELOW the box, where the IR arrows landing on top can't cover them. */
function container(x, y, w, h, t, name, below, right) {
  if (h < 3) return;
  const r = Math.min(20, h / 2);
  roundRect(x, y, w, h, r);
  ctx.fillStyle = BOX_BACK; ctx.fill();
  ctx.strokeStyle = SHELL_COLOR; ctx.lineWidth = 4; ctx.stroke();

  const fh = h * fillFrac(t);
  if (fh > 1) {
    ctx.save();
    roundRect(x, y, w, h, r); ctx.clip();
    const top = y + h - fh;
    ctx.fillStyle = FILL_COLOR;
    ctx.fillRect(x, top, w, fh);
    ctx.beginPath();
    ctx.moveTo(x, top); ctx.lineTo(x + w, top);
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.stroke();
    ctx.restore();
  }
  label(name, right ? x + w - 4 : x + 4, below ? y + h + 26 : y - 20, 24, 'rgba(170,182,220,0.85)', right ? 'right' : 'left');
}

/* ============================================================================
   draw() -- one frame.
   ========================================================================= */

const STARS = [];
(function seedStars() {
  let s = 12345;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 90; i++) {
    STARS.push({ x: rnd() * W, y: rnd() * 400, r: 1.2 + rnd() * 2.6, a: 0.25 + rnd() * 0.6, ph: rnd() * 6.28 });
  }
})();

let tNow = 0;                // seconds since load; animates the stars and dashes

function draw(dt) {
  tNow += dt;
  ctx.clearRect(0, 0, W, H);

  const tS = tempSurface(), tA = tempAir();
  const L = SCENE.left, gW = SCENE.groundW;
  const gTop = SCENE.groundTop, gBot = SCENE.groundBot;
  const aBot = SCENE.airBot, aTop = aBot - airH();
  const air = hasAir(), ocean = hasOcean();
  const aW = AIR_W;

  for (const st of STARS) {
    ctx.globalAlpha = st.a * (0.6 + 0.4 * Math.sin(tNow * 1.3 + st.ph));
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 6.2832); ctx.fill();
  }
  ctx.globalAlpha = 1;
  label('SPACE', 660, 62, 30, 'rgba(180,192,230,0.72)');

  // At night there is no sunlight, so no arrow and no word.
  if (flowSun > ARROW_HIDE) label('SUNLIGHT', SCENE.sunX, SCENE.sunlightY - 36, 30, '#ffd34d');

  // The window, drawn BEFORE the air box so it vanishes into the air and
  // re-emerges above it.
  if (air) arrow([[WINDOW_X, gTop - 6], [WINDOW_X, SCENE.skyY]], flowWindow, 'window');

  // Containers. Ground and oceans are joined, so they share one fill level.
  if (air) container(L, aTop, aW, aBot - aTop, tA, 'AIR', false, true);
  container(L, gTop, gW, gBot - gTop, tS, 'GROUND', true);
  if (ocean) container(L + gW + SCENE.gap, gTop, OCEAN_W, gBot - gTop, tS, 'OCEANS', true);

  // SUNLIGHT -> GROUND, down the outside and in through the ground's left face.
  arrow([[SCENE.sunX, SCENE.sunlightY],
         [SCENE.sunX, (gTop + gBot) / 2],
         [L + 2,      (gTop + gBot) / 2]],
        flowSun, 'sunlight', SUN_WING);

  // THE RED ARROW OFF THE GROUND: to space bare, into the air with air.
  const upTop = air ? aBot + 6 : SCENE.skyY;
  const upCol = air ? upX() : L + gW / 2;
  arrow([[upCol, gTop - 6], [upCol, upTop]], groundArrowRate(), 'ir', 1, GROUND_ARROW_WIDTH);

  if (air) {
    // AIR IR -> back down, split between ground and oceans by width.
    const gShare = ocean ? gW / (gW + OCEAN_W) : 1;
    arrow([[downX(), aBot + 6], [downX(), gTop - 6]], flowDown * gShare, 'ir', 1, downBoost());
    if (ocean) {
      const ox = L + gW + SCENE.gap + OCEAN_W / 2;
      arrow([[ox, aBot + 6], [ox, gTop - 6]], flowDown * (1 - gShare), 'ir', 1, downBoost());
    }
    // AIR IR -> SPACE, the rest of the air's own IR.
    arrow([[L + aW / 2, aTop - 6], [L + aW / 2, SCENE.skyY]], flowAirSpace, 'ir');
  }

  if (HAS_THERMOMETER) THERMOMETER.draw();
}
