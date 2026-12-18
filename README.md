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
## Play Citrus Canyon locally

From the repository root run `node Preview/server.mjs` with Node 22 or newer. Open [the game](http://127.0.0.1:4317/). Drag left and down anywhere on the scene, then release. Dots show the predicted flight. A bell earns one star. Pick up the golden token on the same flight for two. The level selector remembers your best results in this browser.

| Stage | New decision |
| --- | --- |
| Orchard School | Balance launch angle and power |
| Rooftop Run | Clear a tower with a high arc |
| Trade Winds | Account for horizontal acceleration |
| Underpass | Keep the shot low under a bridge |
| Thermal Springs | Use a localized updraft |
| Keyhole | Pass through a narrow vertical opening |
| Sky Ferry | Time the moving balloon and bell |
| Twin Gates | Carry velocity through a portal pair |

This standalone browser experiment uses eight World 3 launcher layouts and the Unreal sprite library. It uses its own JavaScript flight model and ends a shot on contact. The new mechanics and local scores apply to this preview. The full Unreal project retains 40 puzzles and uses the refreshed renderer. The Website folder contains the landing page.

See [AGENTS.md](AGENTS.md) for the project direction and [SETUP.md](SETUP.md) for verification and Blender exports.
