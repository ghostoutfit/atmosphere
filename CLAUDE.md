# Atmosphere

Start with **README.md**: what each file is for, the knobs, the model and the
behaviour to keep.

- Commit and push only when asked; `main` is what GitHub Pages serves.
- The numbers someone will want to change go in `knobs.js`, nowhere else.
- `model.js` must not touch the DOM or the canvas, so it can be lifted out.
- After a change to the model, `runAtmosphereTests()` should match the table in
  README.md and `runEnergyAudit(60)` should read ≈ 0.
