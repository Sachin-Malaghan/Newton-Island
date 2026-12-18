# Newton Island development guide

Start with [the project overview](README.md), [the working spec](CLAUDE.md) and the [repository skill](.agents/skills/newton-island/SKILL.md). See [SETUP.md](SETUP.md) for platform setup.

## Current direction

Build an original 2.5D science puzzle adventure. Keep motion legible on a side-on plane. Give objects real depth through Blender models, an elevated orthographic camera, contact shadows, layered scenery and expressive reactions. Use Tawa House as a reference for toy-like scale, painted wood, brass fittings and warm storefronts. Use original characters and silhouettes. Emphasize the anticipation, release and rebound of playful physics animation.

The Unreal project is the shipping game. The browser campaign has 40 stages in four worlds. Eight launcher layouts in Preview/physics.mjs use the original canyon geometry. Preview/journey.mjs defines 32 reimagined stages and their controls, simulation and rewards. Preview/scene.mjs draws them. Preview/game.js handles the map, input, sound, replay and local saves. Both builds use the same original level IDs and Blender sprites. The new stage rules, star saves and sound in the browser are separate from C++ gameplay. Preserve the other puzzles, Student Mode and deterministic solver. Before porting a mechanic, define its educational purpose, test its solution, and implement it in simulation, preview and solver together. Treat portals as fantasy traversal.

## Work and delivery

- Inspect the branch, remotes and local edits before starting. Preserve other contributors’ changes.
- For every completed build, run the relevant checks, review the diff, commit the intended files and push to the tracked GitHub branch as requested by the owner. Verify the remote commit. Never force-push or commit credentials, caches or local build products.
- Report the commit, playable entry point, checks run and unverified platforms. Update the guidance when the architecture or creative direction changes.
