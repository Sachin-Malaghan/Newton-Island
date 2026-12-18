---
name: newton-island
description: Develop Newton Island and Curio Isles gameplay, Blender assets, 2.5D animation, stage variety and replay rewards. Use for this repository’s browser preview, Unreal renderer, puzzle content, testing and build handoff.
---

# Newton Island

Read AGENTS.md first. Work from the repository root. Check README.md for the current stage list and SETUP.md for commands. Use CLAUDE.md for the existing C++ pipeline.

## Design a stage

1. Identify one new decision the player makes. Compare it against the previous stage. Changing the distance alone is insufficient.
2. Sketch a clear launch and landing silhouette. Put moving targets, hazards and collectibles above the scenery in the draw order. Reserve top corners for controls. Assign a distinct landmark, color palette and sound cue.
3. Teach with the first attempt, show why a miss happened and allow immediate retry. Make the token an optional second objective. Preserve the best result across replays. Avoid countdown pressure, daily penalties and mandatory grinding.
4. Check the easy route and mastery route. Use Preview/journey.mjs for the 32 journey challenges and Preview/physics.mjs for the eight legacy canyon shots. Keep the guide and playback on the same fixed-step trajectory. Check key events such as landings, rebounds and speed gates in Preview/test.mjs. For a moving target, sample future positions using the launch time. Test several phases. Keep Preview/scene.mjs and Preview/game.js visuals aligned with the physical collision regions.
5. If changing Unreal content, update the JSON, deterministic C++ simulation and solver as applicable. Verify Fun and Student modes. Avoid presenting invented rules as measured physics.

## Build art

Use Tools/Art/journey.py for per-level miniatures, Tools/Art/biomes.json for level-specific color and weather, and Tools/Art/build_sprites.py for the shared rig and original models. Preserve pins, metre units and origin. Keep the 22-degree camera and consistent key light. Export the relevant editable Journey.blend or Orchard.blend scene and render changed assets per SETUP.md. Review the transparent PNGs at play size. Use independent body and expression layers. Apply anticipation, a short release, velocity stretch and a damped landing. Keep collision geometry independent of animation.

## Verify and publish

Run node Preview/server.mjs and node Preview/test.mjs in separate terminals. Test a miss, cancel, retry, win, next stage, reload and sound toggle. Check touch and mouse at two sizes. Confirm input is usable near screen edges. Use Unreal tests for C++ changes where available. List anything untested. Follow AGENTS.md for commit, push and verification.
