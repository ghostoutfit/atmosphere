/* ============================================================================
   PHOTONS -- the marks that travel along every arrow. Swap in your own art
   here; nothing else needs to change.

   view.js walks each arrow's path (around its elbows) and calls
   PHOTONS.draw() once per photon, every frame. Each call gets:

       x, y    centre of the photon, stage px
       angle   direction of travel, radians (0 = right, PI/2 = down)
       kind    'sunlight' | 'ir' | 'window'   (window = IR escaping through
               the air; drawn faint, it is background)
       width   the arrow's shaft width in px, if the photon should scale

   TO USE YOUR OWN PHOTON ART, either:
     1. IMAGES -- set PHOTONS.images.sunlight / .ir / .window to an Image (or
        canvas). It is drawn centred on the photon, rotated to its direction
        of travel, `imageSize` px across (along the arrow). A kind left null
        keeps the default mark.
            PHOTONS.images.ir = Object.assign(new Image(), { src: 'ir-photon.png' });
     2. CODE -- replace PHOTONS.draw with your own function, same arguments.

   TO REMOVE PHOTONS: delete its <script> line in index.html; the arrows
   draw plain.
   ========================================================================= */

const PHOTONS = {
  spacing:   46,        // px between photons along an arrow
  imageSize: 28,        // px across, for images
  images: { sunlight: null, ir: null, window: null },

  /* How fast photons travel, px/s: faster on a stronger flow, capped. */
  speed(rate) { return Math.min(220, 40 + Math.abs(rate) * 0.3); },

  draw(x, y, angle, kind, width) {
    const img = this.images[kind];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    if (img && (img.complete === undefined || img.complete)) {
      const s = this.imageSize, h = s * (img.height / img.width || 1);
      ctx.drawImage(img, -s / 2, -h / 2, s, h);
    } else {
      // The default mark: a short pale bar along the direction of travel.
      const len = 16, thick = Math.max(2, width * 0.3);
      ctx.fillStyle = kind === 'window' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.4)';
      ctx.fillRect(-len / 2, -thick / 2, len, thick);
    }
    ctx.restore();
  }
};
