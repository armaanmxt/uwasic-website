# Dino Game chip simulator

A gate-level simulation of the Dino Game chip, copied unmodified from
[UW-ASIC/landing](https://github.com/UW-ASIC/landing/tree/main/static) (uwasic.com).
`index.html` holds the markup, styles and script from that page, plus a pause
while it is off screen. `warmup.js` is ours: a full screen takes about 7 million
steps, so it computes the first one in a worker and the page resumes from there.

- `sim.js`, `gates.wasm`, netlist format: TinyTapeout VGA Circuits Simulator by
  Alexander Mordvintsev, https://znah.net/tt09. Upstream states no license.
- `swissgl.js`: Copyright 2023 Google LLC, Apache-2.0.
- `gds/10_tt_um_uwasic_dinogame.json`: the team's own chip, extracted from its GDS.
- `inter-latin-wght-normal.woff2`: Inter, SIL Open Font License 1.1.
