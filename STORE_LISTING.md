# CURIO ISLES — store listing copy

Ready to paste into Google Play Console. Graphics are in `Build\Android\PlayStore\` (regenerate with
`Tools\Validation\capture.ps1 -Phone` then `Tools\Build\store_graphics.ps1`; icon from `make_icons.ps1`).

**App name (30 max):** Curio Isles: Science Puzzles
**Short description (80 max):** Fling a screaming orange and fix wacky machines with real physics!
**Category:** Games → Puzzle (tags: Physics, Educational, Brain games)
**Package name:** `com.brainrotinteractive.curioisles` (permanent after the first upload)

## Full description

Pull back the slingshot, let go - and hold on to your juice! A very dramatic orange is about to be tossed across Newton's Island, screaming all the way.

Every machine on the island is broken: a ball that never reaches its basket, a cart that won't stop before the pond, a bell on the far side of a canyon. Tune the parts, fling the fruit and use real physics to make them work again - the whole machine bursts back to life in colour.

• 40 hand-built puzzles across four worlds: Motion Meadow, Force Forest, Gravity Cliffs and Energy Waterworks
• Angry-Birds-style controls: pull back and let go, drag a ramp up or down, slide a brake - no menus
• A growing adventure map: fix a world's machines to clear the fog and sail on to the next
• Gorgeous 2.5D worlds with layered hills, fluffy clouds and a hero that screams, sweats and winces
• Real physics that behaves the same every time: what works once always works
• Fun Mode: just play. Student Mode: real units, measurements on the machine, the formula and a worked example for every solve, with school-syllabus tags
• Collect a concept card in your Lab Notebook with every machine you fix
• No lives, no timers, no game over: tweak it and try again
• No ads. No accounts. No tracking. Plays offline.

More islands - Chemistry, Biology, Astronomy and Maths - are coming.

Break it. Fix it. Understand it.

## What's new (1.0.0)

First release: 40 puzzles in four worlds, the slingshot, the adventure map, Fun and Student Mode.

## Answers for the review forms

- **Data safety:** no data collected, none shared. No account. Works offline.
- **Ads:** none. **In-app purchases:** none in this version (an island unlock is planned later; update
  this form, the privacy policy and `bSupportsInAppPurchasing` when it is added).
- **Content rating questionnaire:** no violence, no blood, no language, no gambling, no user-generated
  content, no chat. A cartoon cart can roll into a pond. Expected: PEGI 3 / ESRB Everyone.
- **Target audience:** 13 and over (13–15, 16–17, 18+). Do not tick under-13 age groups: that puts the app in
  the Families programme with stricter rules.
- **Permissions:** none.
- **Privacy policy URL:** `https://sachin-malaghan.github.io/Newton-Island/privacy.html`
  (live once GitHub Pages is enabled for the repo: Settings → Pages → Source: GitHub Actions. The repo
  must be public, or on a paid GitHub plan, for Pages to work.)
- **Support email:** your developer contact email.

## Upload steps (closed testing)

1. Once: `powershell -ExecutionPolicy Bypass -File Tools\Build\create_upload_key.ps1` (you type the
   password). Back up `Build\Android\curioisles-upload.keystore` and `Config\Android\AndroidEngine.ini`.
2. `powershell -ExecutionPolicy Bypass -File Tools\Build\package.ps1 -Platform Android -Release`
   → `Packaged\Android\CurioIsles-Android-Shipping.aab`.
3. Play Console → Create app → name above, Game, Free → fill in the forms from this file.
4. Testing → Closed testing → Create release → upload the `.aab` → add your tester list → send for review.
5. For every later upload raise `StoreVersion` (and `VersionDisplayName`) in `Config/DefaultEngine.ini`.
