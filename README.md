# CURIO ISLES

*Break it. Fix it. Understand it.*

A puzzle adventure across an archipelago of science islands. Each level is a broken machine: put parts from
the tray into it, set their sliders to real quantities (height, angle, speed, braking), press PLAY and watch
the chain reaction — the machine comes back to life and you learn why it worked. Island 1 is Newton's
Island (Physics); Fun Mode hides the numbers, Student Mode shows units, measurements and formulas.

Unreal Engine 5.8, C++. Android first, iOS later, Windows for development.
By Brainrot Interactive Studios.

- `CLAUDE.md` — the project spec and how to build, test and run.
- `SETUP.md` — machine setup and release steps.
- `Content/Islands/` — all game content (JSON).

## Play all 40 levels locally

Run `node Preview/server.mjs` with Node 22 or newer, then open [Newton Island](http://127.0.0.1:4317/). The **Map** opens all four worlds. Choose any miniature to play. The address bar keeps the level ID so a refresh returns to the same stop.

Drag anywhere in the direction shown below the level. The dots preview the attempt. Release to go, press **R** to retry or **Esc** to cancel. An ordinary win earns one star. Centre the landing or stop on the gold mark to earn a second star. On the eight bell stages, catch the token on the same shot. Best scores stay in this browser, including scores from the original Citrus Canyon preview.

| Stop | Motion Meadow | Force Forest | Citrus Canyon | Energy Waterworks |
| --- | --- | --- | --- | --- |
| 1 | Harvest Mill · ramp height | Snowline · ice to snow | Orchard School · aim and power | Millrace · uphill coast |
| 2 | Petal Post · rolling stop | Igloo Curling · bank shot | Rooftop Run · high lob | Tidal Basin · changing drag |
| 3 | Ribbon Bridge · takeoff lip | Spore Spring · angled bounce | Trade Winds · tailwind | Star Tower · moving shutter |
| 4 | Platform Nine · brake point | Bog Cabin · mud crossing | Underpass · flat shot | Lily Steps · three rebounds |
| 5 | Beacon Bay · rising gate | Honey Trail · sticky landing | Drum Duet · drum relay | Piston Port · rising spring |
| 6 | Steam Express · speed check | Prism Pass · cracking ice | Thermal Springs · updraft | Twin Arches · recover energy |
| 7 | Wing Walk · lift pulse | Timber Slide · shed cargo | Keyhole · narrow gap | Glacier Jump · adjustable ski jump |
| 8 | Hayride · parachute drag | Magnet Yard · dual brakes | Sky Ferry · moving bell | Lantern Rise · terrace stop |
| 9 | Dune Garden · sand length | Frog Pond · skip on water | Kite Wall · gust and ridge | Orbit Pier · loop and brake |
| 10 | Clockwork Fair · moving basket | Acorn Relay · ramp to spring | Twin Gates · portal pair | Crown Cascade · spring to lift |

The browser campaign and Unreal game share level IDs and artwork. Eight canyon stages use the original launcher layouts. The other 32 are browser reinterpretations with their own geometry and mechanics. Unreal keeps the original 40 educational puzzles, its deterministic solver and Student Mode. Its renderer loads the new landmarks and environment settings. Website contains the landing page.

See [AGENTS.md](AGENTS.md) for development guidance and [SETUP.md](SETUP.md) for tests and Blender exports.
