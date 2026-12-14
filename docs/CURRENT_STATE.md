# I'M DOG? — Current Development State

_Last updated: 2026-10-20. Repo: **public** `christopher-013/im-dog` (D13). The live game is https://www.im-dog.com, with GitHub Pages also published from owner-approved pushes to `main`. Phases 1–5 are complete (Phase 5 closed 2026-10-16, tagged `phase-5-complete`); Phase 6 ("A Day with Moke", `docs/PHASE_6.md`) is in progress. The Feedback service and anonymous usage counter are live on www.im-dog.com (`docs/FEEDBACK.md`). The owner approved committing and pushing the DeLorean follow-up to `main` on 2026-10-18; check deployment status separately from Git push success._

## Current Phase
**Phase 1: complete** (technical prototype), closed by the owner on 2026-09-24 and tagged `phase-1-complete`.
**Phase 2: complete** ("Make Moke actually Moke", the Moke character foundation), started and closed by the owner
on 2026-09-24, tagged `phase-2-complete` and pushed. Scope and criteria: `docs/PHASE_2.md`.
**Phase 3: complete** ("Sock Heist + Mobile Web Play", from the owner's brief of 2026-09-24), closed by the owner on
2026-09-25 and tagged `phase-3-complete`. Every milestone (3.1–3.8) is implemented, tested and played through in the browser on desktop
and at phone sizes (emulated touch). The owner also played on a physical phone and reported that mobile looks and
plays great. **Still not documented:** the exact phone/browser, installing the web app and real-device performance.
The owner judged the desktop Sock Heist chase fun. Scope, criteria and what's carried forward: `docs/PHASE_3.md`.
**Phase 4: complete** ("Moke's Home & Family Life", from the owner's brief of 2026-09-25), closed by the owner on 2026-09-28 and tagged `phase-4-complete`. Milestones 4.1–4.10 are done; the owner
played it on the desktop and on their phone (the published game), asked for the additions and fixes listed in
`docs/PHASE_4.md`, then tested and approved it; a final release check came back clean (see "Release re-check"
below). **Carried forward:** a recorded device/browser list and measured phone performance. Scope, history and
what's carried forward: `docs/PHASE_4.md`.

**Phase 5: complete** ("FSD, Full Self Dog", started 2026-10-04 at the owner's request), closed by the owner on
2026-10-16 and tagged `phase-5-complete`. Milestones 5.1–5.4 are done: FSD, the backyard with Liam's Obstacle
Course, Watch TV full screen (with STAR VOYAGERS), and three playable dogs (Moke, Dougie, Nori) on Choose Your Dog.
The owner played the published game and asked for the additions and fixes listed in `docs/PHASE_5.md`; the device
and browser weren't recorded. **Carried forward:** a recorded device/browser list and measured phone performance,
listening checks, a long FSD soak in a real browser, and the final dog models. Scope, history and what's carried
forward: `docs/PHASE_5.md`.

**Phase 6: in progress** ("A Day with Moke", `docs/PHASE_6.md`), approved by the owner on 2026-10-16 with answers
to every open question (D30–D34). Milestones: 6.1 Halloween, 6.2 photo mode, 6.3 a day in the life, 6.4 the Garage
and the car, 6.5 going for a ride, 6.6 polish and the phone.

## Current Milestone
**6.4 the Garage and the car and 6.5 going for a ride** (Phase 6): built 2026-10-17 and published to the live site, waiting for the owner's verdict (the owner moved them ahead of 6.2 and 6.3). 6.1 Halloween: published, waiting for the owner's verdict. Phase 5 is closed (all of 5.1–5.4 done, published to the live site and tagged
`phase-5-complete`). Halloween is due 2026-10-31.
Before Phase 4: Phase 3 is closed. Carried forward from it (`docs/PHASE_3.md` → "Carried forward"): a documented
browser/device matrix, PWA installation, sustained phone performance and post-fix phone audio
(`docs/MOBILE.md`, `docs/SOCK_HEIST.md`), listening to "Irasshaimase!", and detailed Sock Heist tuning.
The owner played Sock Heist on the desktop ("the chase works great, it is fun"; escaping, the treat, and not
escaping all tested), then later reported that mobile looks and plays great. They also asked for a jump and a
clearer phone screen (below): done, committed and pushed.
**Still carried forward from Phase 2: the final `moke.glb`** (FINAL MOKE 3D ASSET REQUIRED), a rigged, animated model
built outside the repo to `docs/MOKE_3D_SPEC.md` (which now also lists `eat` and `jump` clips) and installed per
`docs/MOKE_INTEGRATION.md`. Until then the game uses the procedural stand-in (`ToonMokeVisual`).

How Milestone 10 went: it started 2026-09-24 at the owner's request. The owner played Milestones 5–9
("the overall gameplay is incredible… I like it") and asked to start M10 with Moke's look: anime style instead of
polygon shapes, following a reference picture they shared (see `docs/MOKE_CHARACTER_REFERENCE.md` → "Owner style
target"). After seeing it, the owner asked for Moke to look **less jagged and more like the real dog** (their photos), then
for shorter ears and a collar with a name tag, and for two title-screen fixes (no scrollbar/cut-off; the dog-face "O"
in line with D and G). Then a tail attached to his body and shaped like the real one, a deeper growl, a trick button,
a code review of Codex's commits with fixes, and hosting on GitHub Pages. What's left is in Known Issues below and
carries into Phase 2.

## Last Developer
Claude Code, phone sound round 9 (2026-12-14; owner on `3bcebd4`: a dog picked early still isn't named; waiting
works). All three failed picks' logs read `→ running · restart (after stop)` with the name speaking: the restart 0.3 s
after each reported stop. iPhone reports stops late (after a restart has finished), so that restart landed on the
next name. It's gone: the audio is restarted only once each line is over (`afterSpeech`, waiting for the voice to be
quiet); any other stop (a call) is woken by the next tap, as before this work. `AUDIO.reviveDelay` removed.
`npm test`: 112 files, 844 tests; typecheck and build clean. Not tested on a phone.

Claude Code, phone sound round 8 (2026-12-14; owner on `197374c`: mostly works, but a dog picked too soon after
"Choose your dog!" isn't named). The log of the failed pick: `→ running · 6.9 restart (after stop)` with
`speaking "Duggie!"`: the tap came while the audio was still restarting (iPhone takes up to a second, e.g. 12.0 restart
→ 13.0 running), and the name started then was lost. Now the announcer holds a line while a restart is under way
(`Announcer.holdFor` ← `AudioManager.restarting`) and says it `ANNOUNCER.afterRestart` (0.15 s) after; it counts as
busy meanwhile, so no other restart starts, and a quicker second pick replaces it. `npm test`: 112 files, 844 tests;
typecheck and build clean. Not tested on a phone.

Claude Code, phone sound round 7 (2026-12-14; owner on `17f7ca0`: a regression, "Choose your dog!" cut off and the
music with it). The audio log showed `restart (after stop) · suspended` while "Choose your dog!" was being said: the
silent warm-up line stopped the audio, and since the warm-up isn't a line the music dips for, the game restarted the
audio 0.3 s later, under "Choose your dog!". Now the audio is never restarted while the speech voice is busy
(`Announcer.busy`: saying, waiting after a cut-off, or the browser speaking; `AudioManager.isSpeechBusy`; the restart
after a stop was later removed, round 9), and the restart after a line waits for quiet (checking each second, at most `AUDIO.quietTries` 4 s). The early voice load,
the settled voice and the warm-up stay. `npm test`: 112 files, 842 tests; typecheck and build clean. Not tested on a
phone.

Claude Code, phone sound round 6 (2026-12-14; owner on `7e4a004`: the first dog picked, Nori, still not said). The
`?debug` screenshots showed `speaking "Nori!"` (the iPhone reported the line had started) but nothing heard, and no end
until the 3 s safety. Cause: the announcer picked its voice the first time it spoke, and Safari's voice list is often
still empty then, so "Choose your dog!" used the default voice and the first name switched to the chosen one, which
iPhone said silently the first time; later names kept that voice and were heard. Now the voices are asked for when the
page loads (and picked again on `voiceschanged`), the voice is settled by the first line and never changes, and before
the first line in a chosen voice a silent line (`ANNOUNCER.warmUp`, volume 0) readies it inside the PLAY tap.
`npm test`: 112 files, 840 tests; typecheck and build clean. Not tested on a phone.

Claude Code, phone sound round 5 (2026-12-14; owner on `ac97613`: the first dog picked after PLAY isn't named; music
fine). The `?debug` audio log showed `restart (tap)` at the very moment of that pick (11.1 s, "Nori!"): the tap that picks
a dog restarted the audio (the fallback kept from round 4) just as the name started, losing it. Later picks had no tap
restart pending, so they were named. The same log showed the restarts without a tap working (`→ running`, the fight
music playing), so the tap restart is gone: the audio is restarted only after a line ends (and after a stop with no
line being said). `npm test`: 112 files, 838 tests; typecheck and build clean. Not tested on a phone.

Claude Code, phone sound round 4 (2026-12-14; owner on `7b67729`: names spoken and music playing, but the first name
picked, Nori, wasn't said, and no music before the game starts):
- **First name lost:** picked while the slow "Choose your dog!" was still being said, so that line was cut off and the
  name spoken 0.15 s later, which iPhone can drop. Now `ANNOUNCER.afterCancel` 0.3 s, and a line that hasn't started
  `ANNOUNCER.retryAfter` (0.7 s) after being spoken, with nothing being said, is said once more (never twice). A cut-off
  line's end is ignored, and "line over" only fires for the line still current (never restarting the audio under a
  newer line).
- **Debug:** `?debug` gains `audio log` (the last four audio events, seconds since the audio started: `interrupted`,
  `restart (line over|tap|after stop)`, `→ running`/`→ refused`). `?session=ambient` (or `auto`, `transient`, …) tries
  another iPhone audio session for a phone test, never stored: `ambient` should mix with the speech instead of being
  interrupted by it, but follows the silent switch. Both restarts (after a line and on the next tap) stay: which one
  brings the sound back on iPhone isn't known yet.
- **Music before the game starts:** not changed. Nothing plays before PLAY on any device (browsers allow sound only
  after a tap). On Choose Your Dog, iPhone speech interrupts the fight theme each time a name is said; it comes back
  after each line (if the restart works there, see the log).
- `npm test`: 112 files, 838 tests; typecheck and build clean; headless browser without console errors. Not tested on
  a phone.

Claude Code, the fight music still stopping after a dog's name on the owner's phone (2026-12-14; from the owner's
`?debug` screenshots on `d69ac0d`):
- **What the screenshots showed:** while "Choose your dog!" was being said the audio read `interrupted` (`stopped 1×`);
  then `running` while the line was still being said (`stopped 2×`: the revive had resumed it under the voice), and from
  then on the music stayed silent through "Duggie!", "Nori!", "Begin!" and into the house, still reading `running`
  with no new stops. So iPhone speech interrupts the page's audio, and audio resumed under the voice stays silent.
- **Fix:** nothing is resumed while the announcer is talking. When a line ends (`onend`, then `ANNOUNCER.afterLine`
  0.25 s; or the 3 s safety), on a browser whose speech has stopped the audio before (`stops > 0`; never on desktop),
  `AudioManager.restart()` pauses the audio and starts it again, even when it reads `running`, which is what has the
  phone play the page's sound again (a resume of running audio does nothing). The next tap after a line restarts it once
  more, inside the gesture. Its own pause doesn't count as a stop. `?debug` shows `restarted N×`.
- `npm test`: 112 files, 835 tests; typecheck and build clean; headless browser without console errors. **Not tested
  on a phone**: the restart is the best reading of the screenshots, not confirmed.

Claude Code, the music going silent on phones after the dog's name (2026-12-14; owner report after the previous fix
reached `main`: the name is now heard on the phone, but the music goes mute after it; desktop fine):
- **Cause (most likely, from the previous change):** `AudioManager.afterSpeech()` switched the iPhone audio session
  (`auto`, then `playback`) after every spoken line while the music was playing, which can interrupt the page's audio
  on iOS; a stop not made by a tap stays stopped until the next tap. Speech itself can also interrupt web audio there.
- **Fix:** the audio session is set once, before the audio starts, and never changed again. `afterSpeech()` now just
  lifts the duck and calls `revive()`. `revive()` resumes audio stopped by something other than the game (no tap
  needed: Safari allows it once a gesture has started the audio). It also runs from the context's `statechange`,
  `AUDIO.reviveDelay` (0.3 s) after the audio stops. It never runs while the page is hidden: `suspend()` keeps the
  audio asleep until the next tap, as before.
- **Owner's phone screenshots (`?debug`, on `6822e68`, the version that still switched the session):** audio
  `running`, music playing, speech `done`, yet the music silent. So the audio wasn't stopped; its output was muted
  while running, which points at the session switch this commit removes. `?debug` now puts the session on its own
  line with a count of how often something else stopped the audio (`stopped N×`).
- `npm test`: 112 files, 833 tests; typecheck and build clean; headless browser without console errors. **Not tested
  on a phone.**

Claude Code, phone sound (the dog's name not spoken, music fading) and Christmas more often (2026-12-14; owner
request; pushed to `main` at the owner's request):
- **Phone sound, likely causes (iPhone/WebKit, found by research, not reproduced on a phone):** speaking right after
  `speechSynthesis.cancel()` can silently drop the new line (WebKit bugs 191745, 238189); and iOS speech ducks the
  page's other audio and can leave it ducked after the line (WebKit 278598), which matches "the music slowly fades
  out". Desktop browsers don't do either.
- **Fixes:** `Announcer.say` cancels only when something is speaking or queued, and then speaks the new line
  `ANNOUNCER.afterCancel` (0.15 s) later (only the latest line is kept); `resume()` after `speak()`; local voices
  preferred over network ones; after each line (`onLineOver`, at most `longestLine` 3 s) `AudioManager.afterSpeech()`
  re-asserts the `playback` audio session (`auto` then `playback`) and lifts the voice duck. `?debug` now shows the
  audio session and the announcer's last status (`queued`/`speaking`/`done`/`error "…": code`), so the owner can see on
  the phone whether the line was spoken.
- **Christmas more often:** the sleigh is half the Christmas rides (`pickChristmasRide`: shuffled pairs, one sleigh,
  one everyday car from their own rotation, saved as `imdog.sleighTurn`); the movie is always on one TV through the
  season (`TvChannels.keepHolidayOn`: changed off one TV, it moves to another).
- `npm test`: 112 files, 831 tests; typecheck and build clean. Headless browser: no console errors, the debug speech
  line works (no voices there, so `synthesis-failed`). **Not tested on a phone**: whether the name is now spoken and
  the music stays up on the owner's phone is unverified.

Claude Code, Christmas snow, the TV movie, prancing reindeer and the dog's place in the sleigh (2026-12-14; owner
request, D38; pushed to `main` at the owner's request):
- **Snow** (`ChristmasDecor.buildSnow`, `CHRISTMAS_DECOR.snow`): one `Points` cloud over boxes outside the windows
  (west strip before the painted garden, two north strips, the backyard), moved entirely in the vertex shader by a
  time uniform; per-box density (strips 45/m², yard 12/m²). Test: no flake inside `HOME_BOUNDS`.
- **TV**: `world/tv/WonderfulTown.ts` (channel 4, 25.5 s loop, 4:3 pillarbox, grain/flicker/scratches/vignette);
  `TvChannels` takes `holidayShows` (`christmasShows()`), `setChristmas(on)` puts one set on it at once and lets it join
  the channel-hopping, and takes it off air after. `Game.applySeason` calls it.
- **Prancing**: `RideCar.setMotion(speed)`; `RideDirector.update` passes the car's speed outside the drive phase;
  `SleighCar` eases a high-stepping trot (diagonal pairs, hooves forward) with a head nod, on top of the flying gallop.
- **Sleigh pose**: `CARS.sleigh.headOut` lowered onto the seat (y 0) and inboard (x −0.14); the window line moved to
  where his head looks over (x −0.66); `CoastDrive` now offsets the face/alongside shots sideways by each car's window x
  too (no change for the cars, whose windows are at x ≈ −0.9).
- `npm test`: 112 files, 829 tests; typecheck and build clean. Browser (headless): snow through the living-room window
  and in the backyard, the movie's frames, the sleigh backing out (prancing), the dog in the sleigh (face/alongside).
  Not on a phone.

Claude Code, Christmas decorations and carolers (2026-12-13; owner request, D38; **owner approved commit/push to
main** to test):
- **Decor** (`world/ChristmasDecor.ts`, `CHRISTMAS_DECOR` in `config/christmas.ts`): a tree (tiers, ornaments, a
  spiral of twinkling bulbs, a glowing star, a skirt and four presents) at (−1.25, 2.5) between the TV console and the
  front door; coloured string lights across the living-room window; a wreath above the front door; a garland with
  berries and three stockings on the family-room mantel. No colliders; shown only at Christmas (`Game.applySeason`).
  Bulb colours twinkle by material (5 materials), not per bulb.
- **Carolers** (`world/Carolers.ts`; `Visit` 'carolers'): during Christmas the doorbell visit is carolers instead of
  the courier (Christmas beats Halloween's trick-or-treaters); three children in coats, scarves and bobble hats with
  songbooks; with the door open they sing (mouths, sway, rising notes) and the game plays `carol` (traditional "We
  Wish You a Merry Christmas", 9.6 s, `AUDIO.carolTune`); the door stays open `CHRISTMAS_VISIT.singTime` (10.2 s).
  Bug caught in the browser check and fixed: the singing mouths were rescaled to 1 m spheres (test added).
- Tests: decor placement/twinkle/disposal, carolers singing and size, the carol's notes and length, the carolers'
  visit at the door (Christmas over Halloween). `npm test`: 112 files, 825 tests; typecheck and build clean. Browser
  (headless, `christmas: 'on'`): the tree corner, the window and wreath, the mantel, the carolers at the open door; no
  console errors. The carol's sound wasn't listened to (headless). Not on a phone.

Claude Code, Christmas (2026-12-13; owner request, D38; committed and pushed to the working branch
`claude/milestones-5-9-qagq4b`, **not** to `main` yet):
- **Season**: `CHRISTMAS` 1 – 26 Dec (`config/seasons.ts`: `isChristmasDate`, `christmasOn`, `activeSeason`; Christmas
  wins if both are on), `settings.christmas` (auto/on/off) with a pause-screen select; the costume toggle is now
  "Holiday costumes"; `UIManager.setHoliday` shows the Choose Your Dog costume button for either holiday.
- **Costumes** (`player/DogCostume.ts`): `santa` (Moke), `reindeer` (Dougie: antlers, a red nose on the mouth socket, a
  bell on the collar socket), `elf` (Nori: hat with a bell, striped scarf on the collar socket); `costumeFor(dog,
  season)`; `DogPreview.setCostumes(season)`; `Game.dressDog` picks by season.
- **Santa's sleigh** (`world/SleighCar.ts`, `CARS.sleigh`): a fourth `RideCar` (`CAR_IDS` now has `sleigh`;
  `EVERYDAY_CARS` / `CHRISTMAS_CARS`; `nextRideCar(christmas)`). Four reindeer with galloping legs, the leader's glowing
  red nose, red-and-gold sleigh, sack and presents; flies 3.2 m up via `hover` with a points sparkle trail; roofless
  (the headroom test checks open sky); `departLine`. `RideCar.hover` is now a `HoverTuning` interface.
- Tests: Christmas dates/choices/season, costumes for both holidays on every dog, four-car Christmas rounds (even) and
  the sleigh dropping out after, settings round-trip; every per-car ride test now also runs the sleigh. `npm test`:
  110 files, 819 tests; typecheck and build clean. Browser (headless, `christmas: 'on'`, `?car=sleigh`): Choose Your
  Dog in costumes, the Garage, the takeoff, all six views; no console errors. Not on a phone.

Claude Code, the Front view and the SUV's T badge (2026-10-21; owner request; committed and pushed to the working
branch `claude/milestones-5-9-qagq4b`, **not** to `main` yet):
- **Front view** (`CoastDrive` `SHOTS.front`: 8.5 m ahead in the car's space, looking back; portrait-fitted), named
  "Front", sixth in `DRIVE_VIEWS` and the tour (`RIDE.cameraTour.views`); the even tour now gives each of six views
  about 10 s (the full-ride test: every share ≥ 8 s, longest < 1.25 × shortest).
- **T badge** on the SUV's nose and hatch (`FamilyCar.badges()`, art `familyCarBadge()`), laid on the body's surface;
  owner-approved D34 exception recorded in DECISIONS. Test: each badge is what you hit first from in front / behind.
- The development car preview's plate view now frames the badge too. `npm test`: 110 files, 799 tests; typecheck and
  build clean. Browser (headless): the Front view in the SUV and KITT, both badges. Not on a phone.

Claude Code, KITT's rear, the road's end and clear starts (2026-10-20; owner request; **owner approved commit/push to
main**):
- **KITT's rear** after the owner's rear three-quarter photo (`world/KittCar.ts`): the tail's corners sweep forward
  (`tailZ`), a wing across the deck end with end caps, a black lamp face with a red ribbed lens at each end and a black
  panel between, a rounded body-colour bumper, a black valance, twin pipes, and a **KITT** plate in a pocket on the
  bumper (`CARS.kitt.plate`; `familyCarPlate(text)` now draws any text in the family car's fictional California style).
- **The road's end**: `ROUTE_POINTS` carry on past the top of the grade, curving inland and up toward the hills; the
  drive still stops at the top (`drivePath(..., DRIVE_END_Z = 965)`), so its length and timing are unchanged. The
  road, terrain cut, palms and traffic all follow the longer curve.
- **Clear starts** (`ride/traffic.ts`): while a drive is starting (a cockpit scene, a takeoff, or the street out of
  the neighbourhood), the cars going our way wait 260–340 m up the road and the oncoming ones stay 600 m+ away, not
  moving; afterwards the ones ahead ease back to their usual 60/145 m gaps. Oncoming cars no longer vanish off the
  start of the road (the DeLorean's long start used to show one coming and disappearing). Checked headless: the
  nearest car stayed 260 m away through the DeLorean's whole start.
- `npm test`: 110 files, 798 tests; typecheck and build clean. Browser (headless): KITT's rear and plate, the
  DeLorean's start, the road's end from the drone and behind. Not on a phone.

Claude Code, Inside for every car and an even camera tour (2026-10-20; owner request; committed and pushed to the
working branch `claude/milestones-5-9-qagq4b`, **not** to `main` yet):
- **Inside views**: the DeLorean (`CARS.delorean.cabinView`: between the seats, over the time circuits; its amber
  gauges now have rims and needles) and the family SUV (`FamilyCar.cabinView`; a tall centre screen with a coast map
  and the route to Torrey Pines and a cluster behind the wheel, `world/familyCarScreens.ts`).
- **Even tour**: `RideCameraTour` is time-based now: each view's share is the tour's elapsed time against that plus
  `CoastDrive.remainingSeconds` (street + coast + a little for the stop). All five views in every car; measured shares
  in the full-ride test are about 11.6–12.5 s each (test: every share ≥ 8 s, longest < 1.25 × shortest).
- **Phone HUD** (`main.css`, touch mode): Change View hidden (the paw changes the view); Head Home fixed at the bottom
  centre (12 px up). Checked headless at 390×844 with touch: hidden, and centred at the bottom.
- `npm test`: 110 files, 796 tests; typecheck and build clean. Browser (headless): Inside in the SUV and the DeLorean
  (desktop) and the black car (phone). Not on a real phone.

Claude Code, cockpit scenes and the reshaped black car (2026-10-20; owner request; committed and pushed to the working
branch `claude/milestones-5-9-qagq4b`, **not** to `main` yet):
- **The black car reshaped** from the owner's side-on photo, scaled by its wheels: axles moved back (front overhang
  1.30 m, wheelbase 2.54 m), a long crowned hood with a centre bulge, the windshield far back and raked, a short T-top
  roof, a wraparound bubble hatch, a tapered beak with the scanner across its flat middle, flared arch lips. Cabin,
  seats (z −0.5), dash, voice box, yoke, window and Inside camera moved to match. `world/KittCar.ts` (smooth
  `surface()` panels), `CARS.kitt`.
- **Cockpit scenes** (`RideCar.intro`, `setIntro`): `CoastDrive` plays a car's camera keyframes while it creeps out of
  the driveway, then glides (KITT) or cuts (DeLorean) on; the DeLorean's takeoff clock starts after it (`hoverTime`).
  Change View skips it (`skipIntro`); the button reads "Cockpit"; the tour waits; the dog sits in watching the dash
  (`RIDE.dogInCar.dashLook`). KITT's voice box talks throughout (`talk` uniform). DeLorean: time circuits on the dash
  (`world/deLoreanCabin.ts`, keyed in over 2.2 s, present row = local clock, redrawn only when it changes), amber
  gauges, the flux capacitor's case/frame/caps/labels, and a `surge` uniform (brighter, faster, more arcs).
- Tests: `ride/intro.test.ts` (camera inside, creep speed, skip, KITT talking, flux surge, button name, circuit times);
  hover, departure, window and ride tests now wait for the cockpit scene. `npm test`: 110 files, 794 tests; typecheck
  and build clean.
- Browser (headless, `?car=kitt` / `?car=delorean`): frames from both scenes (voice box, dash and yoke; circuits being
  keyed in, the pan to the dog, the flux capacitor surging, the takeoff at the end of the driveway). Not on a phone.

Claude Code, the third ride car (2026-10-20; owner request; committed and pushed to the working branch
`claude/milestones-5-9-qagq4b`, **not** to `main` yet):
- **The black talking car (KITT homage, D37)**, `world/KittCar.ts`: a low glossy black T-top coupe built in code
  (clear-coated paint, long wedge nose, black/silver slotted wheels, big rear hatch, red tail band, lip spoiler),
  conventional front-hinged doors (both open to greet; `doorSwing` 0.7 rad keeps them inside the garage). The red
  **scanner** sweeps across the nose (`kittLights.ts`, one additive shader: 8 lamps, a bright head and a fading
  trail, 1.6 s across and back). **Inside**: the dash's lit panels and the console (`kittDash.ts`, canvas art drawn
  once), an aircraft-style yoke, two seats, and the **voice box**: three columns of red bars that grow from the middle
  as it talks (3.4 s in every 6), framed by ALT/OIL PRESS/OIL TEMP/EGT/FUEL and AUX/SAT COMM/ACC/RADAR/MPI and
  NORMAL CRUISE / AUTO CRUISE / PURSUIT. Tuning: `CARS.kitt` (`config/cars.ts`).
- **Inside view**: optional `RideCar.cabinView`; `CoastDrive.views` includes `cabin` only for a car with one, and
  the camera tour shows Inside in Behind's place there (`RIDE.cameraTour.cabinViews`). Change View: "Inside".
- **Three-car turns**: `pickCar` shuffles a round of all three (Fisher–Yates), saved as `imdog.cars`; a saved
  leftover must be distinct known ids. `?car=kitt` works in development.
- Tests: the scanner/voice-box timing and placement, the Inside camera's clear line to the voice box, doors and garage
  fit, batching/disposal, three-car rounds and storage fallbacks, the dog's head out of its window (paws inside the
  door) for all three dogs, driver headroom, the garage reveal and the full ride (all automatic for every car).
  `npm test`: 109 files, 786 tests; typecheck and build clean.
- Browser (headless, SwiftShader, `?car=kitt`): the garage greet and hop, a close-up of the scanner sweep, and all
  five road views; the voice box was captured talking in the Inside view. Not checked on a real phone. In the
  garage's own light the black paint still reads very dark; it shows its sheen on the road.

Claude Code review of Codex's ride work and the phone ride fixes (2026-10-20; **owner approved commit/push to
main**):
- **"Dog wasn't visible on the ride"** (the owner's phone screenshot of 2026-10-17, His face view, with the house's
  doorbell line still showing): the published build then let the house's frame finish after the ride began inside a
  fixed step, so a wall-close camera's "hide the dog" and the doorbell's HUD line stuck. Codex's `64c26ac` (hand
  over at once, dog shown every ride frame) fixes it; re-checked headless on a 390×844 touch screen with the dog
  forced hidden right up to the handoff: visible in His face, Alongside and Behind, both cars, HUD "Going for a ride!".
- **Fixed: Alongside left the dog out of the picture on a portrait phone** (only the car's back corner showed: the
  shot was framed for landscape). On narrow screens (aspect < 1.3) it turns toward his window and widens a little
  (vertical FOV at most 75°); 4:3 and wider are unchanged. New test: head and mouth in frame at 16:9, 4:3, 1:1,
  390×844 and 360×800 for every dog in both cars (fails without the fix).
- **Fixed: on a ride, touch drags on the left 42% of the screen went to the Move stick**, which does nothing there,
  so "drag to look around" only worked on the right. On the ride the stick hides and a drag anywhere looks around
  (`TouchInput.lookOnly`, `html[data-riding]`); back to normal at home. Test added; checked in the browser.
- **Fixed: the doorbell could ring during the ride offer** (harness, leash walk) and stay ringing through the whole
  drive. The bell now waits while a ride's been asked for, offered or is under way (`DoorDelivery` `canRing`), and
  no ride is offered (or Go On A Drive enabled) while it rings. Test added.
- **Owner's design answers (2026-10-20), done:** after Go On A Drive, if the human can't come within 10 s they say
  "Maybe later, Moke!" (`RIDE.lines.busy`), and a fresh push of the move stick/keys before the human arrives calls it
  off (`RideOffer.withdraw`; a stick already held when asking doesn't count; once the harness is going on it's too
  late). Change View during the DeLorean's takeoff shot glides on to the road views (`CoastDrive.skipReveal`); the car
  still takes off as usual. The owner chose to **keep** the departure house as Codex built it.
- Review notes (no change needed): no per-frame allocations in the new car/hover/flux code; the drive draws fewer
  calls than before Codex's car rebuild (about 250–340 vs 450–490 at the start, headless); the `?car=` override is
  development-only; storage reads are guarded; preview pages under `scripts/` aren't in the build; no secrets.
- Verified: typecheck, `npm test` (109 files, 766 tests), `npm run build` with the leak check, headless rides on a
  portrait touch screen (both cars, Head Home from the HUD, the house after). Not verified on a real phone.

Codex longer ride shots (2026-10-19; **owner approved commit/push to main**, owner refinement):
- Replaced the seven-second repeating camera cycle with one pass through alongside → face → behind → drone.
  Each view covers one quarter of the actual route, adapting to different takeoff/neighborhood timing in both
  cars. Only three automatic transitions; the final drone shot stays through arrival. Kept the 2.4-second
  glides, pause/takeoff/return guards and manual controls (now a 14-second hold). Manual overrides and an early
  Head Home take priority over completing the tour. No change to route speed or trip duration.
- Both-car full-ride regression runs through actual arrival with FSD off: all four views shown exactly once,
  each held at least 12 seconds, happy window pose retained, pause safe, next-trip reset/manual override intact.
  Updated the development preview's default face-shot times and scrub range to match the slower schedule.
- Changed: `config/ride.ts`, `ride/RideCameraTour.ts` and test, `ride/RideDirector.ts` and test,
  `scripts/ride-camera-preview.html`, activity/control docs and this handoff. Earlier harness/framing changes
  below are included in the same owner-approved commit. Check deployment separately from Git push success.
- Verified: full suite **756 tests / 109 files**, production build/strict typecheck, private-reference guard
  (**31 files / 18 references**, none leaked), and `git diff --check`. Browser preview: DeLorean face at 35 s,
  behind at 50 s, drone at 65 s; SUV face at 30 s. Console clean. No physical-device/performance/listening claim.

Codex harness bark cutoff + gentle ride camera tour (2026-10-19; **included in the owner-approved commit above**, owner request):
- Fixed the committed door request's bark gate: `RideOffer.anticipatingRide` ends when the human reaches the dog
  and starts harness preparation, before fitting finishes. No more automatic request barks during the leash
  walk, boarding or coast scene. Manual barking is preserved; cancellation resets the presentation timer.
- Every ride now tours alongside → face → behind → face → drone → face, with 7-second shots and 2.4-second
  glides. No FSD requirement. Takeoff finishes first; pause and the return fade freeze the tour. Manual view
  changes retain their quicker transition, then hold 12 seconds. New trips reset the clock.
- Moved the face camera outboard of the passenger window for a more direct, unobstructed face shot; portrait
  FOV preserves horizontal room for head turns. Existing happy wind/wag/look/pant animation is retained, as is
  the player's head-in/out choice. Drone terrain clearance and interrupted camera blends no longer jump.
- Added a development-only `scripts/ride-camera-preview.html`: actual `RideDirector`/cast, FSD off, scrub and
  freeze any automatic shot for both cars and all dogs. This helper is not a production build entry.
- Verification: **756 tests / 109 files**, production build/strict typecheck, private-reference guard
  (**31 files / 18 references**, none leaked), and `git diff --check`. Real-house regression proves request
  barking ends before harness completion; both-car integration proves the tour works with FSD off, repeats
  face shots and respects pause/manual override. Framing tests cover all 3 dogs × both cars × portrait/landscape
  and autonomous yaw extremes, including interruption/drone continuity.
- Browser: played door request → boarding → takeoff → automatic ride views with FSD off, observed the bark count
  stay fixed through boarding, and paused/resumed the ride. Inspected settled actual-director face shots in
  both cars with the new preview (Moke's face and occasional happy pant visible); preview console clean.
  No physical-phone/controller performance or listening claim. Final `moke.glb` is still carried forward.
- Files: `activities/RideOffer.ts` + real-house test, `core/Game.ts`, `config/ride.ts`, `ride/RideExcitement.ts`,
  new `ride/RideCameraTour.ts` + test, `ride/RideDirector.ts` + test, `ride/CoastDrive.ts`, `ride/dogWindow.test.ts`,
  the development preview, activity/control docs and this handoff. No decision or external asset change.

Codex distinct neighbors + background homes (2026-10-19; **owner approved commit/push to main**, owner references):
- Preserved the player's referenced façade and driveway route. Replaced scaled copies of it with six different
  neighbor architectures: Craftsman porch/stone bases/railings, tiled villa/arched door, ivory twin gables,
  sandstone courtyard, blue one-story cottage and entry tower. Side/rear windows prevent blank walls in reverse
  shots. Profiles differ in geometry/topology, roof silhouettes, storeys, porch, garage side and window layout.
- Expanded from **4 to 12 neighbors**. Each has a unique profile/colour/mirror combination. Eight frontage homes
  join the road; four background homes have shorter local paths and omit small garage/siding/railing detail.
  All remain original code-built scenery; supplied photos, addresses, people, logos and plate numbers are not
  copied, stored or shipped. No new gameplay area or characters, lights, textures or physics.
- `config/neighborhood.ts` owns profiles and the shared driveway-offset helper. `ride/neighborHouses.ts` builds
  the geometry; `departureHome` still batches the entire block (**20 meshes/materials**, versus 14 previously).
  Curbs on both sides now derive their gaps from the actual mirrored garage/driveway offsets. Terrain coverage
  extends to the background row; the original coast cut, driveway turn and both cars' behavior are preserved.
- Added tests proving six different geometry signatures/silhouettes, simpler far-house geometry, 12 unique
  combinations/background count, and retained surface clearance, apron joins, framing and resource disposal.
  The development preview adds a Neighbor detail selector to inspect every house without altering gameplay.
- Browser: inspected the Craftsman and twin-gabled façades in detail and the neighborhood/takeoff composition;
  console clean. No physical-phone/controller performance or listening claim.
- Verified: strict typecheck/production build with private-reference guard (**31 files / 18 references**, none
  leaked), full `npm test -- --maxWorkers=2` (**745 tests / 108 files**), and `git diff --check`.
- Files added: `config/neighborhood.ts`, `ride/neighborHouses.ts` and test. Modified since prior handoff:
  `config/ride.ts`, `ride/departureHome.ts` and test, `scripts/takeoff-preview.html`, activity/asset/home-reference
  docs and this handoff. Earlier uncommitted departure-route work is preserved.

Codex photo-referenced frontage + neighborhood street (2026-10-19; **included in the owner-approved commit above**, owner refinement):
- Refined the previous backdrop using the owner's four exterior photographs: tan two-story stucco, left front
  gable, blue-green board shutters, white tall windows, white-posted recessed porch, garage lintel/corbels and
  roof detail. No photograph was copied/stored/shipped; no address/house number or security sign is reproduced.
  Four neighboring façades reuse/scalably vary the same geometry, on both sides of the street.
- The driveway is now concrete up to the road, with sidewalk gaps/curb drops. The road runs across the front
  of the homes, continuing to either side, not straight out of the garage. `departureRoute` prefixes the coast
  path with a perpendicular driveway and smooth turn into its original lane. A **6.5 m/s** neighborhood cap
  applies before highway acceleration. DeLorean wheel takeoff is still on the driveway; SUV stays grounded.
- Replaced overlapping generic near-home boxes with the detailed neighborhood and excluded procedural palms
  from the house/driveway lot. Terrain matches the neighborhood grade without burying the original road cut.
  All façades and paving batch to **14 meshes/materials**, no new textures, lights, physics or per-frame geometry.
- Tests add driveway/street surface raycasts (including opposite neighbors), grounded-SUV surface clearance
  over the entire turn, route continuity/tangency, and preserve portrait/landscape hover framing, world-fixed
  scenery, resource disposal and both-car round trips. The hover test now samples the actual departure-prefixed
  route rather than the old coast-only route. The dev preview can select either car and a street overview/time.
- Browser: inspected the façade, neighborhood layout, SUV mid-turn and coast entry using the actual CoastDrive
  preview. Console clean. Physical phone/controller performance and listening are not claimed.
- Verified: `npm test -- --maxWorkers=2` **742 tests / 107 files**, `npm run build` including strict typecheck
  and the private-reference guard (**31 files / 18 references**, none leaked), and `git diff --check`.
- Changed since previous handoff: `ride/departureHome.ts` and test, new `ride/departureRoute.ts` and test,
  `ride/CoastDrive.ts`, `ride/hover.test.ts`, `config/ride.ts`, `config/cars.ts`, `scripts/takeoff-preview.html`,
  and activity/asset/home-reference docs plus this handoff. Prior uncommitted backdrop work is preserved/refined.

Codex home departure backdrop (2026-10-19; **included in the owner-approved commit above**, owner request):
- The hover reveal used to switch to the coast scene without the home it had just left. Added an exterior-only
  house façade and open two-car garage behind its starting position, with white fascia, windows, entry, driveway,
  lawn/planting and blue storage bins. Garage sizes reuse `GARAGE`; palette matches the stylized home. This is
  background scenery, not another playable room or a duplicate house simulation. Both cars share the scenery.
- Anchored it once to the departure position/yaw, never to the car, so it remains behind as the drive accelerates.
  Levelled the lot into the existing terrain; the apron ends behind the car rather than covering the road.
  Slightly wider/higher hover camera keeps the house/garage and wheel deployment together in view.
- Static scenery reuses `StaticSceneBuilder`, batched to ten meshes/materials; no per-frame geometry, extra lights,
  textures, colliders, external assets or private references. Coast disposal owns all retained resources.
- Added two tests: portrait/landscape takeoff framing, open-bay raycast, fixed-world placement after driving,
  nonintersection with the departing car, mesh budget and exactly-once resource disposal. Existing hover and
  both-car lifecycle checks also pass. Development-only `scripts/takeoff-preview.html` provides a time slider
  for inspecting the actual coast scene's takeoff at any point; it is not a production page.
- Final validation: `npm test -- --maxWorkers=2` **738 tests / 106 files**, `npm run build` (including strict
  typecheck and private-reference check: **31 files / 18 references**, none leaked), and `git diff --check` passed.
- Browser: inspected the takeoff in the real `CoastDrive` preview, adjusted the façade/camera composition, and
  played the normal game from the door request through boarding/coast entry and requested Head Home. No new
  console errors/warnings; game only reports the known missing final `moke.glb`. No physical phone/controller
  testing claimed; portrait coverage is a projection regression test.
- Changed: `config/ride.ts`, `config/cars.ts`, `ride/CoastDrive.ts`, new `ride/departureHome.ts` and test,
  new `scripts/takeoff-preview.html`, `docs/ACTIVITIES.md`, `docs/ASSETS.md`, and this handoff.

Codex ride excitement + animated flux capacitor (2026-10-18; **owner approved commit/push to main**, together with
the passenger/hover fixes below):
- **Go On A Drive** starts playful bark pairs immediately, continuing through the wait, harness and garage
  boarding until coast-drive entry. Cancellation/return stops them; pause freezes the cadence. Presentation
  only: these barks never trigger other NPC/activity reactions, answer another offer or randomly growl.
- Replaced the static cabin Y with a small animated blue-white capacitor panel: inward-moving charges, local
  electrical filaments and a breathing halo. One additive draw, no extra lights/particles or geometry allocation
  per frame. Optional `RideCar.updatePresentation(time)` keeps car-specific effects outside shared gameplay;
  garage/return, coast and development preview all drive it. Simulation pause freezes the effect.
- Verified strict typecheck, production build/private-reference guard (31 files / 18 references, none leaked),
  full tests **736 / 105 files**, and diff whitespace check. Added cadence/pause/reset/no-catch-up tests,
  capacitor ownership/disposal/time tests and coast-pause coverage. Existing both-car lifecycle tests pass.
- Desktop browser: capacitor visible through the windshield with no shader errors; door request immediately
  increases the bark count, repeated barks continue without input, and pausing holds that count unchanged.
  On coast entry the count stops at 25 and remains unchanged with FSD off; Moke is aboard.
  No physical phone/controller or subjective listening test claimed. Only the known missing-final-model warning.
- New files: `ride/RideExcitement.ts` and test, `world/fluxCapacitor.ts` and test. Also changed `Game`, ride/car
  config, `RideCar`, `DeLoreanCar`, `RideDirector` and test, `CoastDrive`, `scripts/car-preview.html`, activity/asset
  docs and this handoff. Previous passenger/hover changes are preserved below.

Codex passenger visibility + hover refinement (2026-10-18; **included in the owner-approved commit above**, owner bug report):
- Reproduced the missing dog with failing regression checks in **both cars**: a wall-close follow camera can set
  the dog's root `visible=false`, and ride ownership previously never restored it (unlike the human). This also
  explains a visible standalone leash apparently ending at nothing. `RideDirector` now restores the dog at start,
  every ride update and coast-scene transfer. Coast entry explicitly disconnects the walking leash.
- `Game` now hands rendering over immediately when a fixed update starts a ride; it no longer runs the rest of
  that house frame's controller/visibility logic afterward. Further fixed steps in that batch leave the house
  frozen. This removes the same-frame opportunity to overwrite/hide the newly owned ride visuals.
- Lowered the DeLorean's body lift from **1.05 m to 0.65 m**, with slightly smaller bobbing. Replaced the broad glow
  with four separate, merged blue wheel-pool quads; pools stay on the road as the body bobs. Brighter light-blue
  plumes and normal-blended pools keep their blue on sunlit asphalt. Still two transparent effect meshes and no
  new lights, particles, assets or physics. Tuning is in `config/cars.ts`.
- Expanded the real ride tests to include hidden-at-start and hidden-on-handoff dogs, passenger-seat parenting,
  and the actual harness/leash lifecycle in both cars. A new glow test checks all four pool positions, intensity,
  blending and road-relative height as the body bobs. Existing geometry/disposal, early-return and portrait
  framing checks still pass.
- Verified: strict typecheck, full `npm test -- --maxWorkers=2` (**731 tests / 103 files**), production build and
  private-reference check (**31 files / 18 references**, none leaked), and `git diff --check`. Desktop browser:
  inspected the model preview, played a DeLorean ride with **Moke visibly in the passenger seat**, checked the
  lower flight and blue wheel lighting, then selected Head Home. No console errors; only the known missing-final-
  `moke.glb` stand-in warning. No physical phone/controller testing claimed.
- Changed: `core/Game.ts`, `ride/RideDirector.ts`, `ride/RideDirector.test.ts`, `ride/hover.ts`,
  `ride/hover.test.ts`, `world/DeLoreanCar.ts`, `config/cars.ts`, and this handoff plus activity/asset docs.

Codex hover ride (2026-10-18; **commit and push to main approved by the owner**; preserves the garage-drive changes below):
- The DeLorean now opens its coast ride with a short wide-camera takeoff. Four wheel pivots rotate the hubs down,
  extend the tyres outward/lower and expose suspension struts. Lift starts before they can clip through the road.
  It remains about 1.05 m above the scripted road with slight bobbing; the SUV still drives on the road. The garage
  model stays grounded for boarding and return. `RideCar.hover` is an optional presentation capability, not an id
  branch in shared gameplay; tuning is in `config/cars.ts`, pure curves in `ride/hover.ts`.
- A soft light-blue underbody aura and merged thruster plumes use two generated 32×32 masks and two transparent
  meshes (no extra lights, particles or physics). All resources are owned/disposed with the car; spinning tyres
  stop in full hover mode. `scripts/car-preview.html` has a development-only Hover mode toggle.
- Added a direct **Head Home** HUD button for both cars, above Change View. It uses the existing return sequence
  after a 0.7-second fade rather than jumping forward along the road. Repeated clicks disable the button; pausing
  freezes the fade. The pause-menu button remains. Home/normal gameplay removes the HUD button.
- Automated tests cover wheel fold direction/reset, hover-only height, paused poses, portrait takeoff framing,
  both cars' early return during takeoff/start, duplicate requests and grounded garage cleanup. Existing disposal,
  model budgets, garage reveal and passenger camera checks still pass.
- Verified: `npm test -- --maxWorkers=2` (**730 tests / 103 files**), strict typecheck, production build and
  private-reference leak check (**31 files / 18 references**, none leaked), plus `git diff --check`. Browser:
  hover-mode model preview; actual DeLorean coast flight with seated passengers and view changes; direct HUD Head
  Home click, disabled return label, normal garage/home cleanup and drive prompt available again. No console errors;
  only the expected missing-final-`moke.glb` warning. Narrow portrait framing was tested by automated projection,
  not a physical phone or touch-device playtest. No GPU/FPS improvement claim.
- Changed for hover/return: `world/DeLoreanCar.ts`, `world/RideCar.ts`, `config/cars.ts`, `config/ride.ts`,
  `ride/CoastDrive.ts`, `ride/hover.ts`, `ride/hover.test.ts`, `ride/RideDirector.ts`, `ride/RideDirector.test.ts`,
  `ride/garageReveal.test.ts`, `core/Game.ts`, `ui/UIManager.ts`, `styles/main.css`, `index.html`,
  `scripts/car-preview.html` and the relevant assets/controls/activity/phase/decision/handoff docs. The owner
  subsequently approved committing and pushing these changes; check deployment status separately from Git push.

Codex garage-drive interaction (2026-10-18; **commit and push approved by the owner**, owner-requested refinement):
- Replaced the garage's bark prompt with **Go On A Drive** (`garage:ride`, shared RIDE action). Selecting it commits
  the ride directly and skips the human's second question; normal timed human invitations still ask yes/no.
  The human approaches at a brisk configurable 2.05 m/s. FSD uses the same door interaction.
- While waiting for the human/harness, the dog stays by the selected spot; movement, jump, tricks and competing
  interactions cannot pull them away. Camera control and barking remain available. The existing leash walk then
  takes over. Busy/blocked requests are disabled; pending requests release on cancellation, heist interruption or
  a ten-second claim timeout, and started approaches retain their existing stuck/timeout exits.
- The garage glow now fills the entire door face while retaining its edge halo and floor pool. Corrected disposal
  of the two generated alpha-map textures. Added direct-to-boarding/replay, duplicate-request, faster-approach,
  cancellation/timeout and filled-mask/texture-disposal regression checks.
- Verified: strict typecheck; targeted activity/FSD/glow tests (**70 passed**); full `npm test -- --maxWorkers=2`
  (**725 passed / 102 files**); production build and private-reference check (**31 files / 18 references**, no
  leaks); `git diff --check`. Desktop browser: reached the new prompt, selected it once with no bark, tried moving
  backward/jumping while held, entered the drive, used Head Home and confirmed the door action became available
  again. Inspected the whole-face blue pulse. No console errors; only the expected missing-final-`moke.glb`
  stand-in warning. No physical-device or controller hardware test claimed.
- Changed: `activities/RideOffer.ts`, `core/Game.ts`, `autopilot/FullSelfDog.ts`, `config/ride.ts`,
  `world/GarageDoorGlow.ts`, `activities/DogActivities.test.ts`, `world/GarageDoorGlow.test.ts`, plus this handoff
  and `docs/ACTIVITIES.md`, `docs/CONTROLS.md`, `docs/PHASE_6.md`, `docs/DECISIONS.md`. Included in the owner's
  subsequent commit/push approval with the hover ride.

Codex family-car refinement (2026-10-18; **commit and push to main approved by the owner**, alongside the rear-body work below):
- Refined the Model X-style SUV's nose/hood, swept J-shaped running lights, cleaner corner inlets, rear roof slope,
  smoked twin-guide tail lamps, hatch outline, lip spoiler, lower valance and dark slim-spoke wheels. The doors,
  passenger window, seating/head-out positions and shared ride gameplay remain unchanged (`world/FamilyCar.ts`).
- Added the owner's requested **OUTXTIME** rear plate (final spelling: no spaces), generated on a small canvas
  (`world/familyCarPlate.ts`, text in `config/cars.ts`). References remain unshipped; the SUV is still unbadged.
- Batched fixed opaque details by material within their moving assemblies, preserving named meshes and the rolling
  window. In the same development preview with no occupants, draw calls including shadows fell from **261 to 120**;
  rendered triangles changed from 78,618 to 81,692. This is a preview comparison, not a phone FPS measurement.
- Added checks for exact generated plate lettering, outward-facing/unobstructed rear mounting, mesh/triangle budget
  and resource disposal. Existing garage clearance, raised-door framing and both drivers' headroom checks pass.
- Final verification: `npm test -- --maxWorkers=2` (**723 tests / 102 files**), `npm run build` (includes strict
  typecheck and private-reference leak check; **31 files / 18 private references**, none leaked), targeted car checks
  after the plate spelling change, and `git diff --check`. Browser-inspected front/rear/side views, the exact plate,
  raised/closed falcon doors and seated passengers; the preview reported no console warnings/errors. No physical
  device test or new full gameplay playthrough claimed. The owner subsequently requested committing and pushing
  these changes to `main`; verify deployment status separately from Git push success.

Codex rear-body refinement (2026-10-18; **commit and push approved by the owner**, following published baseline `10a1f26`):
- Closed the real gaps between the DeLorean's gull-wing door backs, rear windshield and rear fenders. Added a
  fixed roof crossmember, broad rear pillars, framed/tinted quarter panes and rear glass, solid cabin bulkhead,
  shoulder surfaces, wheel-arch returns and rear corner/upper-tail closures (`world/DeLoreanCar.ts`). The rear
  assembly stays fixed when the doors open, and its details are still batched by material. The flux-capacitor Y
  now faces forward into the cabin rather than backward through the rear shell. No photos or external assets added.
- `world/cars.test.ts` now checks the formerly missing rear-quarter surfaces with rays on both sides, plus the
  shoulder, rear glass and opaque bulkhead, with the doors both open and shut. Existing camera framing, passenger
  poses, headroom, geometry budget and disposal checks also pass. Browser-inspected rear three-quarter and side
  views, including the seated passengers; no change to ride selection, gameplay or the SUV.
- Before the SUV work, strict typecheck, targeted car checks and build passed. An initial default-worker full run
  hit the existing five-second `DogPreview` test timeout; its isolated rerun passed, as did all **720** then-current
  tests with two workers. The final combined run above also passes with the three new SUV checks.

Codex follow-up (2026-10-18, owner refinement request; **commit and push approved by the owner**):
- Refined the DeLorean's brushed stainless roughness, inset opening windows, rounded bucket seats, fine 48-fin
  turbine wheels/lugs, headlamp lenses, perforated front hardware, rocker wiring, three-by-four rear exhaust
  cells, reactor deck/tanks and rear lights/exhaust. Geometry remains batched; no external model or photos shipped.
- Added owner-requested **DMC** front badging, **DeLorean** rear lettering and the fictional **OUTATIME** California
  plate. `world/deLoreanMarkings.ts` generates the artwork locally (system lettering/vector paths), with owned
  textures disposed along with the car. This is the explicit D34/D36 exception approved by this request, not a
  general branding-policy change or a claim of an official licence. No personal registration is used.
- Garage reveal now cuts to the **front three-quarter camera** as soon as they enter, before the doors rise, and
  stays there while the dog and human board. `RIDE.garageReveal` controls framing. Taller views widen vertically
  to keep the complete car and raised doors on screen; normal gameplay/coastal cameras are unchanged.
- Added regression checks for badges, all texture disposal, and both cars' complete raised-door framing and held
  boarding camera at desktop and narrow portrait aspect ratios (`ride/garageReveal.test.ts`).
- Verified: `npm run typecheck`, `npm test` (**719 tests / 102 files**), `npm run build` (private-reference check
  passed) and `git diff --check`. Browser-inspected the generated plate, badges, body and open doors, and played
  into the new front-view garage sequence; that fresh game tab reported no console errors. No physical-device
  test claimed. The preview's Front reveal and License plate views make the refinements easy to inspect.

Codex (2026-10-18, owner-requested second ride car; included in the owner-approved DeLorean release):
- Reviewed Claude's garage/ride, household selection, passenger poses and recent Phase 6 history. Synced the clean
  checkout from `3d4a4a0` to `42fb3f2` with a fast-forward. Baseline: typecheck, 703 tests and production build passed.
- Added a procedural **DeLorean time-machine homage** (`world/DeLoreanCar.ts`): silver wedge body, quad headlights,
  turbine wheels, two roof-hinged gull wings, rear exhaust stacks/equipment, exposed cables and blue light strips.
  The supplied reference photo is not stored, imported or distributed. No downloaded model, branding or film audio.
- `world/cars.ts` draws one of each car in a shuffled pair, persisted as `imdog.cars`. **Each accepted ride** consumes
  one turn at boarding (not opening the menu or changing scenes). Both cars appear equally in completed pairs;
  without browser storage the fallback is a fair random pick. Development-only `?car=delorean|family` fixes the
  choice for visual testing without consuming a turn. There is no player-facing car menu.
- Both cars implement `RideCar`: per-car seats, window, head-out pose and door/wheel animations. The garage chooses
  behind the closed door; `RideDirector` passes that same ID into the coast scene and keeps it through the return.
  Only the selected car is instantiated; replacing it disposes its geometry, materials and reflection texture.
  The existing SUV's look and the shared activities/input/FSD are unchanged. The lower car has lower seats and
  window-height close-up camera framing. A stylized open passenger window keeps the existing head-out interaction.
- Static DeLorean details are batched by material inside each moving assembly. Blue strips are emissive geometry,
  not new point lights. Tests cover balanced picks/storage failure, door/garage clearance, disposal, both drivers'
  headroom, all dogs' head-out/paws-in poses, and both cars' full boarding/drive/return sequences.
- Developer visual check: `http://localhost:5173/scripts/car-preview.html` (not a production build entry).
  Verification: `npm run typecheck`, `npm test` (**714 tests, 101 files**) and `npm run build` passed; production
  leak check passed (31 output files / 18 private references). `git diff --check` passed. Browser checks covered
  garage boarding, the coastal drive, Change View, pause/Head Home and return to the living room; the lower
  passenger close-up now frames the dog correctly. The model preview covered raised doors, both humans and all
  three dogs. A fresh production-preview startup reached play without console errors. No physical phone/controller
  test or claim of measured mobile FPS. The dev console retained a
  transient HMR export-rename error from editing (resolved by reload), plus existing stand-in-model and shader
  precision warnings; these are not production-build failures. A house interaction prompt can briefly linger
  over the ride (existing ride UI issue; not changed by the car addition).

Claude Code (2026-10-17, owner: "Make the garage door pulse with blue light when the dog looks or passes by the door
to indicate that there is an adventure close by"): `world/GarageDoorGlow.ts` (tested): `doorGlowWanted` says when (a
ride can be asked for, i.e. `RideOffer.garageBark.enabled`, not mid-ride; he's within `near` 2.2 m of the door, or
within `lookRange` 6.5 m facing it within `lookAngle` 0.4 rad; never from the Garage side), and `GarageDoorGlow` draws
it: two blue planes (round the door's edges, and on the floor in front) masked by gradients drawn in code, a tint
rather than added light so it stays blue on the pale walls; fades in 0.5 s, out 1.2 s, pulsing 0.8 times a second;
hidden when off (no draw calls, no lights). Tuning `RIDE.doorGlow`; wired in `Game.updateGarageGlow`. Checked: unit
tests; screenshots in the game near the door, from across the room, and turned away (fading). Not checked: a phone.

Claude Code (2026-10-17, owner's screenshot of the live ride: "Moke tongue is sticking out too much, don't keep the
tongue wagging the whole time only a few times randomly. Make the dog look like they are actually riding in the car
with just the head and neck sticking out the car and not look like they are floating outside the car window"):
- **Pose** (`RIDE.dogInCar.headOut`): lower and a little tipped nose-up, so only his head and neck are above the
  sill (the rest of him inside, behind the door; no paws through it), his head out past the glass (mouth at car x
  ≈ −0.98). Checked with renders from the Alongside view, close up and from below the door outside.
- **Tongue now and then** (new `MokeAnimationState.tongue`, 0..1, set by the ride; `RIDE.pant`): with his head out,
  a pant starts every 6–13 s (random) and lasts 1.4–2.8 s, easing in and out; the tongue comes a little way out
  (shorter than before) and flaps. Otherwise his mouth is closed; the happy squint in the wind stays. Reset to 0
  outside the drive.
- Checked: unit tests; the whole ride (no errors). Not checked: a phone.

Claude Code (2026-10-17, owner: "Don't make the front paws stick outside the car they look like they are coming thru
the door. Make the dog position in the car same as last time"): back to the earlier head-out pose (same height, turn
and head lift, no tilt), moved 12 cm in from the door (`RIDE.dogInCar.headOut.x` −0.43 → −0.31), which the old pose
needed too: its front legs came down outside the door. His head is still out past the glass (mouth at car x ≈ −0.99,
the glass ≈ −0.9) and the happy wind face stays. Checked with renders from outside the door, the drive's views and
the whole ride (no errors), and the unit tests. Not checked: a phone.

Claude Code (2026-10-17, owner: "Fix as the dog isn't sticking their head out the car door when driving make that
the default and make the dog happy with a big smile and tongue wagging during the drive. The air is blowing in their
face"):
- **Head out, for real** (`RIDE.dogInCar.headOut`, applied in `RideDirector`; head-out was already the default, but he
  floated at the window line, his whole body over the door, his head barely past the glass): now up on the seat
  at the window, tipped nose-up against the door (new `pitch`, rotation order YXZ), his front paws over the sill and
  his head out past the glass (mouth at car x ≈ −0.95, the glass ≈ −0.9), lifted a little (`headPitch`). Tuned with
  renders (and a low view of the door so no hind paw comes through it).
- **Happy in the wind** (`ToonMokeVisual`, only when `wind` is high, i.e. head out; every dog, D29; nothing changes
  otherwise): a wide open grin, a happy squint, and the tongue hanging well out, a little down, wider, flapping side to
  side (`tongueRest` keeps its place in the mouth).
- Checked: unit tests (699); renders from the drive's views and close-ups; the whole ride with `?human=man` (no
  errors). Not checked: a phone.

Claude Code (2026-10-17, owner's phone screenshot of the Garage: "Fix the driver when they are sitting in the car since
their head goes above the windshield. Fix the headlights as they are too long into the fender and don't look like
headlights with the white lamps. The drive is beautiful but Make the drive about 20sec shorter"):
- **Driver's head:** measured it: the man's head top (~1.57 m) was ~5 cm above the glass over the driver's seat (1.52 m).
  The driver's seat now sits lower, as an SUV's does (`FamilyCar.SEATS.driver.y` 0.62 → 0.5; the passenger seat, the
  dog's, is unchanged). New test `ride/driverHeadroom.test.ts`: both household humans, posed at the wheel exactly as
  the ride does, keep at least 5 cm under the glass.
- **Headlamps** (`FamilyCar`, `LAMP`): an almond lamp at each corner that stops at the corner (no more running back
  along the fender, no hooked strip); silvery glass over a chrome reflector, two round, softly lit lamps in grey bezels,
  and a thin light line along the bottom edge only.
- **Drive ~20 s shorter:** every stretch of the coast kept, driven faster: `SPEED.cruise` 18.5 → 25.5 m/s (about
  57 mph; exported for the traffic test). Simulated with the drive's own speed curve: 76.5 s → 56.6 s; in the game, 78%
  of the way took 43 s (was 59 s). The sunset still sets as it ends (it follows progress).
- Checked: unit tests (699), build; headless renders of the car (front, three-quarter, close) and the whole ride with
  `?human=man` (no errors; his head under the glass in the Garage). Not checked: a phone.

Claude Code (2026-10-17, owner after seeing the household woman: "Remove the shadow from her face since it looks like
a beard. Make her features more Asian and skin a shade darker. Make her hair darker and less grey more dark brown.
Make her shorter compared to the male"): all in `HOUSEHOLD_WOMAN_LOOK` through new optional `HumanLook` settings (the
man and the courier are unchanged: every default is his old value). `features.evenLight` bends her face's normals
toward the front (`evenlyLit`), so the key light no longer shades her lower face and jaw; almond eyes tilted up at
the corners (`eyeTilt` 0.12 rad, `eyeHeight` 0.86), `lidRest` 0.36, a smaller, flatter nose (`nose` 0.78), straighter
brows (`browArch`); skin `#e2b089`; hair `#4b2e1d` with warm highlights and a warm shade tint (`hairTint`) and less rim
(`rim.hair`, replacing `clothRim` with `rim.cloth`); height 0.85 (about 1.50 m, was 0.9). Checked: unit tests; headless
renders standing beside him (front, three-quarter, close-up) and in the real game with `?human=woman` (the Padres,
the phone, relaxing, folding, sipping, chopping carrots), no console errors. Not checked: a phone.

Claude Code (2026-10-17, owner request: "Add another NPC Human this will be a female who will do all the same
activities as the male. The female will be a shorter Asian lady wearing a dark green dress that is v neck and down to
the ankles. Hair will be light brown. It will be random if the NPC will be a male or female but will be distributed
evenly over time"; D35):
- **Who's home** (`human/household.ts`, `HUMAN.household` in `config/human.ts`, `Game.whoLivesHere`): one of them per
  visit (page load), from a shuffled round of two each saved in localStorage (`imdog.household`), so it's random and
  exactly even over every four visits; a coin flip without storage. `?human=man` / `?human=woman` for testing.
  `SockHeistRuntime` builds the chosen look (`humanLook`).
- **Her look** (`HOUSEHOLD_WOMAN_LOOK` in `human/StylizedHumanVisual.ts`, `figure: 'woman'`): see
  `docs/HUMAN_SYSTEM.md` → Look. New on `HumanLook`, all optional (the man and the courier are unchanged): `figure`,
  `height`, `clothRim`, `lidRest`. The skeleton and meshes now sit in an inner `body` group scaled by `height`.
- **Shorter without new animation:** `HumanVisual.scale` and `HumanAnimationController.scale` (metres in → rig units:
  speeds, seat and surface heights, look and reach points); set by `Human` and `RideDirector.start`. `Human.eyeHeight`
  scales too (speech bubbles).
- **Checked:** unit tests (her model: one skeleton, no jeans, the dress to the ankles, long hair, ~10% shorter;
  scaled seat and reach; the household pick even, random, never long runs, safe without storage). Headless renders of
  both side by side standing, walking, sitting, kneeling with a treat and lounging; fixed on the way: the skirt's back
  panel twisting into a grey sheen mid-stride, a raised knee through the skirt, the V neckline dipping under the
  bodice, the face locks poking out. In the real game with `?human=woman`: her routine (reading, the Padres, relaxing,
  the phone, chopping carrots, folding, calling Moke) and the whole ride (asking, harness and leash, the Garage, the
  drive at sunset, home), no console errors.
- Not checked: a phone; the Sock Heist chase and trade played through with her by hand (same code path as the man);
  her look from every in-game camera.

Claude Code (2026-10-17, owner request: "Verify how the other cars are on the drive as cars in front disappear...
Remove the FSD button during the drive and replace with 'Change View'... sunset at the golden hour and the drive ends
just as the sun is setting... a song more edgy and dark for a brooding drive with purpose... lower deep baselines"):
- **Traffic** (`ride/traffic.ts`): confirmed the bug: the cars ahead drove at 12 m/s, we at 18.5, so we caught them in
  seconds and they were moved 250 m ahead in plain view; oncoming cars came round 450–750 m ahead, also in view. Now
  the cars ahead go a touch quicker than us (`Traffic(curve, cruise)`), so we follow them down the coast, and anything
  coming round does so 1 km ahead. Tested (`traffic.test.ts`: nothing jumps while within view, someone's ahead nearly
  all the way).
- **Change View** (`#btn-ride-view`, `UIManager.setRideView`, `RideDirector.viewName`): the FSD button is hidden for
  the whole ride; on the road a Change View button takes its place (naming the view). Checked in the game at phone
  size: shown only on the road, a tap changes the view, FSD back after.
- **Golden hour** (`CoastDrive.light`, `SUNSET`): the sun from ~9° up to the horizon over the drive (by its progress),
  ahead and to the right over the sea, with a disc and a glow; the sun's light, the sky (a dome coloured round the
  sun), the haze, the clouds, the headland and the sea warm and darken. The car's paint reflects less (it read silver).
- **"Last Light"** (`audio/music.ts`) replaces "Neon Coastline": D minor, a sawtooth bass an octave down pulsing in
  eighths (new: `bass.wave`, `tone`, `octave`, style `pulse`). **Reworked the same day** (owner: "too Japanese
  inspired versus 80s synth pop"; their reference was an Instagram reel the session couldn't open): the 8-bit console
  voices, the slides into notes, the wide vibrato and the melody's A–B♭ half-steps read as Japanese, so it's now an 80s
  polysynth and drum machine (new, all optional on `Band`: `lead.synth`, two detuned saws through an opening filter;
  `comp.pad`, sawtooth strings; `arp`, a sixteenth-note arpeggio (a new `arp` voice); `deepKick`; and a real gated
  snare with a body and a hard gate). 100 BPM, a new hook over Dm–B♭–C and Gm–B♭–C–A, no slides. Per-part levels and
  the gain are from offline renders (in its gain note). The other tunes are unchanged.
- **"Sundown Run"** is now the ride's song; "Last Light" is kept as the backup (owner: "keep that as a back"), picked
  by `MUSIC.rideSong` in `config/audio.ts`. The owner first asked to use a commercial synthwave track by name: it's
  all rights reserved (Bandcamp), so it isn't used or copied, and the owner chose an original "in that style, faster
  pumping beat and rolling sixteenth note". A minor, 118 BPM: four on the floor, a bass rolling in sixteenths (new
  style `roll`), sawtooth pads ducking on every kick (new `pump`, a chord bus whose gain dips per kick), open hats (new
  drum `open`), the gated snare and a detuned sawtooth lead. Tests cover both ride songs.
- **Then reworked to the reference's tempo and tones** (owner sent a screen recording of the track playing: "try for
  something like this tempo and beat tones"). Its audio was analysed in the session's scratchpad (a throwaway Python
  venv with numpy/scipy and a bundled ffmpeg; nothing added to the repo, the recording isn't stored): ~80 BPM, a kick
  every beat (~54→46 Hz), the snare on 2 and 4 with a ~300 ms room tail, open hats on the "and"s, sixteenths rolling
  in the 300–1500 Hz range, a sustained sub (≈ E1–C2) loudest of all and ducking each beat, dark highs. Melody and
  chords weren't transcribed. "Sundown Run" is now 80 BPM with a sub (new `sub` voice, a held triangle two octaves
  under the rolling line), the rolling line an octave up (`octave: 12`), the bass and sub ducking with the pads (`pump`
  now covers them), louder hats (new `hats`), a ringing snare (new `snareTail`) and a lower kick sweep. Rendered and
  measured the same way: every band from 20 Hz to 11 kHz within ~2 dB of the reference. Gain ×1.8 (see its note: the
  sub makes it louder full range, a phone can't play it).
- Not checked: on a phone; either song by ear.

Claude Code (2026-10-17, owner's phone screenshot: the Dog Logic card "CAR + WINDOW = WIND IN MY EARS" ran off both
sides; "Fix the wording for this and others so it doesn't get cut off"): the card's equation now wraps between whole
pieces (each term with its "+" or "=", `.discovery-term`, built in `UIManager.renderEquation` and the starting markup in
`index.html`), and the card is never wider than the screen. Checked headless at 320×568, 390×844 and 844×390 (a
fit audit of every Dog Logic equation, all 27 interaction prompts, the longest objective lines and the ride's
controls toast): the old card overflowed for most equations at 320 px wide; now nothing runs off or is clipped.

Claude Code (2026-10-17, owner request with a photo of their car's front: "Make the headlights more like the actual
car. When the human goes to the car make sure they are wearing the socks and shoes. When the human enters to exits the
car have the door open and close so they can get out. The drive is still a little long make it 30 seconds shorter";
pushed to `main` at the owner's request):
- **Headlamps** (`FamilyCar`, `LAMP`, `lampPoint`): long and swept, thin toward the middle and taller at the corner,
  wrapping onto the fender; a smoked lens over chrome and a projector; the thick light strip along the bottom,
  hooking up at the outer end.
- **Socks and shoes:** `HumanLook.outing` (the household human: charcoal socks, navy sneakers, white soles), built as
  their own skinned meshes on the body's skeleton and shown by `setGoingOut` (optional on `HumanVisual`). The game
  dresses them with the harness and undresses them when it comes off (`Game.harnessOn`). Tested.
- **The driver's door** now opens (`FamilyCar.setDriverDoor`, its window in it): in the cinematic the human walks
  round clear of its swing, opens it, ducks in, and it shuts; at home it opens, they climb out, it shuts
  (`RideDirector.humanToWheel`, `stepThroughDriverDoor`, `OUT`, `HOME`; the scenes after it moved 2 s later). Tested.
- **The drive 30 s shorter:** the road starts at the bottom of the hill and ends partway up the grade (1.36 km) at
  18.5 m/s; a full ride in the game drove for 77 s (was about 106).
- **Checked** in the game, headless: the human in shoes walking to the car, opening the driver's door and getting in;
  coming home, getting out and the door shutting; the headlamps from the photo's angle. Not checked on a phone.

Claude Code (2026-10-17, owner request with four photos of their car: "Update the car to closer match the model x with
the black wheels and red brake calipers. The roof still isn't right. Make the drive a minute shorter and allow Moke to
move his head around and see the view of the passenger side beach when driving"; then third person only, the paw
changes the view; pushed to `main` at the owner's request):
- **The car** (`world/FamilyCar.ts`): black turbine wheels (ten swept blades, `turbine()`), brake discs and red
  calipers that stay put while the wheels turn; the roof flatter across with defined sides, black glass over it (the
  windscreen tinted black above the front seats, `SCREEN_CLEAR`; the falcon doors' roof glass and the rear window
  opaque glossy black), the roof's peak moved back over the second row with a longer, more raked windscreen; chrome
  round the tops of the windows; flush chrome door handles.
- **The drive** ~a minute shorter: the road starts lower down the hill and ends a little lower up the grade (1.55 km),
  and the car cruises at 15 m/s (`SPEED`): `expectedDuration` 114 s (was 172); a full ride in the game drove for about 106 s (was about 163).
- **Looking around** (`RideDirector.look`, `RIDE.look`): look input (mouse, right stick, drag) turns his head on the
  road; left alone for 4 s (or with FSD) he looks about at the beach himself. Tested (ahead and back, always out of
  his window). The cameras stay third person: a first-person "his view" was tried and dropped (owner: "I prefer
  having 3rd person view of Moke when driving").
- **The ride's buttons** (owner): the paw (interact) changes the view, like Trick; Jump puts his head in or out.
- **Checked** headless: the car from the front, side, back, above, doors shut and open; his head turned ahead and
  back in the alongside view. **Not checked:** on a phone (look-around by touch drag, the frame rate).

Claude Code (2026-10-17, owner request with a photo of their car: "Make the car look more like my Tesla Model X
including the falcon doors"; pushed to `main` at the owner's request): **the family car rebuilt** (`world/FamilyCar.ts`).
- One smooth body lofted from shape functions (`section`, `topAt`, `sideX`): a rounded nose and hood, swept-back
  headlamps with their light strip, a thin chrome strip across the nose, a dark lower intake, chrome fog-lamp trim,
  wheel arches cut into the shell, tail lamps; the front doors' and the falcon doors' panels are cut out of the same
  shell. The glasshouse is lofted too (`houseRim`, `roofAt`): the panoramic windscreen sweeping up over the cream
  seats (now four: two in front, two captain's chairs), tinted roof glass in the falcon doors, a tinted rear window,
  chrome along the windows, black pillars. The paint and glass reflect a small canvas sky (`reflections`).
- **Falcon-wing doors** (`setFalconDoors(0..1)`): each turns at the roof's spine and folds back at the top of its
  window, so open they stand up and reach out like wings (under the Garage ceiling; tested). In the ride the car
  raises them as the two of them come into the Garage and lowers them before backing out, and again when they get
  home (`RideDirector`; tested).
- Kept: the API (`SEATS`, `WINDOW`, the passenger door and window, `roll`), so the ride and the Garage are unchanged.
  No logo, badge, brand name or number plate (D34); the owner's photo isn't in the repo.
- The drive's face view moved a little (the new mirror was in the way).
- **Checked** headless: renders from the front (the photo's angle), the side, the back, above, doors shut and open;
  the Garage cinematic in the game; the drive's views. 95 files / 682 tests, the build and the private-photo check pass.
  **Not checked:** on a phone.

Claude Code (2026-10-17, owner feedback after riding it on the live site: the human see-through in the Garage, the
trees, the right side of the road, choppy with black empty space, palms, "the ocean on the right with people swimming
and picnic'ing", like a still of a real Del Mar → Torrey Pines drive, the harness like Moke's real one (a photo), and
"more edgy like a Miami Vice" music; pushed to `main` at the owner's request): **the ride reworked**.
- **The see-through human:** the ride begins inside a game frame whose heist update had just faded the human (they
  were between the camera and the dog), and that update doesn't run during the ride, so they stayed faded. The ride
  now keeps them solid every frame (`RideDirector.update`), and they sit at the wheel (seen through the windscreen)
  instead of vanishing once in. Tested (`RideDirector.test.ts`).
- **The route** (`ride/coastRoute.ts`): one way **south**, the ocean on the right (his window's side), in the
  right-hand lane (tested): down the hill, over the lagoon, ~1.1 km along Torrey Pines State Beach, up the grade to
  the reserve; ~1.77 km, about 3 minutes; home is a fade. A two-lane road with bike lanes and a guard rail, the land
  built round it (`landHeight`, `roadAt`), the bluff falling away seaward up the grade so the sea stays in view.
- **The scene** (`ride/CoastDrive.ts`): a GPU-animated sea (turquoise shallows to deep blue, rolling white water),
  `ride/beachLife.ts` (~700 instanced people: swimmers, waders, picnics, sunbathers, families, surfers, walkers,
  umbrellas, towers), `ride/palms.ts` (fan, date and queen palms, instanced in stretches), `ride/traffic.ts`, scrub,
  clouds, a hazy headland, signs (Los Peñasquitos Lagoon, the beach, the reserve).
- **Smoothness:** the car's heading came from the path's 2 m points and stepped every few frames (the choppiness);
  it's now taken from interpolated points either side (tested: under a degree per half metre). The view changes
  glide. The sea's normals are no longer recomputed on the CPU each frame: `update` is ~0.34 ms. The cameras are kept
  above the land as built (the old clamp used the land before the road was cut in, so at the start the camera sat
  high on the hill looking at grass). Views: alongside (first), his face (low, against the sky, the beach behind),
  behind, the drone.
- **The harness** (`player/Harness.ts`): a soft mesh vest with edging, a buckle and the leash ring; colours per dog
  in `DogLook.harness` (Moke: light blue, teal buckle, black leash, from the owner's photo).
- **The song:** "Neon Coastline" replaces "Coastline Cruise" (`audio/music.ts`): A minor, 124 BPM, a sequenced
  sixteenth bass (`bass.style 'sequence'`), brass stabs, a gated snare (`band.gatedSnare`), a square lead with a
  dotted-eighth echo; gain set from an offline render to match "Aloha, Moke".
- **Checked** headless (SwiftShader): renders along the whole route in every view, the palms and the harness close
  up, the full ride in the game (offer, harness, Garage, drive, home). **Not checked:** on a phone (its frame rate:
  about 500k triangles a frame with shadows), or the song by ear.

Claude Code (2026-10-17, owner request: "add a way to trigger the ride, if Moke stands by the garage door give an
option to bark and look at the door and the NPC will offer a ride"; pushed to `main` at the owner's request): **the dog can ask for a ride** (D33 refined).
- `RideOffer.garageBark`: a **Bark at the Garage Door** prompt at `RIDE.askAt` (in front of the door) while no ride
  is offered or under way; any bark that close does the same (`noteBark`). It barks, he looks at the door for 2.5 s
  (`Game.garageLook`), and the offer comes due now: the human comes over once free and says `RIDE.lines.asked`.
  Yes/no as before. FSD has an `askRide` routine (weight 0.5, every 10 minutes at most).
- **Checked in the game** (headless, real physics, screenshots): the prompt in front of the door, the look, the human
  asking 2.8 s later with the new line, yes → the ride started. Test: the prompt, a nearby bark asks and a far one
  doesn't, the asked line, the prompt back after a no. Not checked on a phone.

Claude Code (2026-10-17, owner request: "start 6.4 garage and the car and 6.5 the ride before the others"; pushed
to `main` at the owner's request): **6.4 the Garage and the family car** and **6.5 going for a ride**.
- **The Garage:** `world/home/Garage.ts` (shell, shelves, bikes, charger, bins), a doorway in the living room's south
  wall left of the TV (`LivingRoom` option `garageDoor`; the opening is a collider: locked in play),
  `world/GarageView.ts` (the door, the roll-up door, the driveway glimpse), `GARAGE` in `layout.ts`.
- **The car:** `world/FamilyCar.ts`, an original, code-built black SUV in the shape of their Model X: a rounded
  extruded body with the front doors' opening through it, a panoramic windshield, a painted roof, a light bar, aero
  wheels. No badge or brand name anywhere (tested). The passenger door opens, its window rolls down.
- **The offer:** `activities/RideOffer.ts` (every 5–10 minutes, `config/ride.ts`), "Go for a Ride!" or a bark is a
  yes; walking off or 15 s is a no. Harness and leash: `player/Harness.ts`. The leash walk steers the dog to heel
  with FSD's route-following (`FullSelfDog.followOnLeash`); held up, he's brought to heel. FSD hands over once he's
  said yes (no steering or presses until he's home).
- **The ride:** `ride/RideDirector.ts` (the cinematic out and home, poses the real dog and human visuals, fades, the
  drive in between), `ride/CoastDrive.ts` (the coast road to Torrey Pines and back, a separate 17 KB chunk) and
  `ride/coastRoute.ts`. While it runs `Game.frame` hands it the screen and the house stands still. Pause → HEAD HOME.
  New: `MokeAnimationState.wind` (ears streaming), the song "Coastline Cruise" (`audio/music.ts`,
  `AudioManager.rideMusic`), Dog Logic CAR + WINDOW = WIND IN MY EARS (car and wind icons).
- **Checked in the game** (headless, real physics, rendered screenshots at every stage):
  - a full ride as a player, about 3½ minutes of driving;
  - with FSD: asked at 6 s, yes at 8 s, at the door at 14 s;
  - views cycling on their own;
  - pause → HEAD HOME → home in about 30 s.
  
  Afterwards the human resumed their day, the harness was off, the Dog Logic was learned, FSD carried on, and there
  were no console errors. Fixed along the way:
  - the car stalling 20 cm before the end;
  - FSD running off during the harness;
  - the dog blocking the human on the leash (now at heel);
  - the see-through human in the cinematic.
- **Not checked:** on a phone (the drive's frame rate), or by ear (the song); the owner hasn't seen the car or the
  coast yet.
- Tests: the garage locked (nav and physics), the car's parts and no badge, the route (no jumps, the sea on his side
  coming home, the climb), the offer (timing, yes, bark, no, ignored), the whole ride end to end (director), FSD's
  yes and the leash. 95 files / 679 tests, typecheck, build and the private-photo check pass.

Claude Code (2026-10-16, owner request: plan Phase 6, then the owner's answers; pushed to `main`
at the owner's request): **Phase 6 approved** (`docs/PHASE_6.md`, D30–D34) and **6.1 Halloween built**.
- **The switch:** `config/seasons.ts` (17 Oct – 1 Nov, both included, local time). `PlayerSettings` gains
  `halloween` (auto/on/off) and `costumes`; the pause screen shows both; Choose Your Dog shows a COSTUME button while
  it's Halloween (the same setting).
- **Trick-or-treaters:** `DoorDelivery` picks the visit when the bell starts (`visit`: courier or trickOrTreat).
  Trick-or-treaters: candy bowl at the door (`FrontDoor.holdCandy`), then a `biscuit` step (the human brings a
  pumpkin biscuit, a new `Treat` type, and hands it over, or puts it down after 25 s). `onDefended(visit)`; Dog Logic
  DOORBELL + COSTUMES = FRIENDS (new `pumpkin` icon). `world/TrickOrTreaters.ts` (three code-built children).
- **Costumes:** `player/DogCostume.ts`; `DogProfile.costume`; a new optional `head` socket on both dog visuals
  (`socket_head` in `MOKE_3D_SPEC.md`). Worn by the dog in play (`Game.dressDog`) and on Choose Your Dog
  (`DogPreview.setCostumes`).
- **Decorations:** `world/HalloweenDecor.ts`, positions in `config/halloween.ts`; a shelf by the front door with the
  candy bowl and biscuit jar (`FrontDoor`).
- **Checked in the game** (headless, Halloween forced on):
  - Choose Your Dog in costumes; each dog up close (front, side, back); the decorations; a visit with the children
    at the open door and the bowl held out.
  - The biscuit handed over and DOORBELL + COSTUMES = FRIENDS learned.
  - FSD through two visits: it barked, waited and was fed within a second of the biscuit step, with no failed
    routines.
  - The COSTUME button turned them off, ticked the pause-screen box off and saved.
  - Off and Auto (today, 16 Oct, is outside the window): no decorations, the courier as usual.
  - No console errors.
- **Not checked:** on a phone, or by ear (no new sounds); the costumes' look hasn't been judged by the owner. Auto
  turns Halloween on from 17 October by the player's own clock.
- Tests: the date window and the setting, the costumes on every dog (sockets, size, taking them off), the
  trick-or-treat visit (candy, biscuit by hand, biscuit on the floor), the courier outside Halloween. 92 files /
  666 tests, typecheck, build and the private-photo check pass.

Claude Code (2026-10-16, owner request: "Mark this phase as complete"): **Phase 5 closed** and tagged
`phase-5-complete`, as Phase 4 was. `docs/PHASE_5.md` (status, milestones done, where the success criteria
stand, what was added during the phase, what's carried forward), `AGENTS.md`, `README.md` and this file updated; Phase 6
suggestions below. Docs only; the closing commit (`16c5024`) is the one tagged. The published game is `840a210`
(deployed to GitHub Pages and www.im-dog.com, both green). **The tags aren't on GitHub yet:** the cloud session's
GitHub access refuses tag writes, so `phase-5-complete` (on `16c5024`) and `phase-4-complete` (on `1995ef7`, also
never reached GitHub) need pushing from the owner's own clone:
`git tag -a phase-5-complete 16c5024 -m "Phase 5 complete: FSD, Full Self Dog"` (and likewise for Phase 4), then
`git push origin phase-4-complete phase-5-complete`.

Claude Code (2026-10-16, owner request: during FSD the dog waits out its moments with the human, and the human
answers the door faster; pushed to `main` at the owner's request).
- **The door:** the human used to wait out the dog's guard barks (7.5 s), then walk at 1.05 m/s, while FSD left
  8 s after its bark. Now they set off at once ("Coming, Moke! I'll get the door.") at
  `HOME_ACTIVITIES.delivery.answerSpeed` 1.8 m/s (his guard barks carry on meanwhile). FSD barks, steps into the
  corner beside the door (`FSD.doorWaitAt`, out of the human's way down the hall), then waits until
  `DoorDelivery.inProgress` is over (door opened, package in, door shut), up to `FSD.doorWaitFor` 60 s.
- **The human gets free for the door:** a barked-at door (`DogActivity.urgent`) now calls off a game of fetch or tug
  (`yieldsHuman`; `HumanActivityController.claim(role, true)` takes the human from a role that `yields`) and no
  longer waits for a Treat Hunt he's searching on his own (`TreatHunt.holdsHuman` is false while the treat's hidden
  and they're not pointing; the hints wait for them, and the point claims them again later). Chores aren't
  interrupted, and nothing but the urgent door gets past a hunt. Before this, a ring during a hunt kept the door
  unanswered until the hunt ended, and FSD gave up at the door.
- **The hamburger patty:** FSD used to react only once the human was already holding it, and only waited 8 s. Now
  it starts as soon as the reward is on its way (`rewardComing`) and stays within `FSD.stayWithin` 0.8 m of the human
  (a new `stayWithHuman` step: follows them, still when close) until fed, up to `FSD.rewardWaitFor` 45 s.
- Checked in the game (headless, real physics, FSD driving), each from a random household:
  - human nearby: door open 2.8 s after the bark;
  - human in the gym: 12.8 s, 1.8 m/s the whole way, no detour round the dog;
  - human mid-game of fetch: they put it down at once, door open 7.5 s after the bark;
  - human refilling the bowls (a chore): they finish (6 s), then come at 1.8 m/s.
  
  The dog waited in the corner every time and moved on within a frame of the door shutting (no failed door
  routines). The patty, three runs: he followed the human to the slider at about 0.8 m and was fed (once straight
  after a delivery). The Treat Hunt case was checked by hand: hunt under way, bark at the door, the delivery starts
  at once and finishes, and the hunt carries on.
- Tests: FSD waits at the door until the delivery's done, and stays with the human for the patty; the human sets off
  at once at the brisk pace; the director's urgent rules (game called off, chore not, hunt search not blocking);
  `claim(role, true)`.
- Verification: typecheck, 90 files / 656 tests.

Claude Code (2026-10-16, owner request after playing the live site; pushed to `main` at the owner's request):
five fixes.
- **Bowls:** eating or drinking, the dog steps in to its bowl (`Game.bowlSpot`, glided like settling into bed):
  `BOWL_REFILL.standoff` 0.2 m out on the open side, facing it, so the muzzle is in the bowl (measured in the game:
  mouth 3–5 cm from the bowl's middle, food and water). Steering away still ends the meal as before. Test:
  `player/BowlReach.test.ts` (every dog's mouth lands in the bowl, eating and drinking).
- **The human sitting:** thighs sank into cushions and torsos went through throw pillows. `HIP_ABOVE_SEAT` 0.10 →
  0.14 (thighs about 8 cm thick now rest on the cushion), thighs sloping a little more (`-1.44` upright, `-1.27`
  stool, `-1.42` lounge) so the feet still reach the floor; couch seat points 10 cm further forward (living-room and
  window couches), and the sectional's two seats moved between its throw pillows (13.95 and 14.6, 5 cm forward).
  Checked by rendering them seated at the living-room couch, the sectional, the window couch, a dining chair and the
  stool. The twenty-minute routine test now waits (up to six more minutes) for the second meal prep, which the
  schedule only promises 600–900 s after the first.
- **Dougie said "Doug-ee":** `spoken: 'Duggie'` (not heard: no speech voices in the test browser).
- **FSD and the toilet paper:** the pull needs the human free to clean up, but its prompt showed while they were
  busy (answering the door), so FSD pressed it, nothing happened, and it left. The prompt now only shows while the
  human is free (players too); FSD waits by the roll up to `FSD.paperPromptWait` 8 s, and a pull that never starts
  is a failed try (20 s rest), not a done one. Checked in the game: human freed while waiting, he pulls; busy
  throughout, no prompt, he gives up. New test: no prompt while the human is busy, back when free.
- **White paper:** the trail (and the roll) is white with some light of its own and no tone mapping (as Moke's white
  fur), so it reads white on the hall floor, not cream.
- Verification: typecheck, 90 files / 650 tests, build and private-photo check.

Claude Code (2026-10-16, owner request: an independent engineering audit, run after Codex's audit and FSD fixes;
pushed to `main` at the owner's request). Baseline `3d4a4a0`: strict typecheck, 89 files / 645 tests, build
and private-photo check, `npm audit` (0) all pass.
- **FSD (Codex's `3d4a4a0` fix), measured with a wall diagnostic** (6 simulated minutes per run, headless, real
  physics; logs every second-plus standing still with a wall a short ray ahead, every jump with a wall ahead, every
  failed routine). Before the fix: 15 jumps at one kitchen wall in ~70 s while "Exploring" (a hop resets the old stuck
  timer, so it never gave up). After: two full runs with **no wall standing or jumping while exploring**; what remains
  is intended (hops onto tables, sofas and nap spots, digging the couch pillows, drinking at the bowl); 5 of 38 and 1
  of 37 routines failed (they rest 20 s and he moves on). All 16 Treat Hunt hiding spots stay reachable under the new
  0.45 m final-approach cap (two via the fine grid). One extra run's page crashed at ~100 s while two software-GPU
  browsers ran at once; a full 6-minute rerun alone didn't crash (geometries and textures flat throughout). Not proven
  either way; nothing points at the game.
- **Performance (fixed): the TVs.** A CPU profile of the game's per-frame work (rendering excluded) during FSD play
  showed the slow frames were almost all `Home.update` → `TvChannels` redrawing a TV's canvas (up to ~30 ms in the
  headless browser), and all three TVs redrew and re-uploaded 12 times a second wherever Moke was. Now `Game` marks each
  screen in or out of the camera's view frustum each frame (`TvChannels.inView`, from `Home.tvScreens`) and only TVs in
  view redraw; the shows keep their clocks, so a TV drawn again shows the right moment (next frame). Same 60 s of FSD
  play: mean frame CPU 1.43 → 0.97 ms, p95 3.9 → 2.5, p99 8.0 → 5.4, frames over 16 ms 10 → 2, TV redraws 2,160 →
  555. In the running game the TV in front of the camera keeps animating. New test: out-of-view TVs cost nothing and
  redraw the moment they're back. Numbers are headless CPU, not phone or GPU timings.
- **Not changed, noted:** route planning (`NavGrid.findPath`) occasionally takes 10–29 ms on a long FSD re-plan
  (a spike, not a trend); `Game.ts` is 1,640 lines and growing with each activity (the main maintainability risk:
  new systems should keep landing in their own classes, as they mostly do); the static `_headers` CSP has no
  `script-src` (tightening needs a check of every inline script first); touch players have no way back from Choose
  Your Dog (owner request) but reloading.
- **Checked and fine:** the feedback Worker (origin allowlist, method/type, body cap, field validation, honeypot,
  fail-closed rate limit, parameterised SQL, @-mention neutralising, private fields kept out of public Issues, 30-day
  purge); no `innerHTML`/`eval` in the game; `public/` files documented and approved; the service worker updates on
  one ordinary reload (network-first pages, content-hashed assets); JS heap steady (~89 MB after GC) over a minute
  of FSD; Codex's preview-model ownership fix is right.
- Verification after the change: typecheck, 89 files / 646 tests, build and private-photo check.

OpenAI Codex (2026-10-15 Pacific, owner-requested FSD repairs; owner approved commit and push): continued the reported wall-standing,
wall-jumping and missing toilet-paper investigation against the clean `82f078f` baseline. Exploration now chooses
reachable floor with space for its flourishes and uses a shorter nearby walk when distant samples miss. Route
recovery measures horizontal displacement, so a jump on the spot cannot reset the timer; it tries one recovery
hop, abandons a stalled move after 3.2 s and gives failed activities a strict 20 s retry delay. The final straight
squeeze beyond a reachable route is capped, preserving the fine-grid chair-gap escape and treat approach.
The paper routine already existed but required its nearby-only prompt before visiting the bathroom. `FsdWorld`
now exposes whether the paper activity is ready; FSD walks to the roll's approach point before looking for the
prompt, then its existing `paperRun` pulls the trail into the hall for normal human cleanup.
Verification: seven new regression cases, including two seeded six-minute real-house/Rapier exploration runs
(before: 20.3 / 22.0 s pushing without horizontal progress; after: under 4 s, at most one stationary recovery hop,
at least three rooms and ten completed exploration routines per run). A real-physics integration test starts in
the living room, enters the bathroom, pulls the paper, receives the human's scolding/cleanup and repeats twice.
Final `npm test -- --maxWorkers=2`: 89 files / 645 tests pass; production build, strict typecheck and private-photo
check pass (30 output files, 18 references, none leaked). An unrestricted suite run while the browser was running
timed out in the unrelated DogPreview animation test; subsequent runs with two test workers passed.
Browser smoke covered FSD engagement, roaming, toy pickup, doorbell/table activities and pause. The final browser
run also completed Toilet Paper Mischief (success count 1), resumed exploring and chose to watch the ballgame.
No runtime errors were observed (the missing optional `moke.glb` notice remains expected). No physical-device test
or deployment during validation. The owner subsequently requested committing these fixes and pushing to `main`.

OpenAI Codex (2026-10-15 Pacific time, independent project-wide audit; owner approved commit and push): reviewed the `3bd21c2` baseline,
new dog-selection/model path, gameplay and FSD smoke, mobile selection/pause layouts, public asset and feedback
boundaries, dependency advisories, and the production build. Fixed a cached-glTF resource-lifetime bug: closing the
Choose Your Dog preview could dispose geometry/materials still owned by the loaded Moke model; added a regression
test. Updated the README to reflect Phase 5 and all three playable dogs. Enlarged selection name buttons and the
short-screen BEGIN button to at least 44 px; checked 390×844 and
667×375 layouts. Patched the build-only transitive `source-map-js` dependency from 1.2.1 to 1.2.2. Final checks:
strict typecheck, 88 test files / 638 tests, production build and private-photo guard, and `npm audit` (0 reported
vulnerabilities) all pass. Development-browser smoke covered Moke, Dougie and Nori selection, movement, FSD roaming,
manual takeover, pause and resume; built-site smoke covered selection and Dougie play. No runtime errors were seen.
The optional missing-`moke.glb` notice remains expected. Browser debug samples at 1280×720 were about 149–165 fps,
86–254 draw calls and 287k–344k triangles during selection, play and FSD; these are **not** GPU timings or phone
measurements. No physical phone, full mini-game replay, live Cloudflare test or deployment was done during the
audit. The owner subsequently requested committing these changes and pushing them to `main`.

Claude Code (2026-10-16, owner request; pushed to `main`): **the announcer says Moke
"Moke-ee".** `DogProfile.spoken` is the name spelled for text-to-speech, used only by the announcer: "Mokey" for Moke
("Mokey!" when he's picked), "Dougie" and "Nori" as written. Nothing on screen changes (he's "Moke" everywhere).
Verified: typecheck, 637 tests (Moke's `spoken`), build; in the browser with the speech stubbed, picking Moke by
arrow, click and chip sends "Mokey!" while the card, tag and lines say "Moke". How a given device's voice says
"Mokey" wasn't heard (no speech voices in the test browser).

Claude Code (2026-10-16, owner request; pushed to `main`): **Choose Your Dog: no BACK
button, Moke in the middle and always first.** `DOGS` is now Dougie, Moke, Nori; the screen opens on `DEFAULT_DOG`
(Moke) every time and every visit starts as Moke, so the saved last choice (`imdog.dog`, `core/DogChoice.ts` and its
two tests) is removed (`dogById` falls back to Moke). The BACK button is gone from `index.html`/`UIManager`; BEGIN
sits alone, centred (`.select-buttons` one column, up to 280 px). Esc and B still go back to the title; on a touch
screen there's no way back but reloading. Verification is under the Nori entry below.

Claude Code (2026-10-16, owner request; pushed to `main`): **Nori, a third playable
dog** (5.4, D29), built exactly the way Dougie was, from two private photos the owner shared (only looked at; not in
the repo, the build or any texture). `NORI_LOOK` in `config/dogLooks.ts`: Moke's toon build and size, a curly light
apricot coat in vertex colours (creamier face, muzzle, chest and feet; a deeper crown, back and tail), caramel drop
ears with darker ends, dark eyes, a black nose, a teal collar with a gold "Nori" tag. `DOGS` gains `nori` (third:
Moke, Dougie, Nori), with `imdog.dogLogic.nori` for Nori's own Dog Logic; the select screen, chips, swipes, keys,
controller, announcer ("Nori!") and every line ("Nori is tired!") follow from the roster. The stage was re-spaced for
three: `DOG_SELECT.spacing` 0.62 → 0.56, `margin` 0.34 → 0.42 (the highlighted end dog no longer touches the screen
edge), `narrow` 0.42 / 0.27 (bigger on a phone upright), a tap picks the nearest dog within `tapReach` 0.35 (was
0.6, too wide for three), and on a phone upright the arrows sit below the dogs (`top: 57%`). Nori is a girl (the owner,
after this): `DogProfile.pronoun` ('he' for Moke and Dougie, 'she' for Nori), and `dogText` turns the lines'
he/him/his/himself/boy into she/her/her/herself/girl for her ("Nori plays by herself", "Good girl, Nori."). Every
such word in the game's lines is about the dog (checked: none is about the human). Verification below.

Claude Code (2026-10-16, owner request; pushed to `main`): **Choose Your Dog follow-up** (5.4) after the owner saw it
live. The title "CHOOSE YOUR DOG" sits lower, nearer the dogs (`.select-title` margin from the screen height;
`DOG_SELECT.titleShare` 0.15 → 0.2 and `halfHeight` 0.33 so the dogs move down with it, the same size). **"Paws Up!"**,
an original 8-bit fight theme (`FIGHT_THEME` in `audio/music.ts`: E minor, 148 BPM, a new `drive` bass, 16 bars,
trimmed ×1.9 to sit level with "Aloha, Moke"), plays from PLAY to BEGIN/BACK (`AudioManager.selectMusic`), follows
the Music setting, and dips to 40 % while the announcer talks (`Announcer.onSpeaking` → `duckForVoice`; a 3 s
safety in case a browser never says a line ended). The announcer now calls out the dog's name ("Moke!", "Dougie!")
on every pick: arrows, swipes, keys, the controller, and a click or tap on a dog or its chip (also the one already
highlighted). The owner asked for music "like Mortal Kombat style": it's in that genre's style but composed for the
game; no melody, riff, sample or shout from any game was used (D29, `ASSETS.md`). Verification below.

Claude Code (2026-10-16, owner request, committed and pushed to `main`): **Dougie, a second playable dog, and a Choose Your Dog
screen** (milestone 5.4, D29). Details: `docs/PHASE_5.md` → 5.4, `docs/ARCHITECTURE.md` → Playable dogs.
- **Flow:** PLAY → Choose Your Dog (`select` state) → BEGIN → play; Esc/B → the title (the BACK button was removed later). The house and physics load
  behind the title as before; the chosen dog's look, name and saved progress are applied at BEGIN, before play
  starts. No switching mid-game (reload to choose again).
- **The screen:** both dogs in 3D (`player/DogPreview.ts`, drawn by the game's renderer instead of the house, all of it
  disposed on leaving), the highlighted one forward and lively (looks at you, tilts, blinks, wags, hops, silent
  bark; no hops or title slam with reduced motion). Arrow buttons, click/tap a dog or its name chip (radio group),
  swipes, ← → / A / D, D-pad, LB/RB, Enter on the focused BEGIN, A/Start, Esc/B. Layouts for desktop, phone
  portrait and landscape.
- **Announcer:** "CHOOSE YOUR DOG" and "BEGIN!" always on screen; spoken with the browser's speech voice (pitched
  down, slowed; `audio/Announcer.ts`) from the PLAY/BEGIN gestures, with original synthesized stingers. The owner
  asked to copy/imitate a famous fighting game's audio, branding and announcer "as much as allowed": none of that was
  done (no recordings, music, logos or real performer's voice), per the original-assets rule (D29, `ASSETS.md`).
- **Dougie:** `ToonMokeVisual` built with `DOUGIE_LOOK` (vertex-colour coat markings from `player/toon/coat.ts`,
  longer ears, brown eyes, sage collar, "Dougie" tag), Moke's gameplay size. The owner's photo was used only to look
  at; it isn't in the repo, the build or any texture.
- **Moke unchanged:** his look is `MOKE_LOOK` through the same code path; checked pixel-identical (three rendered
  frames and the geometry hash, before vs after). His `moke.glb` path is unchanged (Moke only).
- **Shared gameplay:** one controller, body, animation state, systems, activities and FSD. The HUD and the human say
  the chosen dog's name (`dogText` via `UIManager`; fixed texts marked `data-dog-text`). Title screen, About and page
  metadata still about the real Moke. Pronouns in lines ("he", "good boy") are unchanged for Dougie.
- **Progress:** Dog Logic per dog: Moke keeps `imdog.dogLogic` (no migration; existing saves load as they were),
  Dougie `imdog.dogLogic.dougie`. Settings and onboarding stay shared. (The last chosen dog was remembered as
  `imdog.dog` until the owner asked for Moke as the default every time: no longer.)
- **Small fixes on the way:** the toilet-paper mischief reads the dog's mouth socket when it needs it (not at spawn),
  so a new look can't leave it pointing at a disposed one.
Verification is under "Dougie and Choose Your Dog (2026-10-16)" in Verification Status.

Claude Code (2026-10-07, owner request): **controller A/B/X fixed for DirectInput pads.** The owner's Xbox-lettered
pad barked on Y but A, B and X did the wrong things: the signature of a pad the browser can't map, which reports
its face buttons as X A B Y (0 1 2 3) instead of the standard A B X Y. `GamepadInput` now reads face buttons through
`GAMEPAD.faceButtons`: **auto** (default: standard when `gamepad.mapping === 'standard'`, DirectInput otherwise),
**standard** or **directinput** (`DIRECTINPUT_FACE_BUTTONS`), and lets a held button go as the button it was pressed
as. The pause screen has a new **Controller buttons** setting (Auto / Standard / Swapped), saved with the others
(`PlayerSettings.controllerButtons`); the debug panel's Input section shows the order in use. Verified: 587 tests
(new: standard and DirectInput pads, the override both ways, a held button across a change; settings round-trip),
typecheck, build; in the dev game a simulated non-standard pad's A (button 1) held reads as interact; the pause
screen at 1280×720 and 844×390 fits. **Not verified with the owner's actual controller** (its name isn't known): if
Auto still gets it wrong, the setting fixes it, and the debug panel's pad name would say why.

Claude Code (2026-10-05, owner request with a screenshot of Moke's face inside a wall): **Moke is drawn out of
walls and furniture.** His collision body (0.17 m radius) is smaller than he looks: the stand-in's muzzle and head
fluff reach about 0.24 m in front of his middle and the tail plume about the same behind
(`MOKE_CHARACTER.size.noseReach/tailReach`). Each fixed step `MokeController.updateEndShift` sweeps a small ball
from his middle at head height (lower when he ducks) forward and back along his facing, against walls and solid
furniture (not thin legs). Where an end would be inside something, the drawn Moke is shifted straight back out of
it, by up to 12 cm (`visualShift`, interpolated like his position; `Moke.update` applies it). **Render only:** his
body, collisions, jumps, reach and FSD's routes are unchanged. (A first try that stopped the body itself short of
walls broke couch jumps, nap spots and a tight passage in the house tests, so it was dropped.) Verified: 583 tests
(new: nose against a wall drawn back to touch it, open floor and side-on unshifted, turning into a wall, tail
against one); in the game, Moke run nose-first into the kitchen island: before, his face was inside it; after, his
nose rests on its side. Not checked: the human's legs (characters aren't probed), a real phone.

Claude Code (2026-10-05, owner request, with their screenshot): **Liam's Obstacle Course made easier to find and
to do, and a green FSD button.**
- A paved path in from the patio: straight out along the course's middle line, then curving right onto the lane up
  to the START arrow (`COURSE.entry`, `courseEntryPath()`).
- The sign at the back is gone; the arch is bigger and its banner reads "Liam's Obstacle Course" and
  START AND FINISH.
- **One-press help** (`activities/CourseAssist.ts`): during a run the paw/E offers **Jump Hurdle** before each
  hurdle and **Weave Pole n/5** at the poles; one press and Moke does that obstacle, scored by the course's own
  rules. Moving takes over; doing it by hand still works; not while FSD drives.
- **FSD Engaged!** is light green and pulses (no pulse with reduced motion).
Verified: typecheck, 576 tests (new: `CourseAssist.test.ts` with the real Moke body: the path walked from the patio
starts a run; both hurdles and all five poles done with seven presses; a press right up against a hurdle backs up
and hops; moving cancels; nothing offered under FSD; FSD's own course test still passes), build. In the dev game
(headless, desktop size): seven real E presses did both hurdles and all five poles, the prompts read "Jump Hurdle"
and "Weave Pole 1/5"…"5/5", screenshots of the path, arch banner and green button; no console errors. Emulated phone (844×390, touch): the paw's bubble read "Jump Hurdle" and one tap hopped
the first hurdle. Not tried on a real phone.

Before that, Claude Code (2026-10-05, owner request): **an independent engineering audit** (performance, security/privacy,
reliability, usability, mobile), in the manner of Codex's Phase 4 audit (`6dd0e0b`). It made two small fixes:
- **WebGL context loss left the house about 20% darker.** The soft environment lighting is rendered once on the GPU,
  and a lost context loses it. It's now rebuilt when the context comes back (`Game` → `onContextRestored`,
  `applySoftEnvironment` disposes the old one).
- **The service worker no longer precaches the About photo (1.1 MB) or the link-preview image**
  (`NOT_PRECACHED` in `vite.config.ts`, `docs/MOBILE.md`). That's about 1.2 MB less for every first visit to
  download in the background. Both still load when online.
Measurements, what was run and the recommendations are under "Engineering audit (2026-10-05)" in Verification Status.

Alongside that (on `main` while this branch was open): OpenAI Codex (2026-10-05, project-wide engineering audit): reviewed the game loop, renderer/quality, input and touch cleanup, navigation and activity tests, PWA/build privacy guards, public assets, feedback/usage Worker, and deployment workflows. Baseline and final strict typecheck, 80 test files / 575 tests, and production build passed; `npm audit` reported 0 vulnerabilities. A local Worker dry run and HTTP smoke passed (static cache/security headers, allowed/foreign-origin pings, feedback fail-closed without a local secret). Browser smoke covered the dev game, the built preview, desktop play and five emulated phone viewport sizes. A several-minute FSD run traversed the house/backyard and completed Sock Heist's trade, treat, discovery and reset while also triggering other activities; no runtime errors were observed. Debug-frame samples ranged roughly 143–297 draw calls and 211k–362k triangles, but these browser readings are **not** physical-phone GPU, heat or battery measurements. Fixed one reproducible debug-mode rotation bug: `#app` used scrollable `overflow: hidden`, allowing focus to shift the entire fixed game off-screen on a short landscape viewport; `overflow: clip` kept the viewport at the top through the same resize sequence. Corrected the README/agent handoff's stale feedback-hosting descriptions. No new gameplay or deployment was part of the audit itself; the owner subsequently approved this commit and push.

OpenAI Codex (2026-10-05, owner request, release-hardening pass): bounded `/api/ping` body reads to 256 bytes before decoding; made scheduled retention/digest failures visible without logging private details; enabled explicit Worker maintenance logs while disabling invocation/request logs; reduced usage-log rolling-window refreshes to once per 15 minutes; added static security headers and immutable caching only for fingerprinted `/app/*` assets. A real local Wrangler launch caught a pre-existing deployment blocker: the Worker's main file also exported test helpers, which the runtime rejected; `src/feedback/entry.ts` now exports only the handler. Added oversized-body, failed-purge and entry-point regression tests, and a build guard for `_headers`. No gameplay or Phase 5 behavior was changed. Verification: `npm run typecheck`, 80 test files / 575 tests, `npm run build` including the private-reference and header guard, `git diff --check`, full and production-only `npm audit` (0 reported vulnerabilities), Wrangler dry run, and a local-only Wrangler launch with HTTP checks (HTML and service worker revalidate; `/app/*` immutable; ping valid/oversized/foreign-origin responses 204/204/403). No Cloudflare deployment, live-site update, full gameplay replay or physical-device test was done during the local pass; the owner subsequently approved this commit and push.

Before that, Claude Code (2026-10-05, owner request): **The Engage FSD button moved to the bottom right.** On desktop it sits in
the lower-right corner. On touch it sits just above the paw button, and when the paw menu opens (`TouchInput.setMenu`
sets `data-paw-open` on `<html>`), it slides up above the menu's arc so it is never covered. All of this is in CSS in
`src/styles/main.css`. It was checked by headless screenshots at desktop size, phone landscape (844×390) and phone
portrait (390×844), with the menu open and closed: no overlaps and no console errors. It hasn't been checked on a real
phone.

Before that, Claude Code (2026-10-05, owner request): **Watch TV uses the Padres game's transition.** Instead of a drawn full-screen
picture (with Moke's head from behind), the camera eases into the same close-up of the real TV as Watch the Game,
sharp, and back out when any button stops it; the show's name and "press any button" stay on top. `drawFull` and its
TV-set drawing are gone. Checked in the game (easing in, the close-up, easing out; no console errors).

Claude Code (2026-10-05, owner request): **FSD's rainbow path.** While FSD drives, a glowing rainbow ribbon on the floor
shows where Moke is about to run, like a self-driving car's on-screen path: from his paws along the rest of his route
(up to 7 m), corners rounded off: a solid rainbow road (owner, from Tesla screenshots: the colours run through the rainbow along
its length and keep flowing forward, a soft sheen rolling over it, 0.46 m wide), fading out at the far end, and away
while he waits (`autopilot/FsdPathView.ts`, a
small shader; `FullSelfDog.trail`; tuning `FSD_PATH`). Tests for the ribbon and the trail; checked in a screenshot.

Claude Code (2026-10-05, owner request: "FSD doesn't complete all the tasks"): **FSD verified and fixed in the real
game.**
- **Fetch** now really plays: it keeps asking (a bark or a trick every few seconds) until the human gives in, then
  fetches the ball after each throw, brings it back and drops it at their feet (`playFetch`; `FsdWorld.play` reads
  Make Human Play's phase). Seen in the game: 4 asks, then 4 throws fetched.
- **The squeaky fish:** it always chewed (checked), now for 9–13 s so it's obvious.
- **Liam's Obstacle Course** is rarer: not in FSD's first 2 minutes, then at most every 5 minutes (strict per-routine
  `cooldown`/`notBefore`).
- **Getting stuck:** getting down off something tries other directions (with a hop) when one is blocked (it used to
  stick on the hearth forever); naps skip the sofas (Dig & Toss Pillows wins there); hop run-ups work from another
  room; a second, finer grid at Moke's exact size (built while loading) handles squeezes: to a treat under the dining
  table, and back out from between the dining chairs (where it once stuck for 400 s). The fine grid is only for the
  last 4 m and checked with patch labels first, so it never costs a hitch.
- Verified with 8-minute headless runs of the real game: every routine starts, nearly all finish (a few give up and
  he moves on), worst FSD frame under 10 ms, no console errors; new Rapier tests for the squeeze and the chairs.

Claude Code (2026-10-05, owner request): **Watch TV, closer and framed.** "Watch TV" now only appears when Moke is
stopped, close (2.1 m at most), in front of a TV and facing it (`HOME_ACTIVITIES.watchTv`); FSD walks up to 1.8 m,
turns to face the screen and stands still first. The full-screen view now shows the picture inside a TV set (bezel,
power light, a wooden stand, the wall), with Moke's head and ears from behind at the bottom; the "press any button"
hint moved to the bottom-left corner. Tests updated (moving, facing away, too far, off to the side); checked in the
game and in a screenshot.

Claude Code (2026-10-05, owner request): the FSD button now says **Engage FSD** (and **FSD Engaged!** while it drives), and it's bigger: 196×65 px on a desktop, 152×54 px on a phone (it was about 80×45), the same width on and off so it doesn't jump. Checked in screenshots at 960×540 and 390×844.

Claude Code (2026-10-05, owner request, Phase 5.3): **Watch TV, and STAR VOYAGERS.** In front of any TV, "Watch TV"
shows whatever it's on full screen (`activities/WatchTv.ts`, `TvChannels.drawFull`, the `#tv-view` overlay) until any
key, button, stick push, click or tap (`InputState.wasAnyPressed`/`pressAny`); pausing ends it; the World Series
special keeps Watch the Game. A fourth show, **STAR VOYAGERS** (`world/tv/StarVoyagers.ts`), an original homage to
the late-1980s starship series: the bridge crew, "ENGAGE!", warp speed (no real names, ship or insignia). With four
shows on three TVs, a channel change sometimes switches a TV to the show that's off. FSD watches TV now and then
(`tv` routine). Verified: unit tests (Watch TV, any-button input, full-screen drawing at three window shapes, the
new show drawn all the way through, the four-show rotation), in the real game (the prompt, full screen, exit by an
unbound key and by a click; no console errors) and screenshots. Not verified on a phone or by a person.

Claude Code (2026-10-05, owner request from a screenshot): **Liam's Obstacle Course, roomier and clearer.** The loop is
wider (radius 2.1 → 3 m; the fence moved back to x 32.2 and two trees with it), with the same stations (the weave
poles a little further apart, the hill a little longer). The start is now on the loop's south side, where you walk
into the arch face-on from the patio, with a START & FINISH banner on the arch and a big START arrow painted on the
lane (`COURSE.turn`, `courseYaw`, `startArrow`). The sign moved to the back of the course by the fence, up on taller
posts (1.3 m) with a bigger board. Tests updated and passing; checked in screenshots.

Claude Code (2026-10-05, owner request, Phase 5.2): **the backyard and Liam's Obstacle Course** (D28). One gym slider
stands open; the backyard is walkable and contained (hedges, a fence moved back to x 32.2, the house), with solid
furniture, a sky dome and a roof over the wing for the view from outside. On the lawn behind the patio furniture,
a small loop: an arch, the sign "Liam's Obstacle Course", two hurdles to hop, five weave poles, a gentle hill.
Rules in `activities/ObstacleCourse.ts` (pure), scenery in `world/home/obstacleCourse.ts`, numbers in
`config/obstacleCourse.ts`. Finishing: fireworks (`ui/Fireworks.ts`, a `fireworks` sound) and "Moke is tired!"; then
`CourseReward`: the human waits inside the slider with a hamburger patty (`Treat` type `patty`) and gives it to him
when he comes in. FSD runs the course and collects the patty. `Home.bounds` is now `PLAY_BOUNDS` (house + yard);
lighting uses `Home.houseBounds`. `StaticSceneBuilder.addCollider` takes a full `rotation` (the hill's ramps).
Verified: unit tests, Rapier tests in the real house (out the door, contained, hurdle, hill, a whole lap scored by
the rules, FSD's lap), the real human's walk and handover, screenshots, headless runs (`docs/PHASE_5.md`). Not
verified by a person, on a phone, or with the fireworks animating at full speed (the headless browser here draws
about one frame a second; the fireworks were checked on their own).

Claude Code (2026-10-04, owner request, Phase 5): **FSD, Full Self Dog.** A translucent FSD button at the top right
(left of II on touch), G, or the left stick pressed on a controller hands Moke to an autopilot that goes round the
house through his activities at random (toys, fetch, the whole Sock Heist, the carrot and dinner begging, Treat Hunt,
pets, his bowls, Malibu, naps, the coffee tables, the pillows, the toilet paper, the door, exploring), with a status
line under the button. When the Padres game is on he sits in front of a TV and watches, and the camera eases into a
straight-on close-up that fills the window while that TV draws 2.5× sharper (the same when you watch it yourself).
Moving takes over. FSD is a virtual player (D27): it only makes a move direction and button presses, which the game
takes like a person's. New: `src/autopilot/`, `src/config/autopilot.ts`, `src/camera/TvCloseUp.ts`, `TV_CLOSE_UP`,
`TvChannels.setDetail`, `NavGrid.region`/`nearestReachable`, `InteractionSystem.all`; the button in `index.html`,
`main.css`, `UIManager`; wiring in `Game` (`spawnFsd`, `updateTvCloseUp`). Verified with unit and Rapier tests,
8-minute headless runs of the real game and screenshots (`docs/PHASE_5.md` → Verification); not yet played by a
person, nor on a phone.

Claude Code (2026-10-01, owner request, from a screenshot of the pause menu scrolling on their iPhone): **no menu
scrolls.** Every menu and window (start, pause, error, Controls, About, Feedback) fits without scrolling from
320×520 and 640×280 phones to desktops: sizes scale with the visible height (`--menu-h`, `100svh`), with tighter
steps for very short screens and side-by-side layouts for phones on their side (`src/styles/main.css` → "Menus fit
the window"). The Controls window now shows one input at a time with tabs (Keyboard, Controller, Touch), opening on
the input in use (`UIManager.showControlsGroup`); the obsolete "Items marked soon" note is gone. Measured in the
Browser pane at 19 sizes (`docs/MOBILE.md` → "Menus never scroll"); not on a physical phone.

Claude Code (2026-09-29, owner request): **IndexNow on every deploy.** `deploy-cloudflare.yml` now runs
`node scripts/indexnow.mjs` after the Workers deploy: it sends the pages in `public/sitemap.xml` to IndexNow (Bing and
others, not Google), proving ownership with the public key file `public/34b2dbe66046a9ead64ac544a887a507.txt`. A failed
notice is a warning, never a failed deploy. Bing Webmaster Tools had shown "couldn't connect to the DNS" for
https://www.im-dog.com/: stale (www only got its address that day); DNS and a Bingbot-agent fetch checked out.

Claude Code (2026-09-29, owner request): **search results: the icon, the site name, the logo.** Google showed a
generic globe and "im-dog.com". New favicons from `scripts/make-icons.mjs` (transparent, Moke's face):
`public/favicon.ico` (16/32/48, for Bing and older crawlers; it was a 404) and `icons/favicon-96/192.png` (Google
wants multiples of 48 px), all linked in `index.html`. The JSON-LD is now a graph: `WebSite` (the site name "I'M DOG?"),
`Organization` (the logo, `icons/icon-512.png`) and the `VideoGame`. Plus `max-image-preview:large` and
`application-name`. The existing icons regenerate byte-identical. Search engines refetch icons and names on their own
schedule (days to weeks); owner steps in `docs/FEEDBACK.md` → "Search engines".

Claude Code (2026-09-29, owner request): **www.im-dog.com is now the game's address (D26).** The site Worker
(`wrangler.jsonc`) holds www.im-dog.com and accepts feedback from that origin only; im-dog.com is a tiny redirect
Worker, `im-dog-apex` (`wrangler.apex.jsonc`, `src/redirect/apex.ts`, which replace `wrangler.www.jsonc` and
`src/redirect/www.ts`), deployed after the site by `deploy-cloudflare.yml`. Canonical and social tags, JSON-LD,
`robots.txt`, `sitemap.xml`, the privacy page's canonical and `SITE.hosts` all say www. The old `im-dog-www` Worker is
retired but not yet deleted (owner step, `docs/FEEDBACK.md` step 6). **Owner step:** in Google Search Console, submit `https://www.im-dog.com/sitemap.xml` (`docs/FEEDBACK.md` →
"Search engines").

Claude Code (2026-09-29, owner request): **Feedback thank-you and email notifications.** After sending, the form no longer
links to the public Issue: it shows "Moke says Thank you!" (the wagging dog-face mark) for `FEEDBACK.thanksSeconds`
(2.5 s), then closes itself, back to the start or pause menu (`src/ui/FeedbackDialog.ts`, `#feedback-thanks` in
`index.html`). New `.github/workflows/feedback-notify.yml`: on each Worker-filed "[Feedback]" Issue, github-actions[bot]
adds the `feedback` label and assigns the owner, so GitHub emails them (their own Issues never notify them). Details:
`docs/FEEDBACK.md` → "Email notifications".

Claude Code (2026-09-29, owner request): **SEO for Google and Bing.** `index.html`: a descriptive title ("I'M DOG? Play as
Moke the Dog | Free Cozy Browser Game") and description, a canonical link to https://im-dog.com/ (the GitHub Pages copy
defers to it), Open Graph and Twitter tags, `VideoGame` JSON-LD, a fuller `<noscript>`. New `public/robots.txt` (all but
`/api/`), `public/sitemap.xml` (home, privacy page), `public/og-image.jpg` (rendered from the game). The privacy page has
its own canonical and description. **Owner steps:** Google Search Console (domain property, verify via Cloudflare,
submit the sitemap, request indexing) and Bing Webmaster Tools (import from Search Console): `docs/FEEDBACK.md` →
"Search engines".

Claude Code (2026-09-29, owner request): **www.im-dog.com and automatic deploys** (D25). www.im-dog.com now redirects
(301, same path and query) to https://im-dog.com through a tiny second Worker, `im-dog-www` (`wrangler.www.jsonc`,
`src/redirect/www.ts`), deployed from here with Wrangler; checked live over https and http. New
`.github/workflows/deploy-cloudflare.yml`: on every push to `main`, tests, build, then deploy both Workers; it skips
the deploy (with a notice) until the owner adds the `CLOUDFLARE_API_TOKEN` repository secret (steps in
`docs/FEEDBACK.md`). Both Wrangler configs now name the account. **Still to do (owner):** that secret, and the
`GITHUB_TOKEN` Worker secret for feedback and the usage log.

Claude Code (2026-09-29, owner request, **uncommitted**): **feedback made the Adtona/Pictayo way, and a player
counter** (D24). No Turnstile (widget, secret, script) any more: Cloudflare's rate limiter (`FEEDBACK_RATE_LIMITER`,
5 a minute per address, namespace 51013) plus the checks and bot trap they use, and the 3-an-hour cap; GitHub calls
refuse redirects. New `/api/ping` (`src/feedback/usage.ts`): `open` and `play` counted per day in KV
(`USAGE_COUNTS`), no identifiers, published to an "I'M DOG? usage log" Issue (rewritten at most once a minute; a
daily Cron comment). The game (`src/core/UsageCounter.ts`, only on im-dog.com) sends `open` on load and `play`
after PLAY + Moke moved + 30 s of play. `config/feedback.ts` became `config/site.ts` (`SITE`, `FEEDBACK`,
`USAGE`). Set up so far: Wrangler logged in; the D1 database created and migrated; the counter's own KV
namespace `USAGE_COUNTS_IM_DOG` created (the one titled `USAGE_COUNTS` is Pictayo's); this commit deployed to
im-dog.com with `npx wrangler deploy` at the owner's request. **Still to do (owner):** the `GITHUB_TOKEN` secret (until
then feedback fails closed and the usage log isn't published, though counting works), the www redirect, automatic
deploys, the live check (`docs/FEEDBACK.md`). Verification: typecheck, tests, build, a Wrangler dry run.

Claude Code (2026-09-29, owner request, **uncommitted**): **started the move to im-dog.com** (D23). The owner bought
im-dog.com; its DNS is already on their Cloudflare account. The repo is ready for Cloudflare: `wrangler.jsonc` (the
`im-dog` Worker: the built game from `dist/` as static assets, `/api/feedback` on the same origin, im-dog.com as
a custom domain, the D1 database, the daily purge); the Worker now routes (`handleRequest`) and accepts a list of
origins; the Feedback form turns itself on only on im-dog.com (`config/feedback.ts`: same-origin endpoint, the
Turnstile site key once it exists), so the GitHub Pages copy keeps it hidden; Codex's cross-origin example config and
the Pages build variables are gone; `.node-version` for Cloudflare's builds. **Not done (the owner's steps, with
their logins):** everything in `docs/FEEDBACK.md` → "One-time setup": `wrangler login`, the D1 database (its ID goes
into `wrangler.jsonc`), the Turnstile widget (its site key into `config/feedback.ts`), the first deploy, the two
secrets, the www redirect, automatic deploys, the live check. Verification: typecheck, tests, build (below).

Claude Code (2026-09-29, owner request, **uncommitted, undeployed**): reviewed and completed Codex's Feedback work (below).
Brought it up to date with `main`; lined the Worker up with the owner's Adtona/Pictayo feedback Workers (GitHub API
version `2022-11-28`, Issues titled "[Feedback] <first line>"); added context: how it was played (keyboard/touch/
controller) and the game build (`__GAME_BUILD__`, the commit in Actions) in the public Issue, the browser's language,
time zone and window size in the private D1 record (migration, privacy notice and dialog text updated); keys typed
into a text field no longer reach the game (`typingInto` in `InputManager`: typing a backtick in Comments toggled
the debug panel, and a phone's on-screen keyboard would have switched the game to keyboard mode); fixed a wording
slip ("the box above"). Verification: typecheck, `npm test`, build + verify-dist; and end to end on localhost (see
`docs/FEEDBACK.md` → "Verified locally"): the real Worker code with a stand-in D1 and fake Turnstile/GitHub behind the
real dialog, from the start and pause menus, desktop and a 375 px phone viewport. **Still to do (owner):** the
one-time Cloudflare/GitHub setup in `docs/FEEDBACK.md`; until then the Feedback buttons stay hidden on the live site.
Nothing was sent to the real GitHub or Cloudflare.

OpenAI Codex (2026-09-28, owner request, **uncommitted and undeployed**): added an optional Feedback lightbox to the start and pause menus, plus a separate Cloudflare Worker using Turnstile, D1 and a GitHub Issues-only token. All form fields are optional; an acknowledgement is required. Public Issues include comments, a reference ID and server time only. Private D1 records hold optional name/email plus IP, approximate country and browser User-Agent, with daily 30-day cleanup. The game remains static on GitHub Pages; the buttons stay hidden until the public endpoint/site-key build variables are configured. See `docs/FEEDBACK.md` for owner setup, privacy notice and deployment checks. Local tests mock both Cloudflare and GitHub; **no live submission, Cloudflare deployment, commit or push has happened**. Verification results for this change are reported in the final handoff.

Claude Code (2026-10-03, owner request): **no public text says the game's house is modelled on a real home.** Code
comments, test names, `README.md`, `AGENTS.md`, `reference/home/README.md`, `.gitignore` and the docs were reworded;
`docs/HOME_REFERENCE.md` was rewritten to describe only the game's house (its photo list, real-layout sketch and
"real-life match" column are gone). The privacy rules for `reference/` are unchanged. Earlier wording remains in the
public git history (not rewritten). Verified: typecheck, 525 tests, build + verify-dist.

Claude Code (2026-09-29, owner request; code in `02e3116`, tests and docs after it): **the World Series special
and Watch the Game** (the easter egg). Now and then (first 90–240 s in, then every 6–12 min, `TV.special`) a special
broadcast cuts in on all three TVs at once, in sync (`world/tv/WorldSeries.ts`, 27 s, LIVE in the corner): the San
Diego Padres, down 5–4 to the Los Angeles Dodgers in the bottom of the ninth, win it with a walk-off home run; then
each TV goes back to its own show. `TvChannels.onHomeRun` fires once per broadcast at `HOME_RUN_AT` (12.8 s). While
it's on, in front of any TV, **Watch the Game** (`activities/WatchTheGame.ts`) sits Moke down facing the screen; at
the home run he jumps up on his hind legs and spins (the `celebrate` moment trick, never picked at random), barks and
says "HOME RUN! GO PADRES!". Team names and colours only, no logos or players (see `ASSETS.md`).
Verification: typecheck; `npm test` **494 tests / 67 files** (new: the broadcast's scenes and a clean draw of all
27 s against the checking canvas; all three TVs switching together and staying on it; the home run once per
broadcast, at the right moment, and not while paused; each TV back to its own show, the next broadcast on schedule;
`WatchTheGame.test.ts`: where it's offered, every TV, the celebration once, stopping, again next time, and with the
real TVs). Not verified: the broadcast and the celebration in a browser in this session (the code came from the
owner's local session), and no phone test.

Claude Code (2026-09-29, owner request, committed in `02e3116`): **three TV shows on three TVs.** Each TV (living-room
console, family-room fireplace, dining-room stand) now has its own screen and plays a different show; every 18–40 s
two of them swap channels (a burst of snow, then a green "CH 07" in the corner). The shows run as broadcasts, each
on its own clock, so switching lands mid-episode. Alongside **GEARBOTS**: **HIGHWAY HERO** (a smart black sports car
with a red scanner light sweeping across its nose, and its human partner: a night desert drive, the talking dashboard,
a turbo jump over a getaway van, the crooks giving up as police lights flash, off into the sunrise) and **CHEF
SHOWDOWN** (a spotlit arena, a tuna rising out of the fog, chopping against the clock, sushi rolled and sliced, three
scorecards, the winner in confetti). All original (no real show's names, logos, cars, hosts or catchphrases) and no
fighting. Code: `world/tv/` (`TvChannels`, one file per show, shared `draw.ts`); `RobotCartoon.ts` became
`tv/Gearbots.ts`; tuning `TV` in `config/world.ts`; materials `tvLiving`, `tvFamily`, `tvDining`.
Verification: typecheck, `npm test` (**480 tests / 66 files**; new `TvChannels.test.ts`: every show drawn through its whole
loop against a checking stand-in canvas (no bad numbers or negative radii), always three different shows, swaps every
18–40 s, pausing stops them), build + verify-dist. Browser (dev server, desktop): contact sheets of HIGHWAY HERO and CHEF
SHOWDOWN rendered from the real canvases and looked at; in the game, each TV on its own material and texture, three
different shows, a forced swap going through snow to the new show; no new console errors. No phone test.

Claude Code (2026-09-28, owner request, committed in `00ec677`): **begging at dinner** (`activities/DinnerBeg.ts`). While the
human sits eating dinner at the dining table, Moke can stand beside their chair and **Sit & Beg**. "Moke… no begging
at the table." A sigh. "Oh, alright. Just one bite." Still seated, they pick a meatball off the plate with the hand on his
side and hold it down to him; he eats it and learns **BEGGING = FOOD** (`beg=food`). Then dinner carries on in the same
chair. New: the seated `share` pose (`HumanAnimationController`, anim state `SHARE_FOOD`); `HumanActivityController.stayPut`
and a resume that keeps them on the seat a role left them on; a meatball `Treat` type and meatballs on the dinner plate;
`HOME_ACTIVITIES.dinner`. **Fixed on the way:** as a beg an activity asked for ended, Treat Hunt saw "a trick near a
free human" and sent the human off for a treat (this happened after the kitchen carrot too); it now only counts tricks
that start while the human is free to watch. Verification: typecheck, `npm test` (**472 tests / 65 files**; five new
dinner-begging tests with the real dining chair and human, each checked to fail without its fix), build + verify-dist.
Browser (dev server, desktop, game stepped from the console because the pane was hidden): the whole sequence in the real
game, the hand within 7–8 cm of the plate and of Moke's nose, BEGGING = FOOD learned, the human never left the chair, no
console errors. Not looked at on screen (no screenshot of the pose), no phone test.

Claude Code (2026-09-28, owner request, committed in `00ec677`): the TVs play a cartoon instead of a dark, reflective
screen. **GEARBOTS** (`world/RobotCartoon.ts`) is an original show in the style of the 1980s transforming-robot
cartoons: a starburst title card; an orange pickup racing down a sunset highway; it transforms into a robot, piece
by piece; the robot waves as a purple jet streaks over; the jet transforms; the two high-five ("CLANK!"); "will be
right back!". It's a 23.5 s loop, drawn in code on a 384×216 canvas 12 times a second (`TV_SHOW` in
`config/world.ts`), and pauses with the game. None of the real franchise's names, logos, taglines or character
designs are used (the repo is public; see `docs/ASSETS.md`), and no fighting. All three TVs (living-room console, family-room
fireplace, dining-room stand) use a new `tvShow` material; the ovens, microwave and wine fridge keep the dark
`tvScreen` glass. The old blue "TV glow" overlay while the human watched is gone (it would wash the picture out).
Verification: typecheck, `npm test` (**467 tests / 65 files**, new `RobotCartoon.test.ts`), build + verify-dist.
Browser (dev server, desktop): the title card on the living-room TV in the game, a contact sheet of every scene
rendered from the live canvas, no console errors; a frame takes 0.06–0.38 ms to draw on the desktop. The wing's
two TVs share the same material but weren't looked at in the running game; no phone test.

Claude Code (2026-09-28, code-review fixes against `1995ef7`, committed in `00ec677`): a review of everything since
`1c08d9f` found nine issues, all fixed:
- **Seated human frozen by Moke:** asked to get up with Moke standing where they'd sat down from (e.g. at their knees
  for pets), the human stayed sat with no timeout, holding up the routine, the doorbell and the heist. Now they stand
  up beside him (`HumanController.standAside`, `CharacterBody.roomAt` / `placeCentre`, `HUMAN.move.standAside`); they
  only wait when there's no room anywhere near. Tests: `HumanController.test.ts` (stands beside him, never on top;
  waits when boxed in), and the dining-chair test in `Home.test.ts` now expects standing aside, not waiting.
- **Courier hair:** the cap replaced the hair entirely, and no look's `hair` colour was ever used (the shell painted
  fixed near-black). The shell's shading now comes from the look's colour, and under a cap it lies flat where the cap
  covers it, so the courier's auburn shows at the sides and back. The household human's black hair is unchanged
  within a few RGB units.
- **Malibu after a bark** could "hop" to the perch it was already on (a copy of the top perch defeated the
  same-perch filter). Fixed; test in `Conure.test.ts`.
- **Squeaky fish:** each resume from pause gave an early extra bite and squeak. The rhythm now carries on across a
  pause and only restarts when he picks the fish up (`chew(active, holding)`, `CHEW.firstBite`).
- **Load time:** the patio's flagstone texture compared every pixel with all 49 stones; it now checks the nine
  nearby, giving an identical image (checked byte for byte in Node: 382 ms → 32 ms on the desktop).
- **Dead code:** the PLAY AGAIN replay path (`SockHeistController.reset`, `Human.reset`, `HumanBrain.reset`,
  `Prop.reset`, `HEIST_RESET`, `UIManager.clearHeist`, unused heist places) is gone.
- **Random start** now uses an explicit `startsDay` flag on activities instead of matching effect names (same seven
  activities as before).
- The fish's squashing part is found once, not every frame; `CONURE` moved to `config/conure.ts` and the seat
  collider threshold to `HUMAN.move.seatColliderFrom` (AGENTS.md: tunable numbers belong in `src/config/`).
Verification: `npm run typecheck`, `npm test` (**461 tests / 64 files pass**), `npm run build` and verify-dist (no
private photo in the output). Browser (dev server, desktop): no console errors; a close-up render of the courier shows
the hair under the cap; the gym and patio render. The chewing and the stand-aside weren't watched live (the browser
pane was hidden, which stops the game loop): unit and Rapier tests only. No physical-device test. Not committed.

OpenAI Codex (2026-09-27, public-preview readiness work, **uncommitted**): the bathroom roll is now wall-mounted
to the toilet's right. Pull Toilet Paper glides Moke to the loose end, attaches paper to his mouth, then returns
movement control so the trail follows his route out of the bathroom. The human responds only after sufficient
distance outside; the door returns ajar on exit and the activity can replay. An unavailable-human timeout clears
the trail rather than leaving it indefinitely. The start and pause menus now include an accessible, spoiler-light
**About I'M DOG?** lightbox. The owner subsequently approved one specific Moke photo for that panel; it is now
`public/moke-about.png`, with no embedded metadata. All other reference photos remain private. A public-release
review found no confirmed navigation soft-lock in the tested routes, but public release remains subject to owner
privacy sign-off; no commit or push has been made. Final verification: 426 tests in 59 files pass, production
typecheck/build pass, and `git diff --check` is clean. The production build's privacy guard found no reference photo
in output; live npm advisories currently report no known dependency vulnerabilities. Development touch and built
desktop browser smoke tests passed without runtime errors. No physical-device or sustained mobile performance test
was performed. (The public layout write-up this note once flagged was rewritten on 2026-10-03 to describe only the
game's house.)

OpenAI Codex (2026-09-27, newest follow-up, **uncommitted**): added a small bathroom off the north/left wall of
the first hallway toward the kitchen, with an initially ajar door Moke nudges open by approaching, a tiled floor,
vanity/sink, mirror, toilet and accessible paper roll/holder. **Pull Toilet Paper** creates a visible trail into
the hall and living room. The human walks over, says "No, Moke! Don't make a mess!", cleans it up and resumes
their routine; Moke learns **TOILET PAPER = FUN + ATTENTION**. The activity can be replayed after cooldown and
cleans up on heist interruption/reset. Existing uncommitted doorbell, sectional, laundry, meal-prep and table
changes were preserved. No new dependency or external asset. Verification: `npm test` **425 tests / 59 files
passed**; `npm run build` passed strict typecheck, production build and the private-reference guard (20 output
files checked against 18 private reference files). Focused tests verify bathroom/roll reachability, NPC routes,
trail into the living room, exact scolding, cleanup, learning, replay and heist interruption. In the in-app
browser's emulated touch layout, Moke walked from the living room into the bathroom, the door swung open, the
fixtures and paper roll rendered, the paw action unrolled paper, and the NPC cleanup completed with the Dog
Logic discovery. No new browser console errors; only the known missing-final-`moke.glb` warning. No physical-device
test. `git diff --check` clean. No files committed or pushed.

OpenAI Codex (2026-09-27, previous follow-up, **uncommitted**): extended an unanswered delivery bell from **10 to 30
seconds** without changing its two-second DING-DONG cadence or random recurrence. During ringing, the full door
panel, both inset panels, door outline and small bell glow pulse warmly; they switch off immediately on an
answer, timeout, cancellation or handoff. The door glow is a light-weight emissive/additive visual, not a new
post-processing pass or gameplay collider. The household human now repeats varied, gentle **"Moke, get down!"**
reminders every **4–5 seconds** after reaching a table, remaining hands-on-hips until Moke gets off. Speech
stops immediately on leaving, reset or interruption. No new controls, dependencies or later-phase scope.
Verification: full `npm test` **422 tests / 58 files passed**; `npm run build` passed strict typecheck,
production build and the private-reference guard (all 18 private files excluded). Focused tests cover the
30-second unanswered deadline, late bark, two-second chime cadence, random retry, pause, pulsing door materials,
immediate glow shutdown, varied 4–5-second table reminders, stopping on exit and replay. Browser: started a new
local game session, observed the bell objective and clearly glowing door panels/outline at multiple pulse phases,
then saw the objective clear and the door return to its normal blue after the unanswered event. Browser console
showed no new error; only the known missing-final-Moke-model warning. No physical-device test. `git diff --check`
clean. No files committed or pushed.
Files for this follow-up: `src/config/homeActivities.ts`, `src/world/FrontDoor.ts` and `FrontDoor.test.ts`,
`src/activities/DoorDelivery.ts` (reviewed, unchanged), `DogActivities.test.ts`, `TableManners.ts`,
`Mischief.test.ts`, `src/config/mischief.ts`, `docs/ACTIVITIES.md`, `docs/CONTROLS.md`,
`docs/CURRENT_STATE.md`. Earlier uncommitted sectional/laundry/prep changes below are preserved.

OpenAI Codex (2026-09-27, follow-up, **uncommitted**): fixed the family-room L-shaped sectional's three throw
pillows, which were embedded in its thick back cushions. They now sit visibly forward on the seat, including
the chaise pillow. Existing Dig & Toss Pillows uses those same meshes; repeat toss/carry/return restores their
corrected positions and rotations. No furniture footprint/collision or Moke appearance changes.
Also shortened folding laundry from 30–60 to **12–22 seconds**, lowered its routine weight to **0.8** and
increased its cooldown to **300 seconds**. Meal prep and dinner chopping share an appointment: first due
randomly at **45–420 seconds**, taking the next free routine slot; subsequent appointments **600–900 seconds**
after actual chopping begins. The first normal routine starts chopping within ten minutes; busy human roles,
Sock Heist or blocked island access defer it. Pause freezes timing; failed walks don't consume appointments,
begging/resuming the same prep doesn't restart them, and reset clears them. Tuning remains in `config/activities.ts`.

Verification: full `npm test` **420 tests / 58 files passed**; `npm run build` passed strict typecheck, production
build and private-reference guard (18 private files excluded). New tests check front visibility/seat support
for all three sectional pillows, repeated carry/return transforms, randomized first/repeat appointments,
shared dinner/prep gating, unavailable prep places and reset. Real-house twenty-minute simulation confirms
first chopping before ten minutes, repeat spacing of at least ten minutes, and shorter initial laundry.
Browser: used a temporary local playtest page with the existing dev teleport helper to inspect the sectional,
start its digging action, observe the NPC cleanup/restored pillows and complete a second dig/cleanup from the chaise.
Normal game console had no errors, only the known missing-final-Moke-model warning. The temporary iframe
playtest logged a tooling MutationObserver error at startup; the game still loaded/played normally. The local
playtest page was removed afterwards. No physical-device test or ten-minute browser timing wait performed;
routine cadence was verified with the real-house automated simulation. `git diff --check` clean.
Files: `world/home/homeFurniture.ts`, `world/CouchPillows.test.ts`, `config/activities.ts`,
`human/activities/ActivityScheduler.ts`, `ActivityScheduler.test.ts`, `HumanActivityController.ts`,
`HumanActivityController.test.ts` (under `src/`); `docs/ACTIVITIES.md`, `docs/CURRENT_STATE.md`.

OpenAI Codex (2026-09-27): added the owner's **Pillow Mischief** and **Moke, Get Down** activities. All three
pillow-bearing sofas offer **Dig & Toss Pillows** through E / controller A / touch paw while Moke stands on them
with an empty mouth. He alternates digging paws, tosses that sofa's existing pillows and earns **PILLOWS = FUN
TO MOVE**. The human says "Moke don't mess up the pillows!", picks up each pillow and puts it back, then resumes
the routine. Explicit replay is available after cleanup/cooldown. Landing on a coffee table makes the human
come over, say "Moke get down", look irritated and stand hands-on-hips until Moke leaves it. Passing underneath
or jumping past does not trigger this. No forced movement, higher jump, new dependencies or external assets.
Both activities use existing role arbitration, pause with game time and clean up on heist interruption/reset.
Only nine throw pillows are unmerged; other scenery stays batched. Behavior/animation remain separate.
Also reduced successful delivery recurrence at the owner's request to a random **600–900 seconds** (10–15
minutes), never sooner than ten minutes; missed deliveries retain the 50–110-second retry and ten-second ring
cutoff. Included in the owner's requested household-activity commit on `main`.

Verification: `npm test` **415 tests / 56 files passed**; `npm run build` passed, including strict typecheck and
the production guard (all 18 private reference files excluded); `git diff --check` clean. Tests run complete
repeat pillow cleanup in all three sofas/chaise with the real human body/navigation, held-pillow reset,
pause/interruption cleanup, table scolding through repeated visits, floor/airborne rejection, digging paws,
hands-on-hips placement/frowning and the 10–15-minute successful delivery timer. Browser smoke: startup,
rendering of the existing pillows, live initial bell objective, pause and console checked—no runtime errors,
only the known missing-final-Moke-model warning. Held movement is not exposed by the available browser controls,
so the full new sequences were verified in automation, not a hands-on browser or physical-device playthrough.

Files for this refinement (delivery/kitchen work included in the same commit):
- Activities/input: `activities/PillowDig.ts`, `activities/TableManners.ts`, `activities/DogActivity.ts`,
  `activities/DoorDelivery.ts`, `interactions/Interactable.ts`, `core/Game.ts` (under `src/`).
- Furniture/config: `world/CouchPillows.ts`, `world/furniture.ts`, `world/home/homeFurniture.ts`,
  `config/mischief.ts`, `config/homeActivities.ts`, `config/dogLogic.ts` (under `src/`).
- Poses/tests: `human/HumanRig.ts`, `human/HumanAnimationController.ts`, `player/MokeAnimationController.ts`,
  `player/ToonMokeVisual.ts`, `player/gltf/clips.ts`, `activities/Mischief.test.ts`,
  `activities/DogActivities.test.ts`, `human/HumanAnimationController.test.ts` (under `src/`).
- Docs: `CURRENT_STATE.md`, `ACTIVITIES.md`, `CONTROLS.md`, `DOG_LOGIC.md`, `HUMAN_SYSTEM.md` (under `docs/`).

OpenAI Codex: added the owner's requested **Protect the House** delivery event and **Dinner Helper** kitchen
begging activity (2026-09-27). Per the owner's follow-up, the exterior door is now **left of the window** on the
original TV living room's exterior west wall. A louder two-tone DING-DONG chime rings every two seconds for at most ten
unanswered seconds, then leaves silently and reschedules. A nearby bark starts three alternating barks and three
growls before the human answers, accepts an Amazon-labelled package from a temporary doorstep visitor,
and Moke learns **BARK = PROTECTOR**. The outside remains non-playable. Island carrot chopping rotates into the
human's routine (also dinner prep); waiting nearby with an empty mouth for four seconds unlocks **Beg for a
Carrot**. The human reaches to the board and feeds him, earning **BEG + KITCHEN = FOOD**. Both use the existing
human-role arbitration and unified E / controller A / touch paw actions, have replay/cooldown cleanup, and defer
to Sock Heist. No dependencies or external assets; scope recorded in D21. Included in the owner's requested
household-activity commit on `main`.
The first delivery is randomized 25–45 seconds into play; successful visits now wait 10–15 minutes, while
unanswered visits retry after 50–110 seconds (plus brief feedback after a success). Timers freeze on pause; repeated barks cannot restart or
skip the guard routine. The visitor/door/package positions and threshold collision moved with the door.

Verification for this addition: strict typecheck and production build passed (all 18 private reference files
excluded). Full regression suite: **407 tests across 55 files passed**. Coverage includes repeated deliveries
and begging, distant barks, occupied door approach (real Rapier bodies), duplicate input/rewards, walking away,
timeout cleanup, heist interruption, food blocked by the island, explicit beg replacing a fading trick, and
Moke reaching—but not walking/jumping through—the exterior threshold, unanswered cutoff at ten seconds,
random repeat timing, the six-voice guard routine, outward door opening/package placement, and chime scheduling.
Browser smoke testing at localhost:
startup, new closed-door rendering, live doorbell objective, distant bark not answering the door, pausing during
the event, and console inspection (no runtime errors; only the known missing-final-Moke-model warning).
Follow-up browser check confirmed the relocated door renders to the left of the window and pause still works.
The owner's subsequent audio refinement replaces the three-note sound with a louder descending two-tone
DING-DONG (659.25 → 523.25 Hz); the two-second repeats and ten-second unanswered cutoff are unchanged.
Rechecked the chime and activity tests (**27 tests / 2 files passed**) and strict typecheck/production build with
the private-reference guard. Subjective speaker loudness remains an owner listening check.
Full interactive handoff/feeding animation and
physical-phone/gamepad play remain owner playtest items; the complete state sequences were tested in automation.

OpenAI Codex: verified and refined rope-specific tug-of-war (2026-09-27): Moke can bring the rope back for repeated
matches without an automatic loop; he plants and pulls more visibly while the human leans into a staggered tugging
stance. Before that, OpenAI Codex added the rope branch (2026-09-26): Moke braces, pulls and growls; the human visibly
tugs, always concedes after a short contest, and Moke learns that he is the strongest in the house.
Committed on `main` at the owner's request. Before that, Claude Code: reviewed and continued the human NPC reconstruction (2026-09-26): lofted jeans and shirt, sculpted hair,
the laundry scene, the NavGrid squeeze and false-arrival fixes, seat entries, attention weights, petting, and a
multi-day stability test (see Verification Status), committed at `6fc0f8f`. Before that, OpenAI Codex: human NPC reconstruction
(2026-09-26), with a rebuilt rear silhouette, clothing and hair, readable laundry action, invalid-anchor recovery and
stronger long-run coverage, included in `6fc0f8f`. Before that,
Codex's independent Phase 4 audit fixes were committed and pushed at `6dd0e0b`. Claude Code: all of Phase 4
(committed and pushed before the audit). Before that, Claude Code: the jump, the combined bark/growl button and the touch paw menu (committed and pushed at the owner's
request), after all of Phase 3 (committed and pushed
at the owner's request for phone testing) and committing, tagging and pushing Phase 2.
Before that, Claude closed Phase 1 (a review of Codex's commits with fixes, GitHub Pages hosting, the trick button,
Moke's tail and a deeper growl). OpenAI Codex committed its Phase 1 audit, gamepad support, the cute growl and a
collar refit.

## Completed
**Phase 4, "Moke's Home & Family Life" (2026-09-25; committed to `main`; awaiting owner sign-off).** Details in `docs/PHASE_4.md`,
`HOME_REFERENCE.md`, `HUMAN_SYSTEM.md`, `ACTIVITIES.md`, `DOG_LOGIC.md`.
- **4.1 References:** private reference photos in `reference/home/` (git-ignored like the Moke photos; the build's
  leak check covers them; `reference/home/README.md` explains); the game's house is described in
  `docs/HOME_REFERENCE.md` (layout, rooms, scale, dog-scale features).
- **4.2 The home:** `world/Home.ts`: the living room's hallway now opens into a new wing: the
  kitchen and family room (one great room) and the dining room, plus the sunroom through glass (`world/home/`). Built
  in code, no photo textures. Whole-house colliders, NavGrid and fitted sun shadows; props kept inside the house.
- **4.3 The human:** `StylizedHumanVisual` (a skinned, code-built stylized adult: face with moving eyes, blinks,
  brows and mouth; close layered hair; untucked sage long-sleeve button-down; continuous jeans silhouette; hands
  with fingers; props including visible laundry), animated by `HumanAnimationController` over the `HumanRig` contract.
  `ToonHumanVisual` removed.
- **4.4 Daily life:** `HumanActivityController` + `ActivityScheduler` + activities as data (`config/activities.ts`)
  at interaction points (`world/home/places.ts`): TV, reading, phone, coffee, cooking then dinner, relaxing, the
  counter, laundry. Sits and stands; routes round Moke; gives up rather than teleports; plugged into `HumanBrain` as
  its idle driver so the Sock Heist interrupts and resumes it. The TV glows, a pot steams, dinner appears.
- **4.5 Moke ↔ human:** `HumanReactions` (look, hello, bark replies, attention, praise, pats, "not now"); "Get Pets";
  Moke's petted reaction (sit, head up into the hand, wag, a heart).
- **4.6–4.8:** Treat Hunt, Perfect Nap (seven nap spots; "Nap Here"), Make Human Play, on one lifecycle
  (`activities/`). E / the paw sniffs when there's nothing to interact with.
- **4.9 Dog Logic:** nine equations (`config/dogLogic.ts`), the card draws any of them, queued, remembered.
- **4.10:** browser play-throughs (desktop, emulated phone), performance vs. the baseline, the build's privacy check.

**Owner requests, 2026-09-26–27 (committed on `main`): rope tug-of-war and replay refinement.** Carrying the rope toy to the human now starts a
rope-specific branch of Make Human Play rather than fetch. The human approaches, grips the other end and visibly
leans into a low, staggered stance for 6–8 seconds. Moke plants all four legs, pulls backward and growls automatically;
the human always concedes, Moke keeps the rope, and the win teaches **HUMAN + TOY = PLAY** and **MOKE = STRONGEST**.
After the short win feedback, dropping the rope or carrying it away and bringing it back starts another match; simply
remaining beside the human does not auto-loop. The ball retains its existing fetch loop. Dropping the rope during a
contest or a higher-priority interruption cancels and cleans up the tug pose.
- Verification: focused activity/animation/visual tests pass (**5 files / 66 tests**), including two consecutive tug
  matches; full typecheck and **53 files / 392 tests** pass; production build passes (main bundle 1,025.13 kB /
  289.55 kB gzip); `verify-dist` checked 20
  output files against all 18 private references and found no leak; `git diff --check` passes. The development game
  reloads and enters play; the only browser warning is the documented missing final `moke.glb` fallback. The complete
  tug was exercised in the real-home integration test, not manually navigated in the browser in this pass.

**Owner requests, 2026-09-25 (committed and pushed): Moke can jump; one button barks or growls; the paw menu on touch.** The owner asked for nothing
else to change in the game's look and feel.
- **Jump:** Space, controller **B** (was bark), and a new touch **JUMP** button. He can get up onto the couch seat
  and the coffee table (0.45 m), the highest places he can reach: never the TV console or side table (0.56 m), the
  couch's arms (0.64 m) or its back (0.88 m). The cap is measured from the floor, so jumping from the couch is only
  a little hop and can't chain higher. No jumping under the coffee table; a press just before landing still counts;
  Space or B in his bed gets him up.
  - **How it's enforced:** the take-off speed puts his feet at exactly 0.50 m at the top. He counts as standing only
    with something under his middle (`CharacterBody.groundBelow`), so he slides off an edge rather than balancing on
    a corner. In the air he can't slide up over an edge (`move({ noClimbing })`). Tuning: `JUMP` and
    `MOKE_BODY.minSlopeSlide` in `config/movement.ts`.
  - **So he stands on cushions, not inside them:** Moke-only (`thin`) colliders for the couch's arms, back cushions
    and pillows, the books and mug on the coffee table, and the plant's leaves (so he can't stand on the pot).
    Their footprints are inside the furniture's own, so the camera, the human's eyes and pathing are unchanged.
  - **Look:** in the air his legs stop walking and reach: front paws forward, hind legs back. His nose goes up on
    the way up and down on the way down, his ears and tail fly, his mouth opens, and he squashes a little on landing
    (`air`, `rise`, `land` in `MokeAnimationState`). The glTF path gets a `jump` clip.
  - **Sock Heist:** jumping up with the sock works as keep-away; the human grabs from the edge and fumbles as
    always. The treat is now never put down inside furniture (`treatSpot`): with Moke up on the couch it could have
    landed inside the couch and stalled the heist.
- **Voice:** F, controller **Y** (was growl) and the touch Bark button now bark **or** growl at random (50/50,
  `BARK.growlChance`). **G no longer does anything** (it was the separate growl key). Only barks alert the human, as
  before.
- **Touch layout:** JUMP sits just outside the small-button arc, between Sniff and Trick. In portrait the interact
  label moved up 18 px to clear it.
- **Then (owner: "too many button controls on the screen"): the paw menu.** On touch, only the stick, the paw and
  pause show. A **tap** on the paw interacts (on release). **Holding** it for 0.3 s pops Jump, Bark, Sniff, Trick and
  Run out of it along the same arc. Slide onto one and let go, or let go and tap one. They tuck back in after 2.5 s
  unused, at once on a paw tap or a camera drag, and on pause, rotation or focus loss; moving with the stick keeps
  them out. With RUN on, the stick is coral. First play shows "Hold for more" above the paw, and the start toast
  says "Hold the paw button for more". Code: `TouchInput` (`TOUCH.menuHoldTime`, `menuIdleClose` in
  `config/input.ts`), `.touch-actions.is-open` in `main.css`.

**Owner request, 2026-09-25 (committed and pushed): a music volume, and a second song, "Japan Stores".** The owner: "The music
sounds great." The pause screen now has **Music** (Hawaiian, Japan Stores or Off) and **Music volume** (0–150%),
both remembered; old saved settings carry over (Music off stays off). The owner asked for 8-bit versions of real
Japanese store entrance chimes (FamilyMart, Lawson, 7-Eleven, Don Quijote), linking videos. Those jingles are other
people's compositions (FamilyMart's is a Panasonic melody; Don Quijote's is its own theme song), and the repo is
public with an original/CC0/licensed-only rule, so they weren't copied. Instead, an original theme in that spirit,
"Irasshaimase!" (`src/audio/music.ts`): every 50 s loop opens with an original "ding-dong… welcome!" door chime,
then a bright tune in the Japanese pop pentatonic over a bouncy shop-radio groove (octave-jumping bass, off-beat
stabs, a thin pulse lead, a kick/snare/hat drum machine). Midway the bells play the Westminster Quarters, the
Japanese school chime (1793, public domain). Switching songs crossfades. The music code now takes a band per song;
the Hawaiian song's note list was fingerprinted before and after the change and is identical.

**Owner request, 2026-09-25 (committed and pushed): background music.** "8-bit video games but Hawaiian styled… like
elevator muzak". An original tune, "Aloha, Moke" (`src/audio/music.ts`): 24 bars, a 64 s loop, 90 BPM, gently swung;
a triangle bass walking between chords, a pulse-wave ukulele strumming the island rhythm on real uke chord
shapes, a square-wave "steel guitar" lead sliding into notes with vibrato and a soft echo, and a quiet shaker. The
harmony is the classic Hawaiian vamp (C6, F6, D7, G7, a bridge through A7). It starts with PLAY, fades in, carries
on quieter on the pause screen, and the pause screen's new **Music** switch turns it off (remembered). Level 0.09:
about −36 dB, some 7 dB under a bark; measured, not heard.

**Owner's phone test, 2026-09-25 (committed and pushed): sound on phones, no sniff button, portrait welcome.** The owner:
"the mobile looks and plays great", but no bark or growl sound on their phone.
- **Sound on phones:** every tap, click or key now wakes the audio (`AudioManager.wake()`); it used to be woken only
  by PLAY/RESUME, and never from iOS Safari's `interrupted` state (a call, the lock screen, switching apps). A
  sound asked for by the waking tap waits for the audio instead of being lost. iPhones get the `playback` audio
  session, so the silent switch doesn't mute the game (`AUDIO.iosSession`; it also pauses other apps' music).
- **Other sounds checked:** all ten rendered offline through a phone-speaker filter. Only the growl (−13 dB) and the
  drop (−16 dB) vanished on a phone speaker; they now have mid-range layers (a throaty rasp, a soft tock) that bring
  them back while changing full-range playback by under 0.5 dB (`AUDIO.speakerPresence`). Table in
  `docs/MOBILE.md`. The bark was always loud enough, so a silent bark means the audio never started: the
  silent switch or the unresumed `interrupted` state are the likely causes. Neither can be reproduced here.
- **No sniff on touch:** the paw menu is Bark, Jump, Trick, Run on one arc (Jump took Sniff's spot, closer to the
  thumb). R and the controller's right-stick press still sniff.
- **Portrait welcome:** the "Rotate your phone" line and the "Landscape is best" chip are gone, the manifest allows any
  orientation, and FULLSCREEN no longer locks landscape.

**Phase 3 (built and pushed, not closed): Sock Heist + mobile web play.** Details: `docs/SOCK_HEIST.md`, `docs/MOBILE.md`,
`docs/PHASE_3.md`.
- **Sock Heist,** the first complete loop. Moke steals the sock from the rug; the human, folding laundry by the basket, notices
  ("Hey! That's my sock!"), chases him round the furniture, fumbles every grab, loses him and searches, gets
  frustrated and fetches a treat from the jar on the TV console, offers it, and trades it for the sock. Moke eats
  the treat, and SOCK = TREAT pops up. Then PLAY AGAIN (reset without a reload) or KEEP EXPLORING. About a minute
  when played straight; longer when he hides or keeps away.
  - **No failure:** the human never catches him, and frustration always ends the chase with a treat. Hiding under
    the coffee table gives a standoff ("Come out of there!") that frustrates him faster. Dropping the sock
    mid-chase makes him fetch it back to the basket and re-arm.
  - **The human** (`src/human/`): `HumanBrain` (explicit state machine, one handler per state, pure logic),
    `HumanAwareness` (sight cone + line of sight + feel + hearing a bark), `NavGrid` (A* on a grid built from the
    room's colliders, no dependency), `HumanController` (Rapier capsule), `ToonHumanVisual` (a code-built
    placeholder person, kept apart from behaviour like Moke's). A speech bubble over his head; he turns
    see-through when he blocks the camera.
  - **Orchestration** (`src/heist/`): `SockHeistController` (phases, the "Give Sock" hand-over, eating,
    discovery, completion, reset), the reusable `Treat` (scent, eye appeal, "Eat Treat"), `DogLogicMemory`
    (SOCK = TREAT remembered in the browser, "Still true" on repeats) and the `GameEvents` hub
    (`src/core/GameEvents.ts`).
  - New furniture: a laundry basket and a treat jar. New synthesized sounds: surprise whistle, grab whoosh,
    treat-bag rustle, crunch, discovery chime. Moke has an eating animation (`eat` in the clip spec).
- **Mobile web play,** the same build:
  - **Touch:** a floating joystick on the left half (push past its ring to run), drag anywhere else to look, and
    buttons for Interact (context label), Bark, Sniff, Trick, Run (toggle) and Pause. Multi-touch by pointer ID;
    everything releases on lift, cancel, blur, pause and rotation. Browser gestures (scroll, pinch, the iOS
    double-tap zoom) are blocked only during play.
  - **Input modes:** keyboard, touch or gamepad, chosen from device capabilities and switched by last use (never the
    user-agent); a touchscreen laptop stays in keyboard mode until the screen is touched. All three feed the same
    `InputState` actions. Prompts and hints follow the mode ("E — Pick Up Sock" / "Pick Up Sock").
  - **Screen:** safe areas, landscape first, portrait playable with a wider field of view and a rotate hint;
    fullscreen button where the browser supports it; first-play onboarding per input mode.
  - **Quality:** HIGH (desktop, unchanged), MEDIUM and LOW (phones) presets with dynamic resolution
    (`src/core/Quality.ts`, `src/config/quality.ts`); `?quality=` overrides.
  - **Lifecycle:** hiding the page pauses the game, suspends audio and resets the frame clock (no time jump).
  - **Home-screen web app:** manifest, icons (`scripts/make-icons.mjs`), a service worker generated at build time
    (production only, never on localhost unless `?sw=on`; `?sw=off` removes it).
  - **LAN testing:** `npm run dev:lan` (opt-in; plain `npm run dev` stays local-only).
- **Tests:** 11 new test files (touch, joystick, input mode, quality, events, control glyphs, nav grid, awareness,
  the brain, the human's body, the heist controller), 283 tests in all.

**Phase 2 (complete, tag `phase-2-complete`): "Make Moke actually Moke", the Moke character foundation.**
- **The final-model path:**
  - `GltfMokeVisual` (`src/player/gltf/`) plays a `moke.glb` built to `docs/MOKE_3D_SPEC.md`:
    - scale and orientation from config;
    - an `AnimationMixer` with clips looked up by name;
    - damped crossfades;
    - the `socket_mouth`, `socket_collar` and `socket_back` sockets;
    - a procedural layer (head/neck glances and tilts, a head lift while carrying, tail wag, ear bounce, jaw, blink);
    - an additive `duck` for the coffee table.
  - Spec problems (clips, bones, sockets, the `blink` morph, height) are reported, never fatal.
  - `createMokeVisual()` picks the model or the stand-in and warns why. A build-time flag means no request and no
    404 while the file is missing.
- **Animation:** `selectClips` maps the model-independent state to clips:
  - actions take their share first, locomotion gets the rest as a 1D blend of the two nearest gaits, with playback
    scaled so the feet keep pace;
  - missing clips are skipped cleanly;
  - clip names and need levels are in `MOKE_CLIPS`.
- **Personality:** after ~8 s standing still he sits (sometimes a play-bow stretch first) and hops straight up when
  he moves. Sometimes he tilts his head at something new. Lying down is staged rump first, then front. Sniffing
  lowers his head toward the strongest scent; a bark lifts his tail.
- **Attention:** `AttentionSystem` has him glance at toys and his bed in front of him, look away, get bored of
  staring, follow the scent while sniffing, and stay quiet while busy or running.
- **Carrying:** carried toys use the reusable `attachments.mouth` socket on both visuals. The sock, ball and rope toy
  offsets were retuned so each sits in his mouth.
- **One authoritative scale:** `MOKE_CHARACTER.size` (`src/config/mokeCharacter.ts`). The camera pivot and ducking
  threshold derive from it, with values unchanged; `MOKE_SIZE` is gone from `world.ts`.
- **Performance:** no per-frame allocations in the new code; the gamepad path's two per-frame allocations were
  removed (a Phase 1 review item).
- **Docs:**
  - new: `MOKE_3D_SPEC.md`, `MOKE_INTEGRATION.md` and `PHASE_2.md`;
  - updated: `MOKE_CHARACTER_REFERENCE.md` (modelling observations), `ASSETS.md`, `ARCHITECTURE.md`,
    `DECISIONS.md` (D14; D12 is now the stand-in), `AGENTS.md` and `README.md`.
- **Not done: the final `moke.glb`.** It needs external modelling, texturing, rigging and animation.
**Milestone 1: foundation.**
- Vite + strict TypeScript + three.js, Vitest, static build.
- Original I'M DOG? screens; state machine; fixed 60 Hz step; resize/DPR-aware renderer; action-based input.
- Standard USB/Bluetooth gamepad support: automatic polling/detection, analog movement, right-stick camera, D-pad,
  face/shoulder actions, and controller start/pause/resume. Keyboard and mouse work concurrently.
- Asset fallbacks, debug panel, private-photo guards.

**Milestone 2: basic Moke character.**
- Rapier physics; placeholder Moke with procedural animation and idle personality.
- Trot / run (Shift) / walk (C); smooth acceleration, braking and turning; collision; ducking under furniture.

**Milestone 3: third-person camera.**
- Low dog-height orbit with smoothed follow and wheel zoom.
- Swept-sphere collision (walls always win); side-stepping and lifting away from walls; flattening under low furniture.
- Auto-follow; WASD direction lock while keys are held (`MoveBasis`); sensitivity/invert settings.

**Milestone 4: living room** (`LivingRoom`, which replaces the temporary greybox).
- **The room:** a furnished 7 × 6 m living room at true human scale.
  - An oatmeal linen couch with leaf-print, grey-lattice and mustard pillows.
  - A patterned round rug, and a walnut coffee table (with books, a mug and a remote) that Moke can duck under.
  - A walnut TV console with a TV; a brass floor lamp with a glowing shade and warm light; an oak side table.
  - A potted plant, framed wall art, curtains, and a garden view through the window.
  - **Moke's bed** sits in the window's sun, open at the front.
- **The hallway:** a short hallway through a doorway, with a runner, a closed door at the end and a ceiling light.
  It's there for movement and camera testing in tight spaces.
- **Textures:** original procedural canvas textures (floorboards, rug, pillows, art, garden), deterministic and with no image files.
- **Cheap to draw:** `StaticSceneBuilder` merges static parts by material, so the room is 44 meshes. It also derives
  colliders (33 in total) from parts or simple boxes.
- **Lighting:** hemisphere fill + window sun (shadows now cover the hallway too), soft image-based reflections
  (`RoomEnvironment`), a lamp point light and a hallway point light. The balance is in `config/engine.ts`.
- `LivingRoom.landmarks` names key spots (bed, bed front, under the table, hallway) for tests and later milestones.

**Milestone 5: interaction framework.**
- `Interactable` (id, type, label, distance, enabled, position, facing/priority, callback) and `InteractionSystem`
  (registry; picks the target Moke is near and facing; priority; no flicker between close rivals).
- Contextual prompt overlay ("E — Pick Up Sock" style), hidden outside play. E triggers the current target.
- Debug panel section "Interaction" (registered count, current target and distance).
- No interactable is registered yet in M5 itself; the sock (M6) is the first.

**Milestone 6: sock.**
- A dark-grey sock with a lighter grey cuff pattern lies on the rug (`landmarks.sock`). "E — Pick Up Sock" → it rides crosswise in
  his mouth (`mouthSocket`); he can walk, turn and run with it (head up, happier tail, tongue hidden).
- "E — Drop Sock" drops it just ahead of his mouth with some of his momentum; Rapier makes it fall and settle.
- Generic `PickupSystem` / `Carryable` and `Prop` / `PropBody`: the ball and toy (M7) reuse them unchanged.
- The sock doesn't collide with Moke (he walks over it); nothing collides with the camera.
- Debug panel: "carrying" in the Interaction section; Physics shows the extra bodies.

**Milestone 7: physics toys.**
- A tennis ball (`landmarks.ball`, open floor right of spawn) and a teal/cream knotted rope toy (`landmarks.toy`,
  near the TV console). Both roll or slide when Moke bumps them, and both can be picked up, carried and dropped
  ("Pick Up Tennis Ball", "Pick Up Rope Toy") through the same `PickupSystem`, with no one-off logic.
- A toy-only bumper collider on Moke knocks the ball ahead (Rapier tests: he never climbs a toy; the ball stays in
  the room and settles). Speeds are capped per prop; props that escape return to their spot.
- Debug panel → Physics → `props`: each prop's state (carried / asleep / speed).

**Milestone 8: sniff mode (+ bark).**
- Q: about 4 s of sniff mode. The nearest/strongest scents (sock = lilac, toys = mint, bed = gold) send up soft
  curling wisps that lean toward his nose, with a gentle glow pulsing at each source. Moke puts his nose down and
  twitches; the screen edges get a warm haze. Reusable `ScentSystem` / `ScentSource` with all eight categories.
- F: bark. A little hop and head jolt, the mouth opens, a comic "Arf!"/"Woof!" pops above his head, and a
  synthesized bark plays. The sniff, pickup and drop sounds are synthesized too (`AudioManager`, unlocked by PLAY).
- Debug panel: "Scent" (sniff state, sources, the ranked nearby list); "Game" shows audio state and bark count.
- No treat placeholder was added (optional in the spec); the four sources are the sock, rope toy, ball and bed.

**Milestone 10 (done): Moke's look, modelled on the real Moke.**
- `ToonMokeVisual` replaces `PlaceholderDogVisual` (deleted). Generated entirely in code, no image files.
- First pass: an anime look from the owner's illustration. Current pass: the owner asked for "less jagged, more like
  the real dog", so it now follows the photos in `reference/moke/`:
  - **Coat:** soft rounded clumps covered in a layer of small curls (`furClump` `curls`), with a soft shadow in the
    creases between curls (`furCavity` vertex attribute). No pointed tufts. A round cotton-ball head, wavy
    cream-tinted ears that widen his head at ear level, a fluffy chest, trimmed curly legs.
  - **Face:** round, very dark glossy eyes (not big anime eyes), a bigger glossy black button nose on a short,
    broad muzzle with a fluffy mustache and beard. No blush, no drawn smile: the mouth only shows (dark lips, pink
    tongue) when he barks or pants. Closed eyes are a short dark lash line.
  - **Shading:** soft (wide lit/shade transition) with neutral grey shade, and a thin soft grey silhouette line
    (`MOKE_LOOK.outline.enabled` switches it off).
  - **Ears shortened** (owner, comparing with the "Relax" bandana photo): they end at about mouth level instead
    of below the jaw. Only their length changed.
  - **Collar and tag** (owner request, then refined against a photo of Moke wearing his): a blue strap snug round
    his neck immediately beneath the round head, ending under the chin before the muzzle and hidden by fur at the
    sides and back; a navy bone-shaped tag attached to the strap by a silver ring, hanging straight down and
    jingling a little as he trots. Colours and the name are in `MOKE_LOOK.collar`.
  - **Tail** (owner, from a photo of Moke from the side): one long, curly plume that rises out of the top of his
    rump, arches and curls forward over his back. It's a single fur clump bent along a curve
    (`bendAlongCurve`), rooted inside the rump so it stays attached while it wags, sweeps back at a run or tucks
    down. Shape and root are `TAIL` in `ToonMokeVisual.ts`. (Before, a round pom-pom floated above his back on a
    thin stem hidden in the fur, so it looked detached.)
- Static parts are merged: 9 fur meshes, each with a silhouette line; about 110k triangles including the lines.
- The tail tucks lower while he ducks, so the plume still clears the coffee table.
- All look numbers are in `src/config/mokeLook.ts` (palette, key light, crease shading, outline, collar, blinks).
- Gameplay untouched (D7): same `MokeVisual` interface, same `mouthSocket`, same animation state.

**Milestone 10 (done): tricks** (owner request: "replace the smell button with a trick button").
- Q / controller X: a random trick, never the same twice in a row, all things a small dog really does:
  - **belly up:** lies down, rolls onto his back with all four paws up and a wiggle, head turned to look at you,
    tongue out;
  - **beg:** up on his hind legs, front paws paddling, a little sway for balance, tail out behind;
  - **give paw:** sits, lifts his right front paw and shakes, with a head tilt;
  - **spin:** one quick circle chasing his tail, paws pattering.
- He stays put for a trick (about 1.2–2.8 s); moving or E cuts it short straight away. No belly-up with something
  in his mouth; no begging under the furniture; not in his bed, while sniffing or mid-trick.
- **Sniff moved** (owner's choice) from Q to **R**, and from X to **pressing the right stick** on a controller.
- Code: `player/Tricks.ts`, `MokeAnimationController.trick/cancelTrick`, `TrickPose` in `ToonMokeVisual`, lengths in
  `MOKE_ANIMATION.tricks`.

**Milestone 10 (done): review fixes and hosting.**
- Code review of Codex's commits (`6804ffd`, `3a2d761`); fixed:
  - Enter/Space on any focused menu control (CONTROLS, the invert-Y box…) also started or resumed the game. Menu
    confirm/resume are now controller-only (A, Start); keyboard menus use the focused button natively.
  - Esc on the pause screen resumed the game, so closing the Controls dialog with Esc resumed play (and Esc that
    released the mouse could un-pause at once). Esc now only pauses.
  - Controller buttons still held after a pause or focus loss were dropped until re-pressed. They're now held
    again without counting a new press (so holding Start can't re-trigger a resume).
  - Menu decisions moved into `core/MenuInput.ts` (tested); A or Start closes the Controls dialog when it's open.
- Not fixed yet (from the same review): the toast and "E — …" prompt aren't announced by screen readers (their
  text changes while still `aria-hidden`); Codex recoloured the sock charcoal without updating the docs (the M6 notes
  below still say coral). The two small controller-code allocations per frame were fixed in Phase 2.
- **Hosting:** GitHub Pages at https://christopher-013.github.io/im-dog/ via `.github/workflows/deploy-pages.yml` (tests + build on every push to
  `main`). The owner chose to make the repo public; the git history was audited first (only the photo folder's
  README was ever committed; no images, secrets or private files).

**Milestone 10 (done): title screen.**
- The title and loading stacks are no longer scroll containers (that produced a horizontal scrollbar and clipped
  the tilted "?"). The logo scales with both width and height (`min(10.5vw, 17vh)`), and very short windows hide
  the Japanese tag. Cards (pause, error, controls) still scroll on tiny windows.
- Critical inline styles keep the loading logo, text and HUD hidden until their full stylesheet is ready, preventing
  an unstyled image/text flash during refresh.
- The dog-face "O" is now 0.76em and centred on the capitals, in line with D and G.

**Milestone 9: rest.**
- In or at the open front of his bed, "E — Lie Down". He shuffles to the centre, turns round to face out and flops
  into a sphinx pose (tummy down, front paws forward, head resting, sleepy half-closed eyes, lazy tail).
- The camera drops and settles a little closer, and looks down into the bed so the bolster never blocks the view.
- The HUD goes quiet: a soft breathing "Resting…" note, the toast hidden, the "E — Get Up" prompt dimmed.
- E or any fresh movement key stands him up (0.45 s), then he's free. No nap mini-game.
- `RestSystem` (state machine: standing → settling → resting → rising), `MokeController.glideTo` for the shuffle,
  `MokeAnimationState.rest`, `CameraTarget.rest`. Debug panel: Moke → `rest` phase and pose.

## Current Architecture
- `Game` owns the scene, renderer, input, physics, UI and state machine (loading, menu, playing, paused,
  **complete**, error). Frame order:
  1. input (`InputManager`: keyboard/mouse, gamepad and touch into one `InputState`; input mode tracking)
  2. global keys and menu commands (including PLAY AGAIN on the completion screen)
  3. discrete actions (while playing): interact → `InteractionSystem.interact()`, bark, growl, trick, sniff,
     move → get up
  4. fixed steps: `MoveBasis` → `MoveIntent` → `Moke.fixedUpdate` (or `glideTo` / held still by `RestSystem`, a
     trick or eating) → `RestSystem.update` → **`SockHeistRuntime.fixedUpdate`** (the human's senses, brain and
     body; the heist controller) → `PhysicsWorld.step` → `Prop.afterStep`
  5. `updateAttention` (what he glances at) → `Moke.update`, **the human's visual, speech bubble and see-through**,
     `Prop.render`, interaction prompt, `ScentSystem` + `ScentWisps`, resting HUD
  6. `ThirdPersonCamera.update` (bark bubble placed after it)
  7. dynamic resolution (phones only) → render
  8. debug
- **Sock Heist:** `SockHeistRuntime` (`src/heist/`) builds and wires the pieces: `SockHeistController` (phases),
  the `Human` (`HumanBrain` → `HumanController` → `StylizedHumanVisual` since Phase 4, with `HumanAwareness` and `NavGrid`), the
  `Treat` and `DogLogicMemory`. They talk to the rest of the game through `GameEvents` and the existing
  `InteractionSystem` / `PickupSystem`. See `docs/SOCK_HEIST.md` and `docs/ARCHITECTURE.md` → "Sock Heist".
- **Input and mobile:** `TouchInput` + `VirtualJoystick` feed virtual `Touch:*` keys and a touch analog source;
  `InputMode` picks and tracks the mode; `ControlGlyphs` makes mode-aware labels. Quality presets and
  `AdaptiveResolution` in `core/Quality.ts`. See `docs/MOBILE.md`.
- **Moke:** `MokeController` → `MokeAnimationController` (+ `AttentionSystem` → `Moke.lookAt`) → `MokeVisual`.
  `createMokeVisual()` picks `GltfMokeVisual` (`moke.glb`, not made yet) or the `ToonMokeVisual` stand-in. Gameplay
  never touches meshes. Carrying uses `visual.attachments.mouth`. Moke's size lives only in `MOKE_CHARACTER.size`.
- **Physics:** `PhysicsWorld` (static boxes with collision layers, `sweepSphere`, `rayDistance`), `CharacterBody`
  (kinematic capsule + toy bumper) and `PropBody` (dynamic props on the `toy` layer).
- **Gameplay systems:** `interactions/` (`InteractionSystem`, `PickupSystem`, `RestSystem`), `props/` (`Prop`),
  `senses/` (`ScentSystem`, `ScentWisps`), `audio/` (`AudioManager`, synthesized sounds), `player/Bark.ts`.
- **Phase 4:** `Home` (the living room + the wing) replaces `LivingRoom` in `Game`; the human's routine
  (`HumanActivityController`) is the brain's idle driver; `DogActivityDirector` runs the dog activities in the fixed
  step after the heist; `HouseholdEffects` shows the TV, cooking and dinner. See `docs/ARCHITECTURE.md`.
- **World:**
  - `LivingRoom` (shell, layout, spawn, landmarks) is built from `furniture.ts` pieces via `StaticSceneBuilder`.
  - Palette in `materials.ts`, textures in `textures.ts`.
  - `RoomLighting` plus `applySoftEnvironment`.
- **Tuning** is in `src/config/`: `movement.ts`, `camera.ts`, `animation.ts`, `input.ts` (including `TOUCH`),
  `engine.ts` (including the lighting balance), `world.ts`, `interaction.ts` (reach, rest), `props.ts`,
  `senses.ts`, `audio.ts`, `mokeCharacter.ts` (size and `moke.glb` conventions), `attention.ts`, and since Phase 3
  `human.ts` (the human's body, movement, sight, chase and treat timing), `heist.ts` (lines, SOCK = TREAT timing)
  and `quality.ts`.
- **Moke's look:** `ToonMokeVisual` + `player/toon/` (fur geometry with curls and creases, soft toon/outline materials, eye and tag textures), tuned in `config/mokeLook.ts`.
- Details: `docs/ARCHITECTURE.md` (sections "Interactions", "Props and carrying", "Sniff mode", "Bark and audio").

## Release Review (2026-09-28, Claude Code, cloud; against `main` at `adb8acf`)
Before sharing the game with friends and family. The owner's unpushed local work (bathroom door, toilet paper) was
not on GitHub and is **not** covered.
- **Stuck-Moke sweep (real Rapier, whole house):**
  - All 711 floor points (every 0.3 m) route back to spawn.
  - About 5,700 run-and-jump hops (8 directions from each point) were logged for wedges and for "can't move afterwards".
- **Fixed: a hard soft-lock.** Hopping at the white step stool (family room, about x 15.8, z 1.6) could leave Moke's
  round bottom resting on edges between the stool and the two sofa arms. He counted as airborne, so he couldn't jump
  (not standing) or walk (no climbing in the air), forever.
  - Fix: `MokeController` safety net. If he's "airborne" but hasn't dropped at all for `JUMP.wedgeTime` (0.4 s),
    he's put back where he last stood.
  - The sweep saw it free him about 23 times at 19 spots (sofa arms, chairs, coffee tables, the stool).
  - Regression test in `Home.test.ts`.
- **Fixed: a jump-only corner.** Moke could hop over the dining-room TV stand's 10 cm base into the corner behind it,
  and only get out by jumping. It's now filled with an invisible collider, 0.6 m high and thin (the camera ignores it).
- **Added: a hold safety net.** If a tug, dig, eating, petting or a trick has held Moke still for
  `HOLD_RELEASE_AFTER` (12 s) while the player keeps pushing to move, `MokeAnimationController.releaseHolds()` lets
  him go. Every such hold is bounded today (the longest is a tug, at most 8 s), so this only catches a future bug.
- **Fixed: flicker at the hallway → kitchen opening.** With the hallway open, its side walls ran 12 cm into the
  kitchen's west wall: two differently painted faces in the same place (z-fighting). They now stop at the kitchen wall.
- **Flicker (z-fighting) sweep, 2026-09-28, after the bathroom landed:** new `src/world/ZFighting.test.ts` scans every flat
  static surface of the house for visible overlapping faces. It found and fixed:
  - the bathroom-side hallway wall running into the kitchen wall again (the wall split for the bathroom door);
  - the bathroom's side walls running through the hallway wall;
  - all three TV screens flush with their bodies (now 4 mm proud);
  - three plant pots with the soil level with the rim;
  - two books on the TV console;
  - the corner counter's quartz poking 1 cm into the oven column.

  The test now fails with the two materials and the location if a new overlap appears.
- **Owner requests, 2026-09-28 (Claude Code):**
  - **Bathroom door:** it rests ajar. It opens as anyone walks through the doorway, stays open while Moke is in
    the bathroom or his toilet-paper trail runs out through it, and goes back to ajar once he's left and the human
    has cleaned the trail up (`BathroomView.paperOut`). Tuning: `BATHROOM_DOOR` in `config/bathroom.ts`.
    `BathroomView.mokeInside` (not `isOpen`) now gates the toilet-paper prompt. Tests in `world/Bathroom.test.ts`.
    The bathroom ceiling no longer overlaps the hallway's.
  - **Delivery driver:** now a different person, built from `COURIER_LOOK` (the old version was the household human
    recoloured blue, bare foot and all). Deep brown skin, a brown peaked cap, a brown short-sleeved button-down with
    bare forearms, brown work trousers and black shoes. `StylizedHumanVisual` takes a `HumanLook` (colours, sleeves,
    trousers, feet, cap); the household human is `HOUSEHOLD_LOOK`, unchanged apart from the collar.
  - **Shirt collar (both humans):** it was a thick ring round the neck with two tabs. It's now an open collar: a
    stand round the back and sides, two pointed leaves folded onto the chest (laid onto the shirt's surface), and a
    V of skin, with the placket starting below it.
- **Home gym + backyard view, 2026-09-28 (owner request, Claude Code):**
  - The old sunroom is now a playable **home gym**. The sliding doors from the dining room are gone (a wide cased
    doorway), and there's a stationary bike and a dumbbell rack on the right, big sliding glass doors to the backyard
    ahead, and a bird cage in the far left corner.
  - A **green-cheeked conure** (`world/Conure.ts`) lives in the cage: it hops, side-steps, bobs, watches Moke and
    flutters up when he barks. The **backyard** is scenery through the glass (patio, BBQ island, bench, umbrellas,
    pots, hedges, trees, sky), not explorable.
  - Code in `world/home/gymAndYard.ts`, `GYM` and `OPENINGS.gymDoorway` / `backyardDoors` in `layout.ts`, and new
    room id `gym`.
  - Tests: `Conure.test.ts`; Home.test (into the gym, round the equipment, up to the cage; the glass doors hold);
    the z-fighting test (it caught four overlaps in the new geometry, all fixed).
  - The family-room monstera by the divider was moved and made a little smaller: its leaves poked through into the
    gym.
  - Cost: about 177 draw calls / 290k triangles from the spawn (was about 151 / 280k).
  - Not done: the gym's fireplace.
  - The family-room windows no longer have a painted garden standing outside them (it showed as a flat picture in
    the yard from the gym's doors); they look out onto the modelled backyard (`gardenWindow(…, paintedView = false)`).
- **Playing with Malibu, 2026-09-28 (owner request, Claude Code):**
  - The bird is **Malibu**, Moke's friend. At the cage's front, **E — Play with Malibu** makes Moke stand on his hind
    legs (the `beg` trick); Malibu hops down to the low perch in front of him and bounces up and down, flapping and
    chirping (`ConureView.play`, `onChirp`; a new synthesized `chirp` sound), then goes back to its usual life. A bark
    ends the game (it flutters to the top perch).
  - New Dog Logic: **MALIBU = FRIEND** (a new bird icon). "Malibu is my friend!" the first time; other lines after.
  - Needs his begging headroom and to be within `CONURE.frontReach` (0.85 m) of the cage front.
  - Tests: `Conure.test.ts` (play: position, bouncing, chirps, stays in the cage, ends; a bark ends it) and a new
    `config/dogLogic.test.ts` (unique ids; every icon exists in `index.html`). Checked headless in Chromium (prompt,
    beg, bounce, the Dog Logic card). The chirp wasn't heard (no audio in the headless run).
- **Sock Heist ends without a menu, 2026-09-28 (owner request, Claude Code):**
  - The "Sock Heist Complete" card no longer asks PLAY AGAIN / KEEP EXPLORING. It shows over the game for 4 s
    (`HEIST.completeCardTime`), then fades; play never stops and the mouse stays captured. Afterwards the heist
    behaves as KEEP EXPLORING did (the next steal is a new heist).
  - Removed: the `complete` game/menu state, the completion screen and its buttons, controller A's "play again".
  - Checked headless in Chromium: the card shows with the time, the state stays `playing`, Moke moves, and the card
    hides by itself. Tests and build pass.
- **Shorter Sock Heist chase, 2026-09-28 (owner request, Claude Code):** the human gives up chasing and fetches the
  treat 10 s sooner: `HUMAN.chase.giveUpAt` 48 → 38 (chasing adds 1 frustration per second, fumbles and escapes more),
  so a plain chase now lasts up to about 38 s instead of 48 s.
- **Room round the dining table, 2026-09-28 (owner report, Claude Code):**
  - A seated human's invisible body stayed on the floor where they had stood to sit down: for the gym-side dining
    chairs, in the passage between the chairs and the gym wall. With the potted plant in the corner by the kitchen
    opening, that walled Moke off from the gym. Now the body moves onto the seat while they sit (from halfway down to
    halfway up), for every seat.
  - The plant moved from that corner into the gym's north-west corner (`GYM.plant`), leaves clear of both walls.
  - Tests (Home.test): the human sits on each gym-side dining chair; Moke passes through the corner, behind them and
    into the gym; they get up with Moke standing where they return to, and both walk off. Without the fix these fail.
- **Laundry table, random start, doorbell gaps, 2026-09-28 (owner request, Claude Code):**
  - The laundry basket stands on a small walnut table (`laundryTable`, 0.74 m) so the human folds standing up: the
    fold cycle's reach into the basket is now at hip height, a slight lean (`FOLD_KEYS`), not a stoop to the floor.
    Moke can walk under the table but not jump onto it.
  - New basket: an oval, tapered woven basket (ribs, bands, rolled rim, handle slots), heaped with rumpled washing,
    a towel over the front, and a neat stack of folded clothes beside it on the table.
  - The human starts each game on a random everyday activity at a random place (TV, a book, the phone, a coffee at
    the dining table or the counter, the couch, or the laundry; never cooking or a meal):
    `HumanActivityController.startAnywhere` (the game turns it on; tests keep the laundry start) and `startSpot`,
    where the runtime puts their body.
  - Doorbell: after any visit Moke answered, the next is 10–15 minutes away even if the handoff was cut short (it
    used to be 50–110 s then). Unanswered visits come back after 2–4 minutes (was 50–110 s).
  - Found and fixed while testing: standing up from a seat could shove the human sideways for one physics step
    (their body moved back from the chair before the world saw it), wedging them between the dining chairs; and
    they now wait to stand up while Moke is right where they'd stand.
  - Tests: random start (varied, never cooking, gets straight on with it), the answered-but-cut-short doorbell wait,
    the unanswered wait, getting up with Moke in the way. Checked in the browser (the table, basket and the folding
    pose; four reloads, four different starts).
- **Sitting on the couches, 2026-09-28 (owner report, Claude Code):**
  - The human's shins went through the front of the couch (hips set 0.39–0.58 m back from its front edge; seated,
    the knees are 0.44 m ahead of the hips). Every couch seat now puts the hips 0.33 m in from the front edge: the
    living-room couch, the sectional and the window couch.
  - "No room in front of them": the body left standing in front of the couch while they sat (fixed on this branch
    by moving the body onto the seat, see "Room round the dining table") blocked the way to the coffee table.
  - Tests (Home.test): the shins are clear of all furniture on every couch seat; Moke walks between each seated
    human and the coffee table and back (these fail without the body-onto-seat change).
- **Squeaky fish toy, 2026-09-28 (owner request, from a photo of Moke's real toy, Claude Code):**
  - A new prop, `fish` ("Squeaky Fish"): a rubber taiyaki-shaped toy (`squeakyFish` in `props/propVisuals.ts`),
    starting on the family-room floor by the sectional's chaise (`Home.landmarks.fishToy`; it only exists in the
    whole house, so the living-room-only prop tests don't get it).
  - Picked up, it's held upright across his jaws (`carry.roll`). The whole time he holds it he chews it
    (`MokeAnimationController.chew`: `chew`/`chewPhase` state, jaws working and a little head shake; lazier on the
    move), and every bite squeaks (new synthesized `squeak`) and squashes the toy, which springs back
    (`CHEW` in `config/props.ts`). Dropping it stops the chewing.
  - Not part of Make Human Play (the human throws the ball and rope toy only).
  - Tests: the chew rate (standing, moving, stopping) and the fish's start spot, pick-up and drop in the whole house.
    Checked in the browser (on the floor; in his mouth). The squeak wasn't heard (no audio in the headless run).
- **Release re-check, 2026-09-28 (Claude Code, against `67015d7`, the live build):**
  - Stuck spots: the whole-house sweep (979 floor points: every one routes back to the start; 19 raised surfaces)
    and 600 random hop runs round the new furniture (pet stairs, kettlebells, bird cage, the gym plant, the laundry
    table): no traps. The sweep's flags (a slit behind the kettlebells, a sliver behind the pet stairs, the stairs'
    lower step) were checked: he hops out of the slit, and the step "trap" was an impossible start position.
  - Security: `npm audit` 0 vulnerabilities; no `innerHTML`/`eval`/dynamic code; no network calls; `localStorage`
    only for local flags; the dev hook `window.imdog` is absent from the production build.
  - Privacy: verify-dist OK; no emails, phone numbers or addresses in tracked files or `dist/`; only
    `reference/*/README.md` tracked; every shipped PNG (icons, the approved About photo) has no metadata chunks.
  - Performance (headless, software GPU: frame times meaningless): ~181 draw calls / 285k triangles, steady across
    rooms; JS heap 44 → 41 MB over 25 s of play (no leak); no console errors. Main bundle 1.09 MB (308 kB gzipped),
    Rapier 2.85 MB (1.09 MB gzipped, lazy).
  - Tests: 64 files, 458 tests pass; typecheck and build pass.
- **Security:**
  - No `innerHTML`/`eval`/dynamic code.
  - No network calls (the service worker only touches same-origin GETs).
  - `localStorage` reads fall back to defaults when corrupt.
  - The deploy workflow uses GitHub's minimal Pages permissions.
  - `npm audit`: 0 vulnerabilities.
  - Optional hardening: pin Actions to commit SHAs, and a CSP `<meta>` tag.
- **Privacy:**
  - No names, addresses, phone numbers, photos or secrets in any tracked file or in history. The only images ever
    committed are the four app icons, drawn in code.
  - **But** the owner's personal email is the author on their commits in this public repo (owner action needed:
    GitHub "keep my email private" + a noreply commit email; history rewrite optional).
- **Performance** (headless, SwiftShader):
  - About 151 draw calls and 280k triangles per frame.
  - JS heap flat (42 → 40 MB after GC over 25 s of play): no leak.
  - No console errors.
  - Hot paths reuse scratch objects.
  - Real-device frame times weren't measured.

## Current Gameplay State
**Jump (2026-09-25):** Space / controller B / touch JUMP hops him up onto the couch seat or the coffee
table and no higher. F / controller Y / touch Bark barks or growls at random. On touch, the screen shows only the
stick, the paw and pause: tap the paw to interact, hold it for the other buttons. Everything else is as in Phase 3.

**Phase 3 (2026-09-25):** the living room now has a person folding laundry by the basket, and the
charcoal sock on the rug is theirs. Steal it and Sock Heist runs (see Completed). Everything from Phases 1 and 2
still works, including with the human in the room. On phones and tablets the game is played by touch; desktop
controls are unchanged, and the Controls screen and prompts follow whichever device was used last.

**Phase 2 personality (2026-09-24):**
- Standing still, Moke glances at the toys and his bed in front of him, sometimes with a curious head tilt.
- After about 8 s he sits, sometimes with a play bow first, and hops straight up when you move.
- Sniff mode turns his head toward the strongest scent.
- He lies down in his bed rump first, then front.
- Carried toys sit in his mouth.

Controls and gameplay are otherwise exactly as in Phase 1.

**Gamepad controls (2026-09-24):** standard browser gamepads are detected automatically. Left stick/D-pad moves,
right stick looks, A/bottom interacts and confirms, B/right barks, X/left does a trick, Y/top growls, right stick press
sniffs, LB/LT walks, RB/RT runs,
Menu/Start pauses/resumes, and View/Back toggles debug. The Controls screen and `docs/CONTROLS.md` show the mapping.
Automated mapping/deadzone/disconnect coverage passes; final feel and physical-button confirmation require the owner's
connected controller because the embedded automation session cannot actuate USB hardware.

**Moke's tail + deeper growl (2026-09-24):** the new tail was checked in the browser from the side, from behind at
full wag, and by tests (its root stays under his body fur idle, mid-wag, running and ducking; he still clears the
coffee table). The growl synth is now deeper and throatier: a ~80 Hz buzzing voice with a ~26 Hz "rrr" rattle, a
little grit, dark chest/mouth resonances and rough breath. Rendered offline and measured: strongest pitch 127 → 81
Hz, spectral centroid 473 → 352 Hz, energy below 300 Hz 78% → 96%; it peaks lower than a bark and its loudness while
sounding is ~1.4× the bark's (lows read quieter). It played through `AudioManager` in the game without errors.
**Not heard by Claude**: the owner should listen.

**Cute growl + collar fit (2026-09-24):** G / controller Y triggers a short mock-tough growl: lower planted stance,
forward chest, pinned ears, squint, head tremble, four tiny visible teeth, an original soft growl synth and a comic
“grrr” bubble. It has no gameplay/combat effect. The collar loop was moved 14 mm farther back and seated 4 mm
deeper into the neck fluff, with a slightly shorter front arc; the rest of Moke's appearance was not changed.

**Milestone 10, ears + collar (2026-09-24, third pass):** the shorter ears and the collar/tag were checked from the
front, side, behind and lying in the bed ("Moke" is readable on the tag in a front close-up; lying down, the collar
stays under his chin and the tag rests between his paws).

**Milestone 10, real-Moke restyle + title screen (2026-09-24, second pass):** checked in the in-app browser (dev
server) with close-ups from the front, front ¾, side and behind, plus lying in the bed (lash-line eyes) and barking
(open mouth, tongue). The title screen was checked at 1360×745 (the owner's size), 800×450 and 375×812: no
scrollbar, the page doesn't scroll, and the "O" sits in line with D and G. Render timing at 800×450 was too noisy to
isolate Moke's share (under 1 ms per frame either way). **Not judged:** the owner's eye on the new look, in motion
at full frame rate, the dim hallway.

**Milestone 10, first anime pass (2026-09-24):** close-ups, poses and play from the follow camera; about 0.34 ms
per frame for Moke at 1280×720; production preview loaded and played with no console messages.

**Milestones 5–9 (overnight):** verified with unit and Rapier tests plus headless Chromium (SwiftShader, about
10 FPS, so no feel or performance judgement). Screens checked: sock/rope toy in mouth, "E — …" prompts, sniff
wisps + ranked debug list, the bark bubble animation, lying in the bed from front and back, quiet HUD. The
production preview loads and plays (Q, F, W) with no console errors apart from SwiftShader's
`KHR_parallel_shader_compile` capability warning. Not heard: any audio. Not done: keyboard-steered pickup in a
browser (it was driven through the dev `imdog` hook), hands-on feel, real-GPU performance.

From Milestone 4, verified in the browser (dev server and a production-build load):
- The menu shows the furnished room behind the logo.
- **In play:** the view behind Moke shows the couch, pillows, coffee table, lamp glow, art, plant, side table and rug.
- **Window:** the garden shows through the window, framed by curtains, and Moke's bed sits beside it.
- **Hallway:** Moke walks through the doorway to the hallway runner. The camera looks down the hallway at full
  distance without clipping, and the closed door is visible at the end.
- **Navigation** (Rapier tests):
  - From spawn he reaches his bed through its open side, gets under the table (ducking) and walks to the hallway end.
  - The couch and TV console block him.
- **Performance:** about 2.2 ms per frame (render, synchronous) at 1280×720 and 3.6 ms at 2560×1440; about 102 draw calls including shadows.
- **Console:** no messages on a fresh production load.
- **Not yet judged hands-on with a physical mouse and keyboard.**

## Known Issues
- **Phone sound (2026-12-14):** the name is now heard on the owner's phone; the fix for the music going mute after it
  is unverified on a phone. `?debug` shows the audio state (`audio`) and the announcer's last line (`speech`).
New in the 2026-10-05 audit:
- **Touch accessibility is incomplete:** `#touch-controls` stays `aria-hidden="true"` during play, and its actions use pointer handlers without an equivalent assistive-technology click path. Pointer/touch play works; screen-reader activation of these controls was not verified. Address as a focused accessibility task rather than exposing buttons that still cannot be activated.
- **Feedback privacy notice is not linked from the form.** The notice exists at `/feedback-privacy`, but an earlier owner change removed its form link and acknowledgement. Ask the owner before reversing that decision; it matters because comments become public Issues and optional contact/network details are processed privately.
- **Controller compatibility with non-standard mappings remains unverified.** The connected controller advertised an empty browser `mapping`; automated browser tests could detect it but could not physically press its buttons. Test the owner's device before claiming support for this layout.

New with Phase 4:
- **The owner still needs to judge the human and home's likeness.** Codex reviewed the reconstructed human live from
  rear, side and front views, but this is still a code-built stylized character rather than a bespoke authored model.
- **The human remains deliberately simple:** lofted garments with skinning only (no cloth simulation), so deep bends
  crease the shirt simply; a few prop poses can show small hand-to-prop gaps at extreme angles. The former sphere-like
  rear silhouette and smooth cap-like hair were reconstructed on 2026-09-26.
- **Close-up details:** the fringe's edge is a little ragged in a close-up (fine at gameplay distance); with the top
  button open, a small uneven patch of neck shows below the collar from some angles.
- **Moke can block the hallway:** standing in the narrow hall, he leaves no way round for the human, who gives up and
  chooses something else after 4 s rather than stepping over him.
- **No shadows in the wing:** the sun can't reach it (by design, and its furniture no longer casts), so the human and
  Moke have no ground shadow there; point lights don't cast. A blob shadow would help.
- **The family room's sun is drawn on** (an additive patch on the couch and floor), not real light.
- **Timings are first guesses:** routine durations, reaction cooldowns, Treat Hunt hints, how many asks before they
  play (`config/activities.ts`, `config/dogActivities.ts`).
- **The human stops a hunt errand for the heist**, and Treat Hunt's "Sit… stay…" is said even if Moke is far away.
- **Only one Treat Hunt treat and one pair of hands:** the heist's treat and the hunt's are separate; both can't be in
  the hand at once (the heist cancels the hunt's errand).
- **Performance on phones is unmeasured** (emulation only; more triangles and draw calls than Phase 3).

New with the music:
- ~~Nobody has heard it yet~~: the owner says the Hawaiian song "sounds great". **"Irasshaimase!" hasn't been heard
  yet**: its tune, groove and mix are by design and measurement only. Mix: its `band` in `music.ts`; loudness:
  its `gain`.
- It isn't the stores' own chimes (not ours to copy; see Completed); it's an original in their style.
- Each song is one loop (64 s and 50 s), repeated.
- On iPhones (the `playback` session) it pauses the player's own music app while the game plays.

New with the jump:
- **Jump feel hasn't been judged by a person:** height, the snappy gravity (18 m/s²) and the pose (`JUMP`,
  `MOKE_ANIMATION.landDuration`/`airPitchSpeed`). The camera follows his height with its existing smoothing and
  wasn't changed; nobody has judged whether it bobs too much.
- On the couch or table, jump is only a small hop (the cap is measured from the floor). To get down, walk off the
  edge.
- He can also jump onto lower things: his bed's bolster (the laundry basket was one until it went up on its table,
  2026-09-28). Allowed, since they're
  below the couch, but nobody has looked closely at how they look.
- G is no longer bound (the owner merged bark and growl onto one button).
- **On touch, jumping is slower now:** hold the paw, slide to Jump, let go (or keep the buttons out and tap Jump
  again within 2.5 s). The hold time (0.3 s) and idle time (2.5 s) are first guesses for the owner's thumbs.
- ~~In portrait, the start toast could sit under the "Landscape is best" chip~~: the chip is gone.
- **Phone sound fixes are unverified on a real phone:** the silent switch and `interrupted` fixes need the owner's
  phone to confirm, and the growl's new rasp and the drop's tock were measured, not heard.
- Carried props still have no collision, so a toy in his mouth can poke into the couch back cushions while he's up
  there (as it already could with walls).

New in Phase 3:
- **Physical-device coverage is limited.** The owner reported that mobile looks and plays great on their phone,
  but the device/browser and coverage were not recorded. PWA installation, post-fix phone audio, performance, heat
  and battery remain verified only through emulation or static checks (`docs/MOBILE.md` → "Not tested").
- **Sock Heist's chase has been judged fun by the owner, but its individual tunings have not had a detailed feel
  review.** Chase length, how often he lunges, the lines, the standoff and the treat timing are first tunings from
  scripted play (`config/human.ts`, `config/heist.ts`). Played
  straight, a heist takes about a minute, shorter than the brief's 3–5 minutes; it runs longer only when Moke
  hides or keeps away. It wasn't padded.
- The human is code-built: it adds rendering cost compared with Phase 2, though its parts are already merged per
  material. Measure on physical phones before doing a broader optimization pass.
- Desktop frame time rose a little (see Verification Status: roughly 1.3–1.6 → 2.0–2.3 ms per stepped frame at
  1280×720, noisy). The heist's own logic is ~0.014 ms per fixed step; the rest is drawing, mostly the human.
- The human's pathing is grid A* with simple steering: he can look a bit robotic round corners, and in the
  dead-end hallway he gives up by frustration rather than cornering Moke (intended: no catches).
- No dedicated growl button (the Bark button randomly barks or growls) and no pinch-zoom on touch; iPhone Safari
  has no fullscreen for pages (use Add to Home Screen).
- The service worker only runs on the https build; over a LAN dev server it doesn't (by design).
- SOCK = TREAT is remembered in `localStorage`; a private window forgets it (the card says "New!" again).
- The main bundle grew from 804 kB to ~861 kB (236 kB gzipped).

New in Phase 2:
- **There's no final `moke.glb`, so Phase 2's goal isn't met yet.** The Moke on screen is the procedural stand-in.
- The glTF path is tested only with a synthetic model (a box with named bones, sockets and dummy clips). A real
  model may still turn up problems: skinned bounds for the height check, blend quality, socket placement, how
  PBR fur looks under the room lighting.
- Without a `duck` clip, the procedural head dip may not be enough for a real model to clear the coffee table.
  The spec asks for `duck`.
- The stand-in is heavy: 37 meshes and ~110k triangles of fur geometry. The final model's budget is 15–40k.
- The main bundle grew from 773 kB (the `phase-1-complete` build) to 804 kB (217 kB gzipped), +31 kB, with the
  animation mixer and glTF path.
- Scratching isn't triggered by anything yet. `scratch` and `look_around` are reserved clip names; looking around
  already happens through the procedural idle head looks.
- Glance pacing, interest values, sitting after 8 s, the stretch chance and the head-tilt chance are first guesses
  that need the owner's feel check (`config/attention.ts`, `config/animation.ts`).
- The browser checks stepped frames by hand (`imdog.frame`, since the pane pauses rendering while hidden), so
  nothing has been judged at full frame rate.

Carried over:
- Pointer lock is untested with a physical mouse (the embedded test browser uses drag-to-look).
- The embedded browser reported roughly 25–29 FPS at 1920×953, but automation/background throttling and 100 ms stalls make that unsuitable as a real-GPU benchmark; recheck manually.
- Moke's nose and tail can poke a few centimetres into walls; the walk key C is unconfirmed; Moke's real size is still an estimate.
- The camera turns by itself in a few situations (intentional, tunable) and needs the owner's feel check.
- Chrome logs one non-fatal WebGL shader precision warning (`X4122`) while compiling the current Moke material; rendering continues normally.

New in Milestone 4:
- The potted plant looks a little sparse and spiky. It could be lusher in the polish milestone.
- The window's sun patch is fairly subtle under the brighter room lighting.
- There's no ambient occlusion (a post-processing choice), so contact areas under furniture are softer than in a film look.

New in Milestone 10 (Moke's look):
- Tuned by eye in the embedded browser only. Curl size, crease strength, eye size and ear width are first passes
  for the owner to react to (`config/mokeLook.ts` and the `ToonMokeVisual` layout constants).
- The curls are geometry, so they're coarser than his real tight ringlets; finer curl texture would need a shader
  pattern or more triangles.
- From the usual follow camera (behind and above) his plume tail covers much of the back of his head. That's true
  to the real Moke, but it could be lowered.
- The eyes are unlit decals: they don't darken in the dim hallway.
- ~~There's no sit pose.~~ Fixed in Phase 2: he sits after standing still for ~8 s.
- The logo "O" face (inline SVG) is still the earlier cartoon face with pink cheeks; it could be redrawn to match.
- The tag's name is small: readable in close-ups, not from the usual follow camera behind him.
- The collar's loop is measured in the standing pose. It moves with his head, so when he sniffs or lies down it can
  dip into his chest fur for a moment.

New in Milestones 5–9:
- Carried props have no collision, so they can visually poke into walls.
- Ball kick strength and roll distance, sniff duration and wisp look, and the lie-down timing are first guesses; they need a feel check.
- The bark sound is a synthesized placeholder, unheard by Claude. The owner decides the final bark.
- Getting up while carrying: the drop prompt (priority 10) outranks "Lie Down", so E near the bed drops the item first.
- In headless tests the bark bubble fades within 0.85 s; its placement over his head is projected from his
  position and hasn't been judged on a real display.

## Verification Status
### Nori, the third dog (2026-10-16, Claude Code; pushed to `main`)
Headless Chromium with SwiftShader; no physical device; the photos were only viewed.
- **Typecheck, 88 test files / 639 tests, production build, `verify-dist`: pass.** Tests extended to three dogs: the
  roster (unique names and keys), Nori's look and key, `dogText` for Nori ("No-ri~") and every human/course/controls
  line naming the dog being played for both Dougie and Nori; three separate Dog Logic memories; the highlight
  wrapping through three; the stage's tap picking left/middle/right and nobody at the edges; and, run for **both
  Dougie and Nori**: sockets, Moke's size, every animation state and trick finite, a toy riding in the mouth, a
  preview copy, and **the real living room with Rapier** (walk to the sock, pick it up, jump onto the couch carrying
  it, a trick and a bark, drop it on the seat). Nori's coat: warm apricot everywhere, never dark, ears deeper.
  (`DougieVisual.test.ts` → `DogVisuals.test.ts`, `DougiePlays.test.ts` → `PlayableDogs.test.ts`.)
- **Renders:** Moke, Dougie and Nori side by side (front, three-quarter, side) and Nori's face close up, compared by
  eye with the photos.
- **Browser (dev):** the select screen at 1770×1280, 390×844 and 844×390 with Moke and with Nori highlighted: all
  three dogs, the title, arrows and card clear of each other. 1280×720 with the speech stubbed: → → → (Dougie!,
  Nori!, wraps to Moke!), clicks on the middle and right dogs (Dougie!, Nori!), BEGIN as Nori: "Nori is tired!",
  "Nori is waiting patiently.", the FSD tooltip, Nori's tag, `imdog.dog` = `nori`, the theme handing over to "Aloha,
  Moke"; the select screen deactivated at once and faded out (an early screenshot under heavy load caught the fade).
  Console clean.
- **FSD as Nori, 5 simulated minutes:** food, water, toys, the fish, naps, the doorbell, pillows, Malibu, TV, the
  obstacle course and the patty, the ballgame, pets, the table, fetch; no errors; 55 on-screen lines, **none saying
  "Moke"**; four discoveries saved to `imdog.dogLogic.nori` only (Moke's and Dougie's keys untouched). Four routines
  ended "failed" (fetch, a nap, pets, a toy: a step timed out or found no route); gameplay doesn't depend on the
  look, and the same run as Moke had none (0 failed). A clean rerun as Nori, alone on the machine, was cut short by a
  page reload at 111 s (a full Sock Heist, no failures by then); a second clean 5-minute rerun as Nori: **1 failed**
  (an "explore" walk that timed out after 22 s), everything else done (Sock Heist, fetch, the course, the ballgame,
  TV, treat hunts, pets, Malibu, the doorbell), no errors, 54 lines and none saying "Moke": ordinary FSD misses.
- **Pronouns:** tests for Nori's lines ("Good girl, Nori.", "How is she so fast?", "driving herself", "her pink bed
  by the fire"; whole words only) and every config line naming the dog with no he/him/his/boy left for Nori; Dougie
  stays "Good boy". In the browser as Nori: "Full Self Dog: Nori plays by herself (G)…".

### Choose Your Dog follow-up: title lower, fight theme, names called (2026-10-16, Claude Code; pushed to `main`)
Headless Chromium with SwiftShader, no speech voices installed: **nobody has heard the theme or the names yet**.
- **Typecheck, 88 test files / 629 tests (9 new), production build, `verify-dist`: pass.** New tests: "Paws Up!" (16
  full bars, strong-beat notes fit the chords, eighth-note root/octave bass, stabs on 1, the "and" of 2 and 4, kicks
  on every beat, snare on 2 and 4); the Music setting still lists only the two songs; `AudioManager` plays the theme
  on Choose Your Dog before play, hands over to the chosen song at BEGIN, is quiet after BACK and with music off,
  keeps playing while ducked; the announcer's name lines, its speaking events (a cut-off line's late "ended" is
  ignored, the 3 s safety, stop()).
- **Loudness** (offline render, same method for all three): "Paws Up!" at ×1.9 is −33.7 dB (phone filter −35.0)
  against "Aloha, Moke" −34.1 (−34.7); peaks around −20 dB, no clipping.
- **Browser (dev), speech stubbed to record:** 1770×1280 (the owner's screenshot size): the title moved from 12–83 px
  to 108–179 px; PLAY → "Choose your dog!" and the theme playing; → "Dougie!"; a click on Moke "Moke!"; again on Moke
  "Moke!"; the Dougie chip "Dougie!"; Esc → the title with no music; PLAY again, BEGIN → "Begin!" and "Aloha, Moke".
  Emulated phone 390×844 with touch and the real (voiceless) speech API: swipe left "Dougie!", tap Moke "Moke!",
  swipe right "Dougie!", BEGIN as Dougie, music handed over. Screenshots at 1770×1280, 1366×768, 390×844 and 844×390:
  title, dogs and card clear of each other. Console clean.

### Dougie and Choose Your Dog (2026-10-16, Claude Code; pushed to `main`)
Headless Chromium with SwiftShader in a cloud container; **no physical device, no real GPU, and no speech voices
installed** (so the announcer's actual sound wasn't heard: the requests to speak were checked, the audio wasn't).
- **Typecheck, 88 test files / 620 tests (33 new), production build, `verify-dist`: pass.** New tests: the roster and
  `dogText` (every human, course and controls line has no "Moke" left when Dougie plays); `DogSelection` (wrap, picks,
  swipes); the saved choice; `MenuInput` on the select screen (arrows/A/D, D-pad, LB/RB, A/Start, Esc/B); Dog Logic per
  dog (an existing Moke save loads unchanged under `imdog.dogLogic`, Dougie starts empty, neither touches the other,
  corrupt/blocked storage); Dougie's visual (sockets, coat colours, Moke's has none, same size, every animation state
  finite, a held toy rides in his mouth); `Moke.setVisual`; the 3D stage (layout, hops but none with reduced motion,
  picking, disposal); the announcer (low/slow delivery, voice choice, no speech); and **Dougie in the real living room
  with Rapier**: walk to the sock, pick it up into his mouth, jump onto the couch carrying it, a trick and a bark, drop
  it on the seat.
- **Moke unchanged:** an isolated render of the toon Moke, three frames and the geometry hash, identical before the
  change and after it (`1a5806a2 a5e5907d d53bfcd7`, geometry `1fff50a7`).
- **Browser (dev):** desktop 1280×720 (arrow key, Enter, the fixed texts become "Dougie", the choice saved); emulated
  phone 390×844 and 844×390 with touch (swipe left/right, tap a dog, BEGIN; "BEGIN!" caption shown; "Choose your
  dog!" and "Begin!" requested from the speech API at pitch 0.3, rate 0.78); a simulated standard controller (A
  opens, RB/LB and D-pad switch, B back, Start begins); reduced motion (no title animation, no hops); Esc back to the
  title, Tab order, walk, jump, bark, pause ("Dougie is waiting patiently.") and resume as Dougie. Leaving the
  screen returns GPU geometry/texture counts to the title's (122/16). Console clean throughout.
- **Same activities:** 8 minutes of FSD as Dougie (chosen through the screen): Sock Heist twice end to end (steal,
  chase, the treat trade, eating, the discovery), fetch, the obstacle course and the patty, the ballgame, Watch TV,
  the doorbell, pillows, naps, food, water, toys, a treat hunt; **0 failed routines** (a few were cut short by
  something urgent, as with Moke). 89 distinct on-screen lines, **none saying "Moke"** ("Get it, Dougie!", "DOUGIE.",
  "Dougie has learned something very important."). His seven discoveries went to `imdog.dogLogic.dougie` only.
- **Production preview:** PLAY → next → BEGIN as Dougie; console only the usual `moke.glb` note and SwiftShader's
  warning.
- **Privacy:** the photo was only viewed; no image file was added to the repo or `dist/`.

### Engineering audit (2026-10-05, Claude Code)
Independent review of the whole codebase at `ada4b9b` (branch `claude/milestones-5-9-qagq4b` = `main`). Node 22.22.2,
npm 10.9.7; three 0.186.0, Rapier compat 0.20.0, Vite 8.3.0, Vitest 5.0.1, TypeScript 7.0.2. Run in a cloud container:
headless Chromium with SwiftShader (software WebGL), so **GPU frame rates were not measured and no physical phone
was used.**
- **Baseline before any change:** typecheck pass; 79 files / 571 tests pass; build pass; `npm audit` 0
  vulnerabilities; no linter configured. Production preview console: no errors and no failed requests (only
  SwiftShader's `KHR_parallel_shader_compile` warning, and the documented missing-`moke.glb` notice in dev).
  `verify-dist` passed, but **this clone has no private reference files, so its photo comparison was empty here**
  (its path check still ran); it is only meaningful on the owner's machine.
- **Game logic CPU** (8-minute FSD run, 28,800 frames at 1/60 s, rendering off): about 0.5 ms a frame on average.
  FSD, physics, human, camera and Moke each average 0.03–0.11 ms. FSD started and finished every routine it tried
  (Sock Heist, fetch, the ballgame, naps, toys, tables, Malibu, pillows), with 0 failures.
- **No leaks over 8 minutes:** geometries 229, textures 24, shader programs 25, DOM nodes and scene objects all flat;
  JS heap after GC 82.6 → 85.4 MB.
- **TV canvases:** about 1.4 ms on the frames where they redraw (95th percentile 4.4 ms), measured with real
  rendering. The 0.1–10 s "spikes" seen with rendering switched off were Chrome flushing a backlog of canvas drawing
  that the texture upload normally flushes every frame. They don't happen in play.
- **Rendering load:** 148–258 draw calls (shadow pass included) and 199–345k triangles, depending on the room; family
  and dining rooms are the heaviest. Of about 335k triangles in the scene, **the procedural Moke stand-in is 109k**
  (fur clumps on finely divided spheres, plus their outline copies), against a 40k hard cap for the final
  `moke.glb` (`docs/MOKE_3D_SPEC.md`). One shadow-casting light (2048 map on HIGH), 107 shadow casters.
- **Real input, desktop and emulated phone (844×390, touch):** walk, jump, bark, FSD on (G / tap) and taking over
  by moving, pause (the world freezes) and resume, the paw menu opening with Engage FSD not covered, the stick.
  Console clean.
- **Context loss** (`WEBGL_lose_context`): the game recovered but came back darker (average colour 196 → 159); after
  the fix it matches exactly.
- **Security/privacy:** no `innerHTML`/`eval` anywhere; the feedback Worker checks Origin, size, fields and rate,
  keeps personal data out of the public Issue and neutralizes @mentions; no secrets in the repo or Wrangler
  configs; the private-photo guards are unchanged.
- **After the fixes:** typecheck, 571 tests, build pass; the service worker installs with `?sw=on`, precaches 21
  files (not the two photos), controls the page on reload, the About photo loads, the game plays, console clean.

**Recommendations (not done; each needs the owner's say):**
1. **Phones: a lighter Moke stand-in on LOW/MEDIUM quality** (fewer fur subdivisions). It's the biggest single
   rendering cost, but it changes his silhouette slightly, so it's a look decision. The real fix is the final
   `moke.glb` at its 15–30k budget.
2. **Security headers for www.im-dog.com** (a `public/_headers` file for Workers static assets:
   `X-Content-Type-Options: nosniff`, `Referrer-Policy`, maybe `frame-ancestors`). It's a live-site change, so it
   needs testing on the deploy.
3. **Measure on a real phone** (the debug panel, `?debug`): frame time in the family room, during the ballgame
   close-up and in the backyard. Nothing here replaces that.
4. **`src/core/Game.ts` (1,479 lines, ~80 fields) is the one place that will get harder as the game grows.**
   Every activity is wired into it by hand, and the objective chain, `stayPut` list and per-frame update order live
   there. Before the next big batch of activities, consider moving the per-frame activity updates into a small list
   the activities register with. That's a refactor, not a bug fix, so it was left alone.

Owner request, 2026-09-26 (uncommitted): one floor, Moke's bowls, and a pink bed by the fire.
- The starting living room and the hallway now use the grey plank floor of the rest of the house.
- His bowls (family room, by the hearth) hold kibble and water (`world/DogBowls.ts`). At a full bowl: **Eat** (a
  3.4 s meal, crunching) or **Drink** (2.8 s, lapping, the tongue flicking); he stays put and the bowl drains. Once
  one is empty the human refills it (`human/activities/BowlRefill.ts`): the counter for kibble or the island sink for
  water, a scoop or a jug, kneel and pour, then back to their day. New synthesized sounds: lapping and pouring.
- The pink blanket became a pink dog bed on the floor in front of the fireplace (a "Nap Here" spot, warm, bed-like for
  BED = NAP). The family-room coffee table moved 0.15 m east: with the bed there, the human's only other way past
  the table was a one-cell squeeze, and the routine tests caught the room splitting in two.
- Verification: typecheck pass; **53 files / 387 tests pass** (new: the bowls drain and refill; the refill errand in
  the whole house, both bowls, and after an interruption; Moke can reach both bowls and the human their kneeling spot;
  eating and drinking hold him still); `npm run build` and `verify-dist` pass. Development browser (stepped via
  `imdog`): the grey floor from the opening camera; "Eat" and "Drink" prompts at the bowls, Moke eating and drinking,
  both bowls emptying; the human fetching kibble and water, carrying the scoop and jug, kneeling and refilling (food
  and water full again, then back to folding); "Nap Here" on the pink bed and Moke asleep in it; no console errors.
  Not checked on a phone or by hand with real input (the prompts were triggered through the interaction system).

Human NPC reconstruction on 2026-09-26 (uncommitted; no physical device used):
- Baseline at `6dd0e0b`: typecheck pass; **50 files / 369 tests pass**; production build and private-reference leak
  check pass; no lint script is configured.
- Root causes confirmed in the browser: separate hip spheres created the malformed jeans/rear silhouette; the single
  smooth hair shell read as a cap; the opening laundry activity intentionally kept the human at the basket but its
  waist-level empty-hand animation was unreadable from Moke's low rear camera. An additional invalid-anchor path
  could report arrival short of an interaction point and then wait for the general timeout.
- Reconstruction: continuous jeans seat/pelvis, untucked sage long-sleeve button-down, close hair base with layered
  swept locks, a visible two-handed laundry cloth and larger folding action, and fast recovery from invalid snapped
  interaction points. Debug output now exposes routine animation, target, phase time and gaze.
- A deterministic **20-minute accelerated simulation** runs the whole house's navigation and physics at 60 fixed steps
  per second (72,000 steps). It requires all seven major household activities, at least four rooms, more than 120
  seated seconds, no give-ups, and no stuck interval over five seconds.
- Development browser at 1440×900 HIGH: folding was visibly readable; the human transitioned from laundry through a
  pause, walked to the couch, sat and used the phone. Rear and front/three-quarter views showed the corrected clothes,
  jeans and hair. Browser-reported performance remained about **165 FPS / 6.1 ms**, 146–150 calls and 263k triangles.
  Phone viewport checks at 390×844 and 844×390 had no overflow or clipped menu controls; landscape gameplay rendered
  correctly. These checks did not emulate a coarse pointer, so touch behavior is covered by automated tests rather
  than a new physical-device run. The console's only warning was the documented missing final `moke.glb` fallback.
- Final verification: `npm run typecheck` pass; **50 files / 370 tests pass**; `npm run build` pass (main bundle
  1,005.15 kB / 282.82 kB gzip; Rapier 2,853.74 / 1,094.44); `verify-dist` checked 20 build files against all
  **18 private reference files** and found no leak; `git diff --check` pass. No lint script is configured.

Human NPC reconstruction, continued by Claude Code on 2026-09-26 (still uncommitted; no physical device used):
- Review of the Codex pass above found, from behind at dog height: the "continuous" jeans were still a separate
  pelvis volume plus two round tubes (a rounded seat bulge between the legs; jeans poking through the shirt at the
  hem's sides); the hair "locks" were flattened spheres sitting on the crown (a beret); the shirt's shoulders rose
  into points; the placket, collar and yoke were flat boxes crossing the curved torso. Rebuilt: lofted garments
  (`loftRings`): the shirt as one roomy shell with curved tails, a placket and buttons that follow its surface, a
  closed collar band and points; the jeans as two lofted legs whose flat inner sides meet down the middle (one
  waist and seat, a soft seam, parting below the crotch, faded thighs and knees); hair as one sculpted shell with locks
  radiating from the crown, a sheen along each, and lock tips making the hairline. Eyes now turn with the face.
- **The "standing at the box" root causes:** (1) the opening activity is folding at the laundry basket, which read as
  a plain low box, with the human 0.76 m from it at its corner and a waist-level fold hidden by his body; now the basket
  is woven, full and turned to him, he stands 0.56 m from it, and folding is a cycle (bend into the basket, shake the
  piece out at chest height, fold twice, back down). (2) A NavGrid inconsistency: path smoothing could slip
  diagonally between two blocked cells (between the family-room chaise and coffee table) that A* never crosses; once
  there, planning failed and the controller called it "arrived", so the routine stood him there until the walk
  timeout (Codex's one-second give-up masked this). Fixed at the source: strict line of sight, stepping out of an
  isolated cell, and "no path" counts as stuck, not arrival. (3) Codex's one-second rule also fired while he was still
  getting up from a seat (the controller reported "arrived" while standing up); arrival now requires actually being
  there.
- **Other fixes:** seats stepped into straight (couch seats aligned; dining chairs and the island stool entered from
  beside them, never through their backs; the chaise no longer a human seat); sitting takes longer the further the step
  across. Attention is weighted (eyes → head/neck → upper body): a glance 0.3, a bark reply 0.5, hello 0.65, praise
  0.85, attention and pats 1; looks at Moke happen when he turns up (then rarely), not every 7 s; standing, anything
  more than a glance with Moke behind turns the body round. Petting walks over first and kneels close, with the hand on
  his side (the palm reaches his back). The free arm no longer swings behind the back on a deep bend (hanging arms keep
  hanging down; the arm IK picks the Euler solution nearest the rest pose). A natural standing stance (S-curve, soft
  knees, feet apart). Turning at 3 rad/s. Dinner only within 7 minutes of cooking it; at most two carry-ons in one seat,
  and the next activity prefers somewhere else. Debug panel adds the Moke reaction and the previous activity.
- Verification: typecheck pass; **51 files / 380 tests pass** (new: jeans stay inside the shirt, one continuous seat,
  nothing below the floor, the attention hierarchy and limits, petting from a kneel, seat alignment, the chaise squeeze,
  reactions not staring, walking over to pet, and four more 20-minute days with Moke barking every 45 s: no give-ups,
  never stuck over 5 s, hands empty between activities, no repeats, dinner only after cooking, barks answered);
  `npm run build` pass (main bundle 1,012.68 kB / 285.67 kB gzip); `verify-dist` found no leak; `git diff --check`
  pass. No lint script is configured.
- Development browser (desktop pane, frames stepped via `imdog`): front, back, side and three-quarter views, and
  Moke-height views from behind (standing, walking); folding from Moke's opening camera; watching TV on the sectional;
  reading and the phone on the couch and island stool; cooking at the stove; eating at the dining table; the petting
  sequence (turn, walk over, kneel, pat). Human: 11 skinned draw calls, about 24,000 triangles, 33 bones. Opening view
  116 draw calls, about 1.2 ms CPU per stepped frame; a 375×812 emulated phone viewport 147 calls, 1.5 ms. No console
  errors. The Sock Heist, Treat Hunt, Perfect Nap and Make Human Play were covered by their automated suites (all
  pass), not replayed by hand in the browser. No physical phone or pointer-lock play.

Independent Phase 4 Codex audit on 2026-09-25 (no physical device used by Codex):
- Baseline before fixes: typecheck pass; **50 files / 366 tests pass**; production build pass; no lint script is
  configured. Review covered the Phase 4 diff from `phase-3-complete`, the connected-home collision/navigation tests,
  the human layers and 20-minute simulated routine, all three dog activities, Dog Logic, mobile/PWA/privacy paths,
  and Phase 3 Sock Heist regressions.
- One reproducible conflict was fixed: a Treat Hunt whose treat was already hidden could remain active beside Sock
  Heist, leaving two rewards/activity paths. Sock Heist now immediately cancels any running human-dependent dog
  activity; a cancelled hunt returns its treat to storage. Reaction reset also clears a queued gesture so a stale
  "not now" cannot play after an interruption. Three regression tests cover these cases.
- Final verification: `npm run typecheck` pass; **50 files / 369 tests pass**; `npm run build` pass (main bundle
  1,002.96 kB / 282.15 kB gzip; Rapier 2,853.74 / 1,094.44); `verify-dist` checked 20 build files against all
  **18 private reference files** and found no leak; `git diff --check` pass.
- Development-browser validation at 1440×900 HIGH: the human completed laundry, walked, sat facing Moke to watch TV,
  responded to repeated barking, started Treat Hunt, crossed the hallway, hid a treat, and resumed the routine in
  the family room. Sniff guidance activated. The debug panel reported about **163–165 FPS**, **6.1 ms average**, 147–152
  draw calls and 257–258k triangles during these scenes. These are browser-reported figures on this machine, not a
  physical-phone or long thermal test.
- Responsive layout bounds were checked at 390×844, 844×390 and 667×375: title, subtitle, PLAY and CONTROLS remained
  visible and inside the viewport. This audit did not emulate a coarse pointer, so it does not replace the earlier
  synthetic-touch coverage or a physical device.
- The production preview loaded, played, accepted bark/sniff/trick, paused/resumed, and logged no warnings or errors.
  The development console's only warning was the documented missing final `moke.glb` fallback.

Initial Phase 4 verification on 2026-09-25 (before it was committed):
- `npm run typecheck`: pass. `npm test`: **49 files, 364 tests pass** (46 new: the house's navigation 20, the human's
  animation 6 and visual 3, the routine 6, dog activities and Dog Logic 11). No lint script is configured.
- `npm run build`: pass; JS 989 kB (277 kB gzipped; Phase 3: 880 / 242), CSS 22.8 kB, Rapier unchanged; `verify-dist`
  checked 20 built files against **18 private reference files** (9 Moke, 9 home): none leaked. `dist/` holds no
  photos (its only images are the four app icons).
- **Browser (desktop, 1280×720, this PC):** the house renders (each room checked by screenshot), the human lives the
  routine (folded laundry → TV → phone → reading on the living room couch, walked to the kitchen and family room),
  "Get Pets" (they kneel and pat; he sits, a heart), a full Treat Hunt (trick → kitchen jar → hidden by the bedroom
  door → found → SNIFF = TREAT), a Perfect Nap (his bed: 4 of 5, BED = NAP, SUN + SOFT = NAP), Make Human Play
  (asked twice → "Drop it!" → picked up and thrown → "Bring it here, buddy!"), and **a complete Sock Heist in the new
  house** (noticed while folding → chase → fumbles → lost → gave up → treat → trade → eaten → SOCK = TREAT → complete
  → PLAY AGAIN resets it; the routine resumed folding afterwards). Frame cost (CPU, 200 frames, same method as the
  Phase 3 baseline): living room 1.74–1.84 ms, kitchen 1.9–2.2 ms, family room 1.8–1.9 ms, dining 1.9–2.3 ms; 185–218
  draw calls, 300–353 k triangles (Phase 3 baseline, living room: 1.59–2.10 ms, 166 calls, 230 k). These were
  measured before the wing's furniture stopped casting shadows, which cut ~35 calls on the phone preset.
- **Browser (emulated phone, touch, MEDIUM):** portrait 375×812: the paw shows "Get Pets", petting works; landscape
  740×360 (1110×540 buffer): 1.6–2.3 ms, 158–185 calls, 264–298 k triangles (baseline 1.1–1.2 ms, 152, 223 k).
- **Not verified:** a physical phone (any), real-GPU frame rate, audio by ear, a physical controller, the owner's
  judgement of fun, likeness and feel.

Independent Phase 3 Codex audit on 2026-09-25 (no physical device used by Codex): typecheck pass; 44 files / 318
tests pass; production build pass; `verify-dist` checked 20 built files against 9 private reference files and found
no leak. No lint script is configured. Desktop browser smoke testing covered startup, browser-reported pointer lock, movement/actions,
pause and rendering. Touch emulation covered movement, camera and layouts at 390×844, 844×390, 667×375,
412×915 and 915×412 with no overflow or clipped controls. The console had no runtime errors; its only warning was
the documented procedural-Moke fallback because `moke.glb` is not installed. The production preview served the
manifest, generated service worker and all 14 precached build files successfully. Source/state-machine review and
the automated tests covered heist completion, replay, adversarial drop/retrieve paths, chase termination, human
navigation, trade eligibility, Dog Logic memory, input abstraction and touch cleanup. No gameplay code change was
needed; the audit corrected stale physical-phone claims in `README.md`, `docs/MOBILE.md` and this document.

Run on 2026-09-25 for the music volume and "Japan Stores" (the working tree that became its commit): typecheck pass; 44 files, 318 tests pass (the song tests
now run for both songs ×3 each, plus the door chime and school chime placement; `AudioManager`: song choice,
crossfade, Off, volume 0 as off; settings: choice and volume saved, old on/off settings and nonsense handled). The
Hawaiian note list's fingerprint (468 notes) is identical before and after the refactor. Offline renders: no errors
or clipping; after remixing and a ×2.15 trim, "Irasshaimase!" −34.4 dB (phone filter −38.6) against "Aloha, Moke"
−36.0 (−37.1). In the browser: the pause screen offers Hawaiian / Japan Stores / Off and a 0–150% volume; choosing
Japan Stores crossfaded (Hawaiian faded out and stopped, Japan faded in to the paused level 0.087); 50% halved it;
Off stopped it and saved. The pause card fits at 568×320 (after tightening its spacing there), 667×375, 375×667
and 800×450. **Not verified: listening to "Irasshaimase!".**

Run on 2026-09-25 for the background music (the working tree that became its commit): typecheck pass; 44 files, 313 tests pass (new: the song ×5:
full bars, strong-beat notes fit their chords, a sorted loop with the island strum and swing, the sequencer hands
out each note once and loops without a seam, no burst after a stall; `AudioManager` ×2: music only once play
begins and follows the setting, off from the start when turned off; settings: `music` saved, and old settings
default to on). Offline render of a whole pass (64 s, 44.1 kHz): no errors, peak 0.27, steady loudness (−20.5 to
−22.1 dB at level 0.5, so about −36 dB at the chosen 0.09); through a phone-speaker filter only 1.3 dB quieter.
In the browser: no audio before PLAY; after PLAY the music plays and fades in to 0.09; the pause screen lowers it to
0.04; the Music checkbox stops it, saves "off", and brings it back. The pause card fits with the new row at
568×320 and 375×667. No console errors. **Not verified: listening to it.**

Run on 2026-09-25 for the phone sound fixes, no touch sniff and portrait (the working tree that became their commit): typecheck pass; 43 files, 306
tests (new: `AudioManager` ×4: the iOS audio session, waking from `interrupted`, a sound asked for mid-wake still
plays, no Web Audio never throws). Offline render of all ten sounds through a phone-speaker filter (table in
`docs/MOBILE.md`). Touch emulation (390×844): audio running after PLAY; forced to sleep, a tap woke it; a bark asked
for mid-wake played once it woke; the growl and drop play; touch buttons are interact, bark, jump, trick, run, pause;
no rotate prompts. Paw-menu layout with 4 buttons at 390×844, 844×390 and 568×320: all on screen, no overlaps. **Not
verified: sound on a real phone** (Chromium can't reproduce iOS's silent switch or `interrupted` state).

Run on 2026-09-25 for the jump, the combined bark/growl and the paw menu (the working tree that became their commit). No physical phone, controller or mouse:
desktop browser pane, synthetic keys, synthetic touch, frames stepped by hand.

| Command / check | Result |
|---|---|
| `npm run typecheck` | Pass |
| `npm test` | Pass (after the paw menu): 42 files, 302 tests. Before it: 297 tests (14 new: jump reach and limits against boxes ×6 and in the real room ×3, the air pose ×2, the `jump` clip, bark-or-growl, the treat never inside furniture; the gamepad, glyph and touch tests updated for B = jump, Y = bark or growl, the touch JUMP button) |
| `npm run build` | Pass; `verify-dist`: no private photos |
| Real room, Rapier tests | Onto the couch seat and the coffee table; never onto the TV console from 6 distances, trotting or running; the arms and back cushions stop him up there. A box test sweeps 13 distances (0–1.2 m) at a trot and a run against a 0.56 m box: never on top. Landing on a 0.45 m box works from up to 0.2 m away walking, 0.5 m trotting, 0.7 m running |
| In-app browser, dev server | Keyboard: onto the coffee table (peak 0.50 m, ~0.22 s in the air); onto the couch seat; the back cushions and arm stop him; a jump from the seat peaks at 0.499 m; the TV console refused from 4 distances and from right against it, trotting and running; the air pose checked from the side (front paws forward, hind legs back, nose up, tail flying). F ×24: 12 barks, 12 growls, both bubbles; G does nothing. The Controls dialog lists Space/B = Jump and F/Y = Bark or growl. No new console errors. |
| In-app browser, touch emulation | Layout check with the JUMP button at 844×390, 667×375, 740×360, 568×320, 390×844, 375×667, 1024×768: all on screen, no overlaps, no scrolling. The one tight gap is Sniff/Trick at 5.6 px, unchanged from Phase 3. Tapping JUMP jumps (peak 0.50 m). |
| Paw menu (touch emulation, 844×390 and 390×844, synthetic touch in real time) | Closed by default: only the stick, paw and pause visible. A quick paw tap picked up the sock (no pop-out). Holding popped the buttons out after 0.3 s without interacting. Letting go right after the pop pressed nothing (this caught a bug, fixed: RUN, still springing out under the finger, got toggled). Sliding onto Jump lit it and jumped him (peak 0.50 m). Tapping Bark barked. They tucked away after 2.5 s. All on screen in portrait with them out. Tests: 11 touch tests (was 6), 302 in all. |
| Sock Heist from the couch (browser) | Stole the sock, jumped up, barked: 7 fumbled grabs, the human gave up at 33 s and fetched a treat; the sock dropped from the couch was fetched ("close enough"); the treat went down on open floor in front of the couch (not inside it); hopped down, ate, SOCK = TREAT, complete |
| Not verified | Jump feel at full frame rate; a physical controller's B; a real phone; the `jump` clip with a real `moke.glb` (there isn't one) |

Run on 2026-09-24/25 for Phase 3 (the working tree that became the Phase 3 commit). **No physical phone or tablet was used:** every
"mobile" line is desktop Chrome device emulation in the app's browser pane, with synthetic touch events.

| Command / check | Result |
|---|---|
| Baseline (HEAD `93ca47d`, before any Phase 3 change) | Typecheck pass; 31 files / 215 tests pass; build pass (main bundle 804.15 kB, 217.42 kB gzipped); desktop smoke test (trot, bark, sniff) OK, no new console errors; ~0.9–1.0 ms per stepped frame, 102 draw calls. At 375×812 it loaded but had no touch controls and desktop-only hints: unplayable on a phone. |
| `npm run typecheck` | Pass |
| `npm test` | Pass: 42 files, 283 tests (68 new: touch ×6, joystick ×4, input mode ×4, quality ×5, events ×3, control glyphs ×3, nav grid ×6, awareness ×6, brain ×16, human body ×4, heist controller ×7, plus 4 in existing input and camera tests) |
| `npm run build` | Pass. Main bundle ~861 kB (~236 kB gzipped); Rapier chunk unchanged. `verify-dist`: no private photos. Service worker generated with 14 precache entries. |
| Desktop, dev server (keyboard, frames stepped by hand) | Sock Heist completed twice (~54 s each, scripted), SOCK = TREAT "New!" then "Still true"; PLAY AGAIN and KEEP EXPLORING. Edge cases: drop before noticed, pick back up, drop mid-chase (fetched and re-armed), hide under the table (standoff, then gives up), dead-end hallway, drop far away during the offer, pause mid-chase, focus loss mid-chase, replay. |
| Desktop regression (Phase 1/2) | Trot 1.8, run 4.0, walk 0.8 m/s; bark, growl, trick, sniff; sock, ball and rope toy pickup/carry/drop; ball push; rest in the bed and get up; pause/resume; debug toggle. No new console errors. |
| Mobile emulation | Layout check at 390×844, 844×390, 412×915, 915×412, 375×667, 667×375, 768×1024, 1024×768 (no overflow, controls on screen, ≥ 6 px apart). Screenshots/play at 375×812, 360×740, 667×375, 740×360. **Sock Heist completed with touch only at 740×360.** Rotation mid-chase released touches and play continued. |
| Performance (same conditions, Phase 2 worktree vs Phase 3) | Desktop 1280×720: 1.31–1.59 → 2.04–2.34 ms per stepped frame (noisy), 118 → 166 draw calls, 199k → 230k triangles. Phone-sized 740×360 at DPR 2: Phase 2 rendered 1480×720 at 2.05–2.48 ms; Phase 3 MEDIUM renders 1110×540 at 1.42–1.67 ms. Desktop GPU; says nothing about phone GPUs. |
| Production preview | Loaded at 740×360 with touch UI and the human; service worker activated with `?sw=on` (cache `im-dog-<hash>`); `?sw=off` removed it; console only the `[moke]` stand-in note. |
| Not verified | **Any physical phone or tablet** (feel, safe areas, iOS gestures, installing, real FPS, heat, battery); a person's judgement of fun; audio by ear; pointer lock with a physical mouse; a physical controller; Firefox and Safari |

Run on 2026-09-24 for Phase 2 (the working tree that became the Phase 2 commit):

| Command / check | Result |
|---|---|
| Baseline (`phase-1-complete`, a clean worktree) | Typecheck pass; 27 files / 179 tests pass; build pass (main bundle 773 kB); dev server smoke test: sock pickup, carry, run, drop, bark, sniff, trick; no console errors; ~1.22 ms per stepped frame. (Its first run was the pre-brief check on the same commit. This was re-run in the verification pass, since no fresh baseline had run before the first Phase 2 change.) |
| `npm run typecheck` | Pass |
| `npm test` | Pass: 31 files, 215 tests. New: clip selection ×8, `GltfMokeVisual` ×11, choosing the visual ×4, `AttentionSystem` ×5, sit/stretch/busy/look ×4, stand-in size/attachments/rump-first/floor ×4 |
| `npm run build` | Pass. Main bundle 804 kB (217 kB gzipped). `verify-dist`: no private photos. The test-only synthetic model isn't in the bundle. |
| In-app browser, dev server (frames stepped via `imdog.frame`) | Idle: glanced at the sock and ball, then sat. From the sit he moved off (sit 0.01, 1.8 m/s). Carrying: "Pick Up Sock", sock in the mouth, running with it at 4 m/s, dropped back into the world. Also: sock, ball and rope toy carry offsets; run → stop → bark; sniff (head toward the scent), including while moving; lying in the bed and W to get up; rapid mixed input recovered; tricks (paw, belly up); growl; under the coffee table (headroom 0.40 m, crouch 0.62, the stand-in's top 0.383 m, clear). Console: only the intended `[moke]` stand-in warning, no errors. |
| In-app browser, production preview | Loaded, PLAY started the game with the stand-in; `moke.glb` never requested; the console's only line is the `[moke]` stand-in note as `info` |
| Verification pass (same day) | Run → pickup (grabbed at 4 m/s, sock in the mouth); carry + run + turn (sock ≥ 14.6 cm above the floor); ball knocked 0.32 m by a run into it; Esc pauses and RESUME resumes; no console errors. Also resolved the "speed 0 after pickup" reading: he'd run into a wall (the same in the baseline). |
| Performance (dev server, 800×450 pane) | ~1.31 ms per stepped frame vs. the baseline's ~1.22 ms (same method, 3 × 300 frames each; the Phase 2 tab also had the debug panel on). Moke's visual update ~0.004 ms. 105 draw calls and ~190k triangles rendered including shadows; the stand-in alone is 37 meshes, ~110k triangles |
| Not verified | A real `moke.glb` (none exists); feel at full frame rate; real-GPU FPS; a physical controller; Firefox and Safari |

Run on 2026-09-24 after the review fixes and adding hosting:

| Command / check | Result |
|---|---|
| `npm run typecheck` | Pass |
| `npm test` | Pass: 27 files, 179 tests (new: menu input ×5, a controller button held through a pause ×1) |
| `npm run build` | Pass. `verify-dist`: no private photos. |
| In-app browser, dev server | Enter on CONTROLS opens the dialog and stays on the menu; Space in the dialog doesn't start; Esc pauses; Esc closing the dialog on the pause screen stays paused; plain Esc on the pause screen stays paused |
| GitHub Pages | See the deploy run on GitHub (Actions → Deploy to GitHub Pages) |
| Not verified | A physical controller; Firefox and Safari |

Run on 2026-09-24 after adding tricks:

| Command / check | Result |
|---|---|
| `npm run typecheck` | Pass |
| `npm test` | Pass: 26 files, 173 tests (new: trick picking ×4, trick timing and cancelling ×2, every trick stays above the floor and begging fits its headroom, back to normal after a trick; gamepad test updated for X = trick, right stick press = sniff) |
| `npm run build` | Pass. `verify-dist`: no private photos. |
| In-app browser, dev server | Each trick posed and looked at; in play (frames stepped by hand, as the pane pauses when hidden): six Q presses gave all four tricks with no repeats, he stayed put and each trick ended on its own; W cut belly-up short and he trotted off; R started sniff mode; the Controls screen shows Q/X = trick and R/right stick = sniff; no console errors |
| Not verified | Trick feel at full frame rate; a physical controller's right-stick press; Firefox and Safari |

Run on 2026-09-24 after Moke's tail and the deeper growl:

| Command / check | Result |
|---|---|
| `npm run typecheck` | Pass |
| `npm test` | Pass: 25 files, 165 tests (new: `bendAlongCurve` ×2, tail stays rooted in his body ×1) |
| `npm run build` | Pass. `verify-dist`: no private photos. |
| In-app browser, dev server | Tail from the side and from behind at full wag; growl played via `AudioManager` (no errors); growl rendered offline and measured (see above) |
| Not verified | Hearing the growl; the tail in motion at full frame rate; real-GPU FPS; Firefox and Safari |

Run on 2026-09-24 for this commit (Moke's real-dog look, ears, collar and tag, title screen):

| Command / check | Result |
|---|---|
| Committed files alone (exported to a clean folder) | `npm run typecheck` pass; `npm test` pass (21 files, 144 tests); `npm run build` pass, `verify-dist` pass (the private photos are git-ignored, so the full working tree covers that check) |
| Full working tree (with the other agent's uncommitted batch) | typecheck, 24 files / 153 tests, build: pass |
| In-app browser, dev server | Moke close-ups (front, ¾, side, back), rest and bark poses, the collar and tag from every side; title screen at 1360×745, 800×450, 375×812 |
| Not verified | The owner's eye; real-GPU FPS in motion; the dim hallway; Firefox and Safari; the production preview (not re-run) |

Run on 2026-09-24 after the independent Codex Phase 1 audit, with Claude's real-Moke restyle and title-screen fixes preserved:

| Command / check | Result |
|---|---|
| `npm run typecheck` | Pass |
| `npm test` | Pass: 24 files, 152 tests, including real-Rapier reach/occlusion, swept drop clearance, repeated pickup/drop and rest cycles, and frame timing |
| `npm run build` | Pass. Main bundle 751.29 kB (200.24 kB gzipped); Rapier 2853.74 kB (1094.44 kB gzipped). `verify-dist`: no private photos. `THIRD_PARTY_NOTICES.txt` emitted. |
| `git diff --check` | Pass |
| In-app browser, dev server | Loading/menu/play/pause/resume/controls/debug; drag orbit; Q sniff; F bark; short-viewport controls; hidden-screen accessibility state |
| In-app browser, production preview | Loaded and played; controls dialog, Q sniff, F bark and pause worked; no console warnings or errors |
| Not verified | Physical pointer lock and audio-by-ear; sustained keyboard feel; real-GPU FPS; Firefox and Safari; owner's approval of Moke's look |

Run on 2026-09-24 after Moke's anime look (Milestone 10):

| Command / check | Result |
|---|---|
| `npm run typecheck` | Pass |
| `npm test` | Pass: 21 files, 142 tests (new: `furGeometry` ×5, `ToonMokeVisual` ×7, incl. clearance under the coffee table, blinking, eyes shut while resting, mouth open/closed) |
| `npm run build` | Pass. Main bundle 750 kB (200 kB gzipped). `verify-dist`: no private photos. |
| In-app browser, dev server | Close-ups (front ¾, side, back), poses (bark, rest, sniff, carry), play from the follow camera, a run under the coffee table |
| In-app browser, production preview | Loads, PLAY: no console messages |
| Not verified | The owner's eye on the look; real-GPU FPS in motion; the dim hallway; Firefox and Safari |

Run on 2026-09-24 at the end of Milestone 9 (overnight):

| Command / check | Result |
|---|---|
| `npm run typecheck` | Pass |
| `npm test` | Pass: 19 files, 130 tests (new: interaction, pickup, rest (incl. Rapier bed test), props (Rapier), scent, bark, animation) |
| `npm run build` | Pass. Main bundle 737 kB (195 kB gzipped). `verify-dist`: no private photos. |
| Headless Chromium (SwiftShader), dev server | Carry/drop, toys, sniff, bark and rest, as above (screenshots, DOM and debug values) |
| Headless Chromium, production preview | Loads, PLAY, Q/F/W: no console errors (only the SwiftShader capability warning) |
| Not verified | Hands-on feel; audio by ear; pointer lock; real-GPU FPS; Firefox and Safari |

Earlier, at the end of Milestone 4:

| Command / check | Result |
|---|---|
| `npm run typecheck` | Pass |
| `npm test` | Pass: 13 files, 98 tests (new: `StaticSceneBuilder` ×5, `LivingRoom` navigation ×6) |
| `npm run build` | Pass, no warnings. Main bundle 709 kB (186 kB gzipped); Rapier chunk unchanged. `verify-dist`: no private photos. |
| Dev server, browser | Menu, couch view, window view and hallway walk, as above. The frames were driven via `imdog.frame()` where the hidden pane paused rendering. |
| Production preview, browser | Fresh load, all files 200, no console messages, PLAY works. |
| Not verified | Hands-on feel; pointer lock; Firefox and Safari; a real high-DPI display. |

## Important Files
- **Phase 4:** docs `PHASE_4.md`, `HOME_REFERENCE.md`, `HUMAN_SYSTEM.md`, `ACTIVITIES.md`, `DOG_LOGIC.md`; the house
  `src/world/Home.ts`, `src/world/home/` (`layout.ts`, `places.ts`, `Wing.ts`, `homeFurniture.ts`),
  `src/world/HouseholdEffects.ts`; the human `src/human/` (`HumanRig.ts`, `HumanAnimationController.ts`,
  `StylizedHumanVisual.ts`, `humanProps.ts`, `activities/`); dog activities `src/activities/`; tuning
  `src/config/activities.ts`, `dogActivities.ts`, `dogLogic.ts`; wiring in `src/core/Game.ts`.
- `AGENTS.md`, `CLAUDE.md`, and in `docs/`: `PHASE_1.md`, `ARCHITECTURE.md`, `DECISIONS.md`, `CONTROLS.md`.
- Phase 3:
  - docs: `docs/PHASE_3.md`, `docs/SOCK_HEIST.md`, `docs/MOBILE.md`;
  - Sock Heist: `src/heist/` (`SockHeistController.ts`, `SockHeistRuntime.ts`, `Treat.ts`, `DogLogic.ts`),
    `src/human/` (`HumanBrain.ts`, `HumanAwareness.ts`, `NavGrid.ts`, `HumanController.ts`, `Human.ts`;
    `ToonHumanVisual.ts` was removed in Phase 4), `src/core/GameEvents.ts`, `src/config/human.ts`, `src/config/heist.ts`;
  - mobile: `src/core/TouchInput.ts`, `VirtualJoystick.ts`, `InputMode.ts`, `Quality.ts`, `src/ui/ControlGlyphs.ts`,
    `src/config/quality.ts`, `TOUCH` in `src/config/input.ts`, `public/manifest.webmanifest`, `public/icons/`,
    `scripts/make-icons.mjs`, `scripts/sw-template.js` and the `serviceWorker()` plugin in `vite.config.ts`.
- `src/world/LivingRoom.ts` (layout, landmarks), `furniture.ts`, `materials.ts`, `textures.ts`, `StaticSceneBuilder.ts`, `RoomLighting.ts`.
- `src/config/`: `movement.ts`, `camera.ts`, `engine.ts` (lighting balance), `interaction.ts`, `props.ts`, `senses.ts`, `audio.ts`.
- `src/camera/ThirdPersonCamera.ts`, `src/player/`, `src/physics/`, `src/core/Game.ts`.
- `src/interactions/`, `src/props/`, `src/senses/`, `src/audio/`.
- Gamepad: `src/core/GamepadInput.ts`, `src/core/InputState.ts`, and mappings/tuning in `src/config/input.ts`.
- Moke's look: `src/player/ToonMokeVisual.ts`, `src/player/toon/`, `src/config/mokeLook.ts`.
- Phase 2:
  - docs: `docs/PHASE_2.md`, `docs/MOKE_3D_SPEC.md`, `docs/MOKE_INTEGRATION.md`;
  - character and scale: `src/config/mokeCharacter.ts`;
  - the model path: `src/player/MokeVisual.ts` and `src/player/gltf/` (`GltfMokeVisual.ts`, `clips.ts`,
    `testing/syntheticMoke.ts`);
  - attention: `src/player/AttentionSystem.ts` and `src/config/attention.ts`;
  - `vite.config.ts` (the `__MOKE_MODEL_AVAILABLE__` flag).

## Next Recommended Task
1. **Phase 6 is drafted:** `docs/PHASE_6.md`, "A Day with Moke" (2026-10-16). The owner chose: a day in the life,
   Halloween and photo mode from the suggestions below, plus a car ride: the Garage off the living room, the family
   car, and a drive along the coast to Torrey Pines. Milestones: 6.1 Halloween first (it's due 2026-10-31), then
   photo mode, the day, the Garage and car, the ride, and polish. **Waiting for the owner's approval and answers to
   its open questions; no Phase 6 code before that.** The original suggestions, for reference:
   - **Recommended: "The Pack".** The dogs you aren't playing live in the house too, each driven by FSD's virtual
     player (D27, D29: every dog already shares the body, the activities and FSD). Dog-to-dog moments: play bows and
     chases, tug-of-war between two dogs, stealing each other's toys, begging side by side, barking at the door
     together, napping in a pile, and Dog Logic about each other. It reuses what exists, and it's the most direct way
     to make the three dogs matter. It needs a decision (D30: a second dog body with its own FSD, never the player's
     input), and phone performance with three dog bodies must be measured.
   - **A day in the life:** a gentle clock from breakfast to bedtime; the human's routine follows it. A few "today"
     goals ("nap in the sun", "get a hamburger patty"), a Dog Logic album screen and an end-of-day card give the
     game some shape without scores or failure.
   - **Halloween, then seasons:** trick-or-treaters ringing the bell (the delivery, reused), a costume for each dog,
     pumpkins. Small and timely (Halloween is 2026-10-31); winter could follow.
   - **Photo mode:** pause, orbit the camera, hide the HUD, save a framed picture. Cheap, and made for three dogs and
     FSD.
   - **Walkies:** the human takes the dog out on a lead: the front yard and one street, sniff spots, a squirrel, a
     neighbour's dog. The biggest of these: new outdoors (D6, D28).
   - **Alongside any of them, a short stabilization milestone:**
     - record the phone and browser, and measure frame rate, heat and memory (carried since Phase 3);
     - the listening checks;
     - an hour-long FSD soak in a real browser;
     - the touch accessibility gap (Known Issues);
     - split `Game.ts` (1,667 lines) before it grows further.
   - **Beyond Phase 6:**
     - the final rigged models for all three dogs (`docs/MOKE_3D_SPEC.md`; built outside the repo);
     - another family member (the owner's call);
     - two players on one screen (two dogs);
     - an obstacle-course time to beat.
2. **Carried-forward real-device checks** (`docs/MOBILE.md`): record the phone and browser, install the web app,
   the phone sound check (silent switch on and off, after a lock), frame rate and warmth after 10+ minutes.
3. **Listening:** "Irasshaimase!" (pause → Music → Japan Stores), the fight theme, the announcer's names.
4. **Still carried forward:** the final `moke.glb` (`docs/MOKE_3D_SPEC.md`, including the `eat` and `jump` clips),
   Sock Heist tuning (`config/human.ts`, `config/heist.ts`), and the Phase 1 checks (pointer lock with a physical
   mouse, audio by ear, a physical controller, real-GPU frame rate, Firefox and Safari).

**Not to start without the owner's approval:** Phase 6, more humans, more rooms, more dogs, outdoors beyond the
backyard, other mini-games.
