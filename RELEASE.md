# CURIO ISLES — release checklist (Google Play)

Work through this top to bottom. **[me]** = Claude does it; **[you]** = only you can (logins, passwords, payments, clicks in Play Console).

## 1. Build and test — done [me]
- Editor build, 6 automation tests (physics, content, solver over all 40 levels, input, save/restore) pass.
- Level progress is saved (test `CurioIsles.Save.ProgressSurvivesRestart`): stars, unlocks, Lab Notebook, Fun/Student mode, last level. It also saves when the app goes to the background.

## 2. Try it on a real phone [you]
1. Phone: Settings → About → tap *Build number* 7 times → Developer options → turn on **USB debugging**.
2. Plug it in, then run `Packaged\Android\Install_CurioIsles_universal.bat` (or copy `CurioIsles_universal.apk` to the phone and tap it).
3. Check: it fills the screen (notch ok), pulling the fruit back in the slingshot feels right, the map scrolls with a swipe, buttons are easy to hit, a level you solve is still solved after you close and reopen the app, rotating/sleeping the phone doesn't break it.
4. Tell me what feels wrong (grip size, pull distance, frame rate) — I fix it before upload.

## 3. Create your upload key — once [you]
You type the password; I never see it. In PowerShell:
```
powershell -ExecutionPolicy Bypass -File C:\SACHIN\CurioIsles\Tools\Build\create_upload_key.ps1
```
Then **back up two files** somewhere safe (USB stick + private cloud) and write the password down:
- `Build\Android\curioisles-upload.keystore`
- `Config\Android\AndroidEngine.ini`
Both are git-ignored; never commit them.

## 4. Build the signed bundle [me, after step 3]
`package.ps1 -Platform Android -Release` → `Packaged\Android\CurioIsles-Android-Shipping.aab` (bump `StoreVersion` for every later upload).

## 5. Privacy policy URL [you, 2 minutes]
Play requires one. It is already written (`Website/privacy.html`).
1. GitHub → Sachin-Malaghan/Newton-Island → **Settings → Pages → Source: GitHub Actions**.
2. **Actions** tab → *Website* workflow → **Run workflow**.
3. After a minute this must open: https://sachin-malaghan.github.io/Newton-Island/privacy.html

## 6. Play Console [you]
Same developer account as your other games.
1. **Create app**: name *Curio Isles: Science Puzzles*, language English, **Game**, **Free**, accept the declarations.
2. Fill **App content** from `STORE_LISTING.md` ("Answers for the review forms"): privacy policy URL (step 5), Ads = no, Data safety = none collected, content rating questionnaire, **target audience 13+** (do not tick under-13), news app = no, government app = no.
3. **Store listing**: paste the short/full description from `STORE_LISTING.md`; upload `Build\Android\PlayStore\icon-512.png`, `feature-graphic-1024x500.png` and the 8 `screenshot-*.jpg` (phone). Add your contact email.
4. **Testing → Closed testing → Create release**: upload the `.aab` (step 4), accept *Play App Signing*, release name `1.0.0`, add your tester list (emails or a Google Group), roll out.
5. Check the Dashboard for the **production access** requirement (personal accounts: a closed test with 12+ testers for 14 days). If it applies, keep the test running 14 days, then apply for production.

## 7. Production [you]
After the closed test: **Production → Create release** (same or a newer `.aab`), countries, **Send for review**. Raise `StoreVersion` for every new upload; the package name can never change.

## Later
- iOS needs a Mac with Xcode and an Apple Developer account (`SETUP.md`).
- In-app purchases for new islands (M4): set `bSupportsInAppPurchasing=True`, update the Data safety form and privacy policy first.
