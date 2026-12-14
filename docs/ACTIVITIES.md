# Activities (Phase 4)

Two kinds: the **human's** daily-life activities (a routine, data-driven), and **Moke's** dog activities (Treat
Hunt, Perfect Nap, Make Human Play; plus Sock Heist from Phase 3). None is started from a menu: they happen.

## The human's daily life (`config/activities.ts`)
Each activity is plain data, so a new one needs no code:

```ts
{
  id: 'watchTV', name: 'watching TV',
  steps: [{ places: ['couchSeat'], pose: 'watch', prop: 'remote', seconds: [45, 90], lookAtFocus: true, effect: 'tv' }],
  weight: 3, cooldown: 150, interruptible: 'always', attention: 0.3,
  lines: ['Ooh, this one again.', 'Just one episode…'],
}
```
- **steps:** done in order, each at the nearest free place of the given kinds (`world/home/places.ts`), with a pose,
  an optional prop, a random duration, optionally looking at the place's focus (the TV), and an optional `effect`
  the game shows (`cooking` steam + a FOOD smell, `meal` a plate on the table; `tv` has them look at the screen,
  which always has a show on: GEARBOTS, HIGHWAY HERO or CHEF SHOWDOWN, see `world/tv/`).
- **weight / cooldown:** base chance and the rest before it can come round again.
- **interruptible:** how willing they are to stop for Moke's barking (`always`, `sometimes`, `rarely`).
- **attention:** how often they glance round the room while doing it (and so notice Moke).
- **follows:** much likelier straight after another (dinner after cooking).
- **requires:** only possible within so long after another was done (no dinner without cooking it).

| Activity | Where | Pose / prop | Time | Notes |
|---|---|---|---|---|
| Watch TV | Living room couch, the sectional | watch, remote | 45–90 s | Eyes on the cartoon; noisy for naps nearby |
| Read | The window couch, sofas | read, book | 40–80 s | Engrossed (rare glances) |
| Phone | Island stool, sofas, dining chair | phone | 20–40 s | |
| Coffee at the table | Dining chairs | sip, mug | 30–55 s | |
| Make dinner | Fridge → island → stove | fridge; prep, knife; cook, spoon | 3–5 + 30–45 + 18–28 s | Carrots on a chopping board, then steam and a FOOD smell |
| Meal prep | Kitchen island | prep, knife | 35–55 s | Rotates into daily life; Moke can wait nearby and beg for a carrot |
| Eat dinner | Dining chairs | eat, fork | 25–45 s | Only within 7 minutes of cooking it, and usually straight after; a plate of pasta and meatballs on the table; Moke can sit beside the chair and beg for a bite |
| Relax | Sofas | relax (hands behind head) | 20–40 s | |
| Coffee at the counter | Counter, island sink | sip, mug | 12–25 s | |
| Fold laundry | The laundry basket on its table in the living room | fold, laundry cloth | 12–22 s | One of the random starting activities; lower selection weight (0.8), five-minute cooldown; glances round the room often |

**The scheduler** (`human/activities/ActivityScheduler.ts`) runs when an activity ends: among those off cooldown with
a free place, it picks at random by weight × location (the same room ×1.5, and weight / (1 + distance / 9)) × follows
bonus, with the one just done very unlikely and somewhere other than where they just were preferred. Between
activities: a 1.5–4 s breather, or, sitting, the next thing in the same seat (half the time, at most twice running,
then up and about). An interaction point that snaps to an unreachable nearby NavGrid cell is abandoned after one
second once pathing reports arrival, and no path at all counts as stuck: either way they give up and choose
something else instead of standing at the furniture. Tuning: `ROUTINE`.

**Chopping appointments:** meal prep and the island step of dinner share one schedule. The first appointment is
randomly due after 45–420 seconds of active routine time, with time allowed for finishing the current activity
and walking to the island (verified to start within ten minutes in the normal routine). Due prep takes the next
free routine slot rather than relying on weighted luck. Once actual chopping starts, the next appointment is
randomly due 600–900 seconds later; neither dinner nor meal prep can bypass that interval. Pause freezes the
clock; Sock Heist, dog activities and blocked prep places defer it until the human is available. A failed walk
doesn't consume the appointment. Begging/resuming the same prep doesn't restart its timer. A game reset clears
the schedule. Tunable ranges: `ROUTINE.prepFirst` / `prepRepeat`.

## Dog activities (`src/activities/`)
**Lifecycle** (`DogActivity.ts`): `AVAILABLE → STARTING → ACTIVE → SUCCESS | CANCELLED → COOLDOWN → READY_AGAIN →
AVAILABLE`. Each activity decides its own natural trigger (`wants`), setup, running and clean-up. The
**`DogActivityDirector`** updates them every fixed step and lets only one borrow the human at a time, never during the
Sock Heist (which cancels any human-dependent dog activity already running). The HUD line (the chip at the top)
shows the running one's objective when the heist has nothing to say. Tuning: `config/dogActivities.ts`.

### Treat Hunt (`TreatHunt.ts`)
1. **Trigger:** Moke does a trick within 3.2 m of the free human, in view (or within 2 m, facing or not); the first
   time always, then 60%. Or he barks for their attention (50%).
2. "Ooh, a treat? Let's play find-it!" They walk to the **kitchen treat jar**, rummage, and hold a treat (smelly and
   eye-catching: Moke is interested).
3. "Sit… stay…" They pick a **hiding spot** (16 in `TREAT_HIDING_SPOTS`, all tested reachable by Moke and by the
   human): at least 3 m from him, within 10 m of them, preferably **out of his line of sight**; walk there, crouch,
   and tuck it in (under the coffee table, behind the laundry basket, under the island overhang, by the hearth…).
4. "Okay… find it, Moke!" They go back to what they were doing.
5. **Sniffing:** R (or E / the paw with nothing else to do) shows the treat's wisps, stronger the closer he is (a
   hidden treat smells from 8 m). No arrows.
6. **Forgiving:** "Warmer… warmer!" when he's within 2.2 m after 30 s; "Try the dining room!" after 55 s; after 100 s
   they walk over and point at it ("It's right here, silly!"). Never a fail.
7. **Found:** "Eat Treat" → he eats it ("Nom nom!"), "Good find, Moke!" → **SNIFF = TREAT** (first time) → a toast
   with the time. Cooldown 90 s.
- Sock Heist has priority: taking the human mid-errand or after the treat is hidden calls the hunt off and returns
  the hunt treat to storage, so it cannot coexist with the heist reward.

### Perfect Nap (`PerfectNap.ts`)
1. **Nap spots** (`NAP_SPOTS`): his bed (in the window's sun), his pink bed (in front of the fire), the sunny couch (sun
   through the family room windows), the chaise, the sectional, the living room couch, the hearth. "Lie Down" (his
   bed) or "Nap Here" (the rest); the sofas are a hop up.
2. Lying down: the screen's edges dim softly and little "z…"s float over him.
3. After 6 s the nap is judged on how it **feels**: **sunny**, **soft**, **warm** (the fire within 3.4 m), **quiet**
   (no TV on or cooking within 4.5 m), **my human's near** (within 3.2 m). A card shows five little signs, lit or not,
   and a few words ("Sunny… soft… my human's right here. Perfect."). Four of five: **Perfect nap!**
4. **BED = NAP** (in his bed or on his blanket), **SUN + SOFT = NAP** (sunny and soft), shown once a session.
5. Getting up before he dozes off is simply no nap (no cooldown). One verdict per lie-down; cooldown 30 s.

### Make Human Play (`MakeHumanPlay.ts`)
1. **Trigger:** Moke brings the ball or the rope toy (not the sock: that's the Sock Heist) within 1.8 m of the free
   human.
2. **Ball — asking:** they're busy: "Not now, Moke…" with a wave. Each ask counts (2.2 s apart): dropping it at their feet,
   coming back over with it, barking, a trick, hanging about with it for 5 s. They give in after 2–4 asks ("Okay,
   okay! You win."). Wander off for 10 s and it's forgotten.
3. **Ball — fetch:** they get up and face him. If he has it: "Drop it!". Dropped near them: they pick it up, wind up
   ("Ready…?") and **throw** it 2.4–4.4 m onto open floor (a clear line, aimed roughly the way they face) → "Go get it!".
4. Then Moke's choice: **bring it back** (another throw), **drop it nearby** (they fetch it), **keep it** (they call
   "Bring it here!", then "Fine, keep it."), or **run off with it**: a few laughing steps after him ("Hey! Come back
   here, you!"), then "You little rascal.". After 3–5 throws: "Okay, that's enough for now. Good boy!".
5. **Rope — tug-of-war:** bringing the rope makes them get up immediately and take the other end. Moke braces,
   plants all four paws, actively pulls backward and growls while the human leans into a low, staggered tugging
   stance. After 6–8 seconds the human always gives up; Moke keeps the rope and decides he is the strongest dog in
   the house. After the win feedback and a 2-second rope cooldown, a rematch starts once Moke drops the rope or
   carries it away and brings it back; standing beside the human with it does not immediately loop into another
   contest.
6. Discoveries: first ball throw → **HUMAN + BALL = PLAY**; first tug win → **HUMAN + TOY = PLAY** and
   **MOKE = STRONGEST**. Ball cooldown 60 s.

### Sock Heist (Phase 3, kept; `SOCK_HEIST.md`)
Unchanged in its rules. Now the human might be anywhere: steal the sock from the living room rug and they'll notice
the moment they see him with it, wherever they are (the chase can cross the house). Folding laundry, they glance
round the room as before. Afterwards they carry on with their day.

### Protect the House (`DoorDelivery.ts`, owner-requested addition, 2026-09-27)
An exterior door **to the left of the window**, viewed from inside the original TV living room, has a small,
non-playable doorstep on the exterior west wall. A temporary delivery visitor arrives after a random 25–45 seconds
of play; a louder original two-tone DING-DONG chime repeats every 2 seconds until Moke barks
within 1.25 m of the door's inside interaction point. **Bark at the Door** uses the normal interaction action;
the ordinary Bark action also works there (it chooses a bark, not a random growl, while the bell is ringing).
The bell stops immediately when Moke answers, even if the household human must finish another dog activity first.
While the bell rings, the door's panel and outline pulse with a warm glow so the objective is visible as well as
audible. The glow stops immediately when Moke answers or the visitor leaves. If unanswered for 30 seconds, the visitor leaves quietly, the bell/glow/prompt turn off, and another visit is
scheduled without granting a discovery. Ringing alone does not borrow the human or prevent other activities.

One bark action starts Moke's automatic **bark → growl → bark → growl → bark → growl** routine, spaced 1.25 seconds
apart. The human doesn't wait for it: they set off at once ("Coming, Moke! I'll get the door."), at a brisk 1.8 m/s
(`answerSpeed`; an ordinary walk is 1.05), while the performance carries on. Repeated input does not restart the
performance or shorten it. Pause freezes both the bell deadline and the guard routine. A barked-at door is urgent: the
human puts down a game of fetch or tug for it, and doesn't wait for a Treat Hunt Moke is searching on his own (a
chore, such as refilling the bowls, is finished first). Once free, the human walks to the door, opens it outward, takes an Amazon-labelled parcel from the blue-uniformed
visitor, closes the door and praises Moke. **BARK = PROTECTOR** is earned only after the handoff, not from a remote
bark. Moke declares that he defended the house. The human resumes the saved routine; another visitor is possible
after a random **10–15 minutes** of game time (plus brief success feedback), never sooner than ten minutes after
a handoff, and the same after any visit Moke answered by barking at the door, even if it was cut short (a Sock
Heist, the human couldn't get there). Unanswered visits retry after a random 2–4 minutes. Pausing consumes neither delay.
Only one parcel remains by the door (replaced next
delivery), never an accumulating pile. The threshold stays collision-blocked: this is not an outdoor expansion.
Sock Heist cancels an in-progress handoff safely; unreachable approach times out without false success.

### Halloween: trick-or-treaters (`DoorDelivery.ts`, Phase 6, D30)
While it's Halloween (by the date, 17 October – 1 November, or forced on or off in the pause screen's **Halloween**
setting; `config/seasons.ts`), the next visitors at the front door are **three trick-or-treaters** (a sheet ghost, a
pumpkin and a witch, each with a pumpkin pail; `world/TrickOrTreaters.ts`) instead of the courier. Everything up to
the door is the same: the bell, the glow, "Bark at the Door", the human setting off at once. Then:
- The human takes the **candy bowl** from the little shelf beside the door and holds it out ("“Trick or treat!”
  Happy Halloween, kids! Love the costumes!"); the children bounce and hold up their pails. Door shut, bowl back.
- A **pumpkin biscuit** from the jar on the same shelf: the human walks over to the dog with it and hands it over
  (kneeling) once he's within 0.75 m for 0.7 s. The dog is **never given candy**. If he won't come for 25 s, it goes
  down on the floor beside them for him ("Eat Pumpkin Biscuit").
- Eating it teaches **DOORBELL + COSTUMES = FRIENDS** (not BARK = PROTECTOR, which stays the courier's).
- FSD waits in the corner by the door as usual; the human brings the biscuit to it there.
- Timing: the same as the courier (the first visit 25–45 s in, then 10–15 minutes after an answered one).

**Costumes** (`player/DogCostume.ts`, on the visual's `back` and new `head` sockets, presentation only): Moke a
ribbed pumpkin suit with a stem and leaf on his head, Dougie a black vampire cape with a red lining and a stand-up
collar, Nori a black witch's hat with a purple band. On by default during Halloween; **Halloween costumes** in the
pause screen, or the **COSTUME** button on Choose Your Dog, turns them off. **Decorations** (`world/HalloweenDecor.ts`,
no colliders, no lights): jack-o'-lanterns with flickering carved faces by the front door, on the living-room TV
console, on the family-room mantel and on the patio; paper bats strung over the living-room window. Positions and
timings: `config/halloween.ts`.

### Going for a ride (`RideOffer.ts`, `ride/`; Phase 6, D33)
Owner request, 2026-12-14 (Christmas more often, D38): at Christmas the sleigh is half the rides (every pair of rides
has one sleigh, in random order; the other half still take turns among the three cars), and the Christmas movie is
always on one of the TVs, moving between them as the channels change.

Owner request, 2026-12-14 (Christmas, D38): snow falls outside the windows (the living room's, the dining room's,
the gym's) and across the backyard; the TVs get a Christmas-only movie, **A WONDERFUL TOWN** (channel 4, black and white:
a snowy main street, a bridge, home round the tree as a bell rings, The End), one set switching straight over to it
when Christmas starts; the reindeer prance as the sleigh backs out of the Garage (and comes back in); and the dog sits
down in the sleigh with his head over the side.

Owner request, 2026-12-13 (Christmas decor and carolers, D38): while it's Christmas the house is decorated (a tree
with twinkling lights and presents between the TV and the front door, lights across the living-room window, a wreath
over the front door, a garland and stockings on the family-room mantel), and the doorbell brings **carolers** instead
of the courier: bark at the door as usual; the human answers ("Carolers at the door! Coming, Moke!"), opens it and
they sing "We Wish You a Merry Christmas" (about 10 s, the door held open), then "Merry Christmas, everyone!" and the
dog's bubble: "They sang at my door! I howled along!". Config: `config/christmas.ts`.

Owner request, 2026-12-13 (Christmas, D38): from 1 to 26 December (or with the pause screen's Christmas set to On) the
dogs wear Christmas costumes (Moke as Santa, Dougie a reindeer with a red nose, Nori an elf; the costume button on
Choose Your Dog and "Holiday costumes" on the pause screen switch them off), and **Santa's sleigh** takes its turn
among the ride cars: four reindeer in the Garage, the leader's nose glowing; "Hold on tight, Moke! Up, up and away!";
the team gallops and the sleigh lifts off the street with a gold sparkle trail and flies the coast road; all six views,
Inside from behind the sack. Config: `CHRISTMAS` (`config/seasons.ts`), `CARS.sleigh` (`config/cars.ts`).

Owner request, 2026-10-21: a sixth view, **Front** (straight on from the road ahead, looking back at the car: KITT's
scanner, the DeLorean hovering, the SUV's nose), in Change View and in the camera tour (each view still gets an even
share, about 10 s with six). The family SUV wears a T badge on its nose and hatch (D34 exception).

Owner request, 2026-10-20 (the road's end, clear starts, KITT's rear): the road now carries on past the top of the
grade, curving off inland and up toward the hills (the drive still ends at the top, fading out); while a drive starts
(the cockpit scene, the takeoff, the street out of the neighbourhood) no other cars are near, and afterwards the ones
ahead settle back in front; the black car has a reworked rear (ribbed red lenses at each end, a wing, a rounded bumper)
and a KITT plate.

Owner request, 2026-10-20 (Inside for every car): the DeLorean (over its time circuits, the flux capacitor behind)
and the family SUV (its tall centre screen with a map of the coast and the route to Torrey Pines, and a little cluster
behind the wheel, drawn in code) have the Inside view too. The camera tour shows all five views on every ride, each for
an even share of the time on the road (the drive estimates the seconds it has left: `CoastDrive.remainingSeconds`;
about 12 s a view in each car), so all are seen before the drive ends. On phones the paw changes the view (no Change
View button) and Head Home sits at the bottom centre.

Owner request, 2026-10-20 (cockpit scenes): as the drive begins, the car rolls slowly out of the driveway while the
camera is inside. **Black talking car** (7.6 s): its voice box talking close up, then over to the yoke and the lit dash,
and back for the road through the windshield, gliding into Alongside. **DeLorean** (9.4 s, stopping at the end of the
driveway): the time circuits being keyed in (destination Nov 05 1955 06:00 AM; present time = the player's own clock;
last time departed Oct 26 1985 01:21 AM), a pan round past the dog to the flux capacitor behind the seats, surging with
arcs under its red warning labels, then the takeoff shot with the house behind. The dog sits in, watching the dash, then
puts his head out. Change View skips it. Config: `CARS.kitt.intro`, `CARS.delorean.intro` and `timeCircuits`
(`config/cars.ts`); `RideCar.intro` / `setIntro`.

Owner request, 2026-10-20 (D37): a third car, the black talking car (a KITT homage). The red scanner sweeps across
its nose (one bright lamp and a fading trail, about 1.6 s across and back) from the garage on; inside, the lit dash,
the yoke and the voice box's three red bars (talking for about 3 s in every 6) show through the glass and in the
Inside view. Its doors both swing open to greet them; the dog rides head out of the passenger window like in the others.
Rides take turns from a saved shuffled round of all three cars (`imdog.cars`). Car: `world/KittCar.ts`; tuning
`CARS.kitt` (`config/cars.ts`).

Owner follow-up, 2026-10-18: the DeLorean's coast ride now begins with a wide shot of all four wheels rotating
outward/down into hover mode, then lifting above the road; it stays airborne along the same route, with gentle
bobbing at about **0.65 m** (lowered from 1.05 m in the owner's follow-up), four brighter light-blue road pools
under its tyres and matching thruster plumes. The pools stay on the road as the body bobs, rather than floating
with the chassis. It is grounded in the garage and on return.
Owner follow-up, 2026-10-19: the takeoff shot now has the house, open two-car garage and driveway behind the car,
with a slightly wider camera showing the departure surroundings. This is a lightweight fixed exterior in the
coast scene, not a new playable space; it stays at home as the car heads down the road. Both cars share the
same starting scenery. The owner's subsequent photo references refine it to a tan two-story stucco façade,
front gable, blue-green shutters, white trim/porch posts and a garage upstairs window. Further owner refinement:
**12 neighbors** now use six distinct architectural designs: Craftsman porch, tiled villa, twin gables, courtyard,
single-story cottage and entry tower. Roof silhouettes, porch/railing/column shapes, garage sides, windows,
siding, colours and mirrored layouts vary; four houses form a simpler background row. The player's house is
unchanged. No house numbers, people, photo textures or security signs are reproduced.
The driveway now meets a **through street across the frontage**, with dropped-curb openings, rather than an
asphalt road starting at the garage. Both cars start on the concrete driveway, turn slowly onto the street
(6.5 m/s neighborhood cap), then accelerate along the existing coast lane. Only the DeLorean takes off; the SUV
stays on the paving. `departureRoute.ts` supplies the continuous driveway/turn prefix; the coast remains scripted.
The cabin flux capacitor has a blue-white animated Y: charge travels toward the center, with a breathing glow
and small electrical filaments. It runs in boarding, the coast scene and return; pause freezes its clock.
After the door's **Go On A Drive** request, the dog gives playful bark pairs while awaiting the human.
They stop as soon as the human arrives and starts harness preparation (before the harness is finished), and
do not resume during the leash walk/boarding. Cancellation resets them; pause freezes the clock.
These are presentation barks, not NPC/activity events; the player's ordinary bark control still works.
The SUV still drives normally. Optional `RideCar.hover` presentation data/animation keeps the shared ride free
of car-id gameplay branches. **Head Home** is directly on the ride HUD as well as the pause menu; it fades into
the existing return sequence. No free flight, physics simulation or time travel.

Every 5–10 minutes of play (owner; timed from the last offer, taken or not, and only while nothing else has the
human, the course isn't running and no show is on), the human comes over to the dog: **"Moke, want to go for a
ride?"**
- **Go On A Drive** (owner refinement, 2026-10-18): at the Garage door in the living room, this single paw action
  commits the trip; no bark or second yes is required. The dog stays at the selected spot while the free human
  hurries over at 2.05 m/s and fits the harness, then the existing leash/boarding sequence starts. A plain bark there
  is still a shortcut. Busy humans/other blocked ride conditions hide the action; interrupted or timed-out requests
  release the dog. A timed-out request (`RIDE.requestWait`, 10 s) is said aloud ("Maybe later, Moke!", `RIDE.lines.busy`),
  and walking off before the human arrives calls it off (owner, 2026-10-20). The doorbell waits while a ride's asked
  for, offered or under way, and no ride is offered while it rings. FSD uses the same action (at most every 10 minutes). Where: `RIDE.askAt` (`config/ride.ts`).
- **The door glows** (owner, 2026-10-17: "pulse with blue light when the dog looks or passes by the door to
  indicate that there is an adventure close by"): while a ride can be asked for, the Garage door pulses a soft light blue
  (the entire door face plus a soft edge halo and floor pool) when he's within 2.2 m of it or looking at it from up to 6.5 m away in
  the living room; it fades out when he turns away or leaves. `world/GarageDoorGlow.ts`, tuning `RIDE.doorGlow`.
- **Yes:** Go for a Ride! (the paw), or a bark near them. They kneel and put on his **harness** (a soft mesh vest:
  Moke's light blue with a teal buckle, like his real one; each dog's own colours, `DogLook.harness`; over any costume) and clip on the **leash**, "Yes? Let's go! Harness on…", and walk him to the Garage door, the
  dog at their heel (the game steers him: FSD's route-following; held up, the leash just brings him).
- **No:** walking off (5 m) or ignoring them for 15 s: "Okay, maybe later."
- **The Garage** (locked the rest of the time): the door opens on the black family car (modelled on the family's
  own Model X, from the owner's photo; no badge). It greets them by raising its **falcon-wing doors**. He trots down
  its passenger side, the front door opens and he hops onto the seat; the human (in socks and sneakers now: they put
  them on with his harness) walks round, opens the driver's door, gets in and shuts it; the human walks round the front to the driver's
  side; the roll-up door goes up and they back out.
- **The drive** (`ride/CoastDrive.ts`, loaded now; reworked at the owner's request, 2026-10-17, from a still of a
  real Del Mar → Torrey Pines drive): down the hill from home through the palm-lined streets, over Los Peñasquitos
  Lagoon, then **south along Torrey Pines State Beach with the ocean on the right**, right below his window, in the
  right-hand lane: the beach full of people swimming, wading, picnicking on blankets under umbrellas and sunbathing,
  surfers out past the break, lifeguard towers, people walking the path beyond the guard rail, pelicans, traffic both
  ways. Then up the grade between the sandstone bluffs to the reserve, the sea below; one way (home is a fade).
  Every tree is a Southern California palm (`ride/palms.ts`: Mexican fan palms, Canary Island date palms, queen
  palms). By default he rides at the window with just his head and neck out over the sill, ears streaming, squinting
  happily into the wind; every so often (at random) he pants, his tongue a little way out and flapping (owner,
  2026-10-17). **Bark**, put his **head in or out** (Jump), **look
  around** (turns his head; left alone he looks about at the beach himself), **change the view** with the paw or
  Trick, or the **Change View** button that takes FSD's place on the road (alongside, his face, behind, the drone;
  always on him, third person; the view glides over); the pause screen's **HEAD HOME** skips to the end.
  An automatic tour runs on **every ride**, not just FSD: one pass alongside → face → behind → drone, one view per
  quarter of the route, with 2.4-second glides. The opening includes the wheel-deployment reveal; the last view
  holds through arrival, without looping. This adapts to each car's takeoff/neighborhood timing; full-ride tests
  verify all four views last at least 12 seconds in both cars. Manual Change View keeps its quicker glide and
  holds that choice for 14 seconds before the route schedule resumes; pause/return freeze the tour. Manual
  overrides or ending the ride early naturally take priority over completing the automatic tour.
  Face shots look more directly through the passenger window, with portrait-safe horizontal framing while he
  enjoys the wind, looks about and occasionally pants. Drone clearance glides too (no sudden vertical jump).
  It's **golden hour**: the sun low over the sea ahead and to the right, sinking as they go and setting on the horizon
  just as the drive ends (the light, the sky, the haze and the clouds warm and darken with it). The cars ahead stay
  ahead (a little quicker than us); oncoming cars come round out of sight. The original song "Sundown Run" plays,
  synthwave at 80 BPM: a deep kick on every beat, rolling sixteenths over a pumping sub, a big ringing snare (it follows the Music setting;
  "Last Light", darker and slower, is kept as the backup, `MUSIC.rideSong`). Just under a minute (shortened three times at the owner's request, 2026-10-17; the last time by driving faster, 25.5 m/s, so every stretch of the coast stays), never
  more than 5.
- **Home:** after a fade, the car drives in, the roll-up door comes down, the human gets out of the driver's door
  (it opens and shuts), up go the falcon doors, he hops out, they walk back in, the door shuts and locks,
  the harness comes off: "Best ride ever, Moke!". **CAR + WINDOW = WIND IN MY EARS.** The human goes back to their day.
- While they're out the house stands still (the doorbell can't ring for an empty house).
- **FSD** says yes most of the time (85%), stands still for the harness, and adds occasional playful bark
  animations on the road. The automatic views run with FSD on or off.

### Dinner Helper (`KitchenBeg.ts`, owner-requested addition, 2026-09-27)
While the human chops carrots at the island (meal prep or the prep stage of dinner), stand within 1.15 m with an
empty mouth for 4 seconds. Leaving, running or carrying something clears that wait. The objective explains it,
then **Beg for a Carrot** appears on the normal interaction action. The Trick action also chooses this contextual
beg when ready. This is an explicit action: merely waiting never grants food.

Moke begs; the knife is put away, the human reaches to the board for a small carrot bite, crouches and offers it.
If Moke stays nearby with an empty mouth, he is fed automatically and learns **BEG + KITCHEN = FOOD**. If he
wanders off, the human leaves one bite on reachable floor by the island, with **Eat Carrot**. Uneaten food clears
after 60 seconds, and Sock Heist cancels it. One consumption earns one discovery; repeated input cannot duplicate
food or rewards. A 35-second cooldown and another wait/explicit beg permit repeat play during later prep (or a
long enough remaining prep session). The human returns to chopping afterwards. Tuning for both new moments:
`config/homeActivities.ts`; no new device-specific input or dependencies.

### Begging at Dinner (`DinnerBeg.ts`, owner request, 2026-09-28)
While the human sits eating dinner at the dining table, stand still on the floor beside their chair (either side, or
under the table by their knees; not behind it, not on the table) with an empty mouth for 1.5 seconds. **Sit & Beg**
appears on the interaction action (the Trick action also begs once it's ready). Moke sits up and begs. The human says
**"Moke… no begging at the table."**, looks at him, sighs, and gives in: **"Oh, alright. Just one bite."** Without getting
up, they pick a meatball off their plate with the hand on his side (the new seated `share` pose) and hold it down to
his nose. Moke begs again for it and eats it, and learns **BEGGING = FOOD** ("Begging = FOOD! I knew it!"). Then they carry
on eating: the routine resumes on the same seat, with no getting up and sitting down again (`HumanActivityController.stayPut`
and the still-seated resume). If he wanders off before taking it: "Suit yourself. More for me!", and the meatball goes
back. Sock Heist cancels it. A 45-second cooldown. Tuning: `HOME_ACTIVITIES.dinner` in `config/homeActivities.ts`.
A beg an activity asks for no longer sets off a Treat Hunt as the activity ends: Treat Hunt only counts a trick that
started while the human was free to watch it (this also fixes the same slip after the kitchen carrot).

### Pillow Mischief (`PillowDig.ts`, owner-requested addition, 2026-09-27)
On any of the three pillow-bearing sofas, with feet planted, mouth empty and not napping, use **Dig & Toss
Pillows** (E / controller A / touch paw). Moke digs with alternating front paws for 2.2 seconds, then tosses
that sofa's three existing throw pillows onto the floor. He learns **PILLOWS = FUN TO MOVE** and declares
"Pillows are fun to move!" The human says **"Moke don't mess up the pillows!"**, walks to each pillow, bends to
pick it up, carries it back, and puts it on the sofa. Other sofas stay untouched. After cleanup and an eight-second
cooldown, another explicit dig is possible. Held input cannot duplicate pillows or queue multiple cleanups.
The throw pillows alone are movable meshes (`world/CouchPillows.ts`); all other scenery remains merged.
The long L-shaped sectional has three visible throw pillows in front of its back cushions, including one at
the chaise; digging from either its long seat or chaise tosses those same pillows, and cleanup restores them.
Short toss/return arcs use game time and pause correctly. Cancellation/reset restores the original pillows and
releases the digging pose; Sock Heist retains priority. Existing back-cushion collisions and jump limits remain.

### Moke, Get Down (`TableManners.ts`, owner-requested addition, 2026-09-27)
Landing on either coffee table automatically borrows the human when they're free. They come to a walkable
table edge, say **"Moke, get down!"**, look irritated and stand with both hands on their hips. While Moke stays
there, they repeat that reminder and gentle variations every 4–5 seconds, with their eyes on him. They keep
watching until Moke jumps or walks off; hopping in place does not satisfy it. Moke's movement is never forced or
locked by the scolding. The human says "Thank you, Moke." and resumes their saved routine. Landing on a table
again can start another response after a short cooldown. Walking underneath or flying past a table does not
trigger it. The dining table is also described but remains above the existing absolute jump-height cap.
Unreachable approaches time out without trapping the human; heist interruptions and reset clear the role safely.
Furniture/timing/pose tuning: `config/mischief.ts`; no new keys, assets or dependencies.

### Bathroom Paper Mischief (`ToiletPaperMischief.ts`, owner-requested addition, 2026-09-27)
The first hallway's left wall, heading toward the kitchen, now opens into a compact bathroom. Its door starts
slightly ajar and swings open when Moke approaches from the hall. Inside are a vanity/sink, mirror, toilet and a
wall-mounted paper-roll holder to the toilet's right. With an empty mouth, Moke can use **Pull Toilet Paper** (the
normal E / controller A / touch-paw interaction). He moves to the loose end, lowers his head and takes it in his
mouth. Normal movement then resumes: back him through the doorway and pull the sheet down the hall. The paper
follows his actual route and remains attached to his animated mouth until he has traveled far enough outside the
bathroom. Only then does the human walk to the trail, say **"No, Moke! Don't make a mess!"**, and gather it up before
returning to their routine. Moke learns **TOILET PAPER = FUN + ATTENTION** after cleanup. The door returns to ajar
when Moke leaves and opens again when he approaches, so the sequence can be repeated after cooldown. Spam cannot
make duplicate trails or rewards. Heist interruption/reset, an unreachable approach, or an unavailable human
timeout clear loose paper safely. The panel is a visual proximity door, not a physics blocker; the surrounding
doorway and fixtures have colliders, and navigation tests confirm dog and human access in both directions.

## Moke's bowls and the refill errand
His bowls in the family room (by the hearth) start full: kibble in the blue slow feeder, water in the steel bowl
(`world/DogBowls.ts`; the bowls themselves are part of the house). At a full bowl Moke gets **Eat** or **Drink**: he
stays put, nose in the bowl (chewing, or lapping), and it drains over that time. Once a bowl is empty the human comes
to refill it (`human/activities/BowlRefill.ts`): 3 s later, as soon as they're free (not during the heist, another
errand or a pat), it borrows them from the routine like a dog activity's role: walk to the kitchen (the counter for
kibble, the island sink for water), get it (a scoop, a jug), carry it over, kneel and pour ("There you go, Moke."), then
back to what they were doing. Both empty: one trip after the other. Taken off it by the heist, they come back to it.
Tuning: `BOWL_REFILL` in `config/activities.ts`.

## Interruptions: ACTIVITY → MOKE → RESPONSE → (a dog activity) → RESUME
Reactions (a look, a pat…) only pause the activity's clock. A dog activity or the heist saves the activity and time
left; afterwards the routine walks back and carries on, or picks something new if too much time has passed.

### Watch the Game (`WatchTheGame.ts`, owner request, 2026-09-29; the easter egg)
Now and then (first 90–240 s into a session, then every 6–12 minutes: `TV.special` in `config/world.ts`) the **World
Series** cuts in on all three TVs at once: a green LIVE in the corner, every TV on the same moment of the same
broadcast (`world/tv/WorldSeries.ts`, 27 s). The San Diego Padres trail the Los Angeles Dodgers 5–4, bottom of the
ninth, two out, a runner on first; the batter hits a walk-off home run, both runners come home, the champions
celebrate, the trophy; then each TV goes back to the show it was on.

While it's on, stand in front of any TV (0.6–3.6 m away, within about 63° of straight on; not carrying anything, not
napping) and **Watch the Game** appears. Moke sits down facing the screen and watches ("Watching the World Series…
come on, Padres!"). At the home run he jumps up on his hind legs and spins round for joy, barks, and says **"HOME RUN!
GO PADRES!"**. Moving him stops watching; so does the broadcast ending before the home run (he tuned in late). No
human needed, and it doesn't pause the human's routine. Tuning: `HOME_ACTIVITIES.watchGame` in
`config/homeActivities.ts`. No Dog Logic entry.

### Watch TV (`WatchTv.ts`, owner request, 2026-10-05, Phase 5)
When Moke is **stopped, close in front of a TV and facing it** (0.6–2.1 m away, within about 43° of straight on, his
nose within about 34° of the screen, nothing in his mouth, not napping: `HOME_ACTIVITIES.watchTv`; owner, 2026-10-05,
it used to show from too far round), **Watch TV** appears. Moke sits facing the screen and the camera eases into
a close-up of that real TV, exactly as for the Padres game (`camera/TvCloseUp.ts`, the TV drawn sharper while it's
close up), showing whatever's on it right then; it eases back out when he's done (owner, 2026-10-05: the same
transition as the ballgame, instead of a drawn full-screen picture). The show's name and channel are at the top and "Press any button to stop watching" (on touch: "Tap to stop watching").
**Any key or controller button, a stick push, a click or a tap** ends it, and that press does nothing else
(`InputState.wasAnyPressed`). Pausing ends it too. The shows keep their own clocks, so it's whatever's on; during the
World Series special it's Watch the Game instead (with its own close-up). No human needed; FSD does it now and then
(the `tv` routine: watches 8–14 s, then presses a button).

### Liam's Obstacle Course (`ObstacleCourse.ts`, `CourseReward.ts`; owner request, 2026-10-04, Phase 5)
A tribute to Liam's feedback. Out through the gym's open slider, behind the patio furniture, is a small loop on the
lawn (`HOME_REFERENCE.md`). Near it, the HUD says **"Liam's Obstacle Course! Start at the arch."** A paved path leads
there from the patio (straight out, then curving right onto the lane), a START arrow on the lane and the arch's
banner ("Liam's Obstacle Course · START AND FINISH") show where: through the arch (heading away from the house) starts a run, and the HUD walks him through it:
1. **Jump the hurdles! (0/2):** a hurdle counts when he crosses it in the air (or with his feet up); he can't trot
   through them, and going round them doesn't count.
2. **Weave in and out of the poles! (0/5):** each pole passed on the other side from the last; the same side twice
   ("Oops! In and out, one pole at a time.") starts the weave again.
3. **Run up and over the hill!:** up onto its top, and down the far side.
4. **Back through the arch to finish!**

**One-press help** (`CourseAssist.ts`, owner request 2026-10-05): during a run, from about 2.8 m before the next
hurdle the prompt reads **Jump Hurdle**, and at the weave poles **Weave Pole n/5**. One press of the paw (E, the
paw on touch, A on a controller) and Moke does just that obstacle: back to a run-up spot if he's too close or off
to the side, then a run and a hop; or round the pole on the side the rules want (the first on the outside, then the
other side from the last). The course's own rules score it, exactly as if the player had done it. Moving takes over
at once, and doing them by hand still works. Not offered while FSD drives (it does the course its own way). The hill
and the finish are his to run.

Stations count in order and only going forward; nothing fails, so it's always "keep going". Going back indoors
calls off a run. Finishing: **fireworks over the whole screen and "Moke is tired!"** with the time it took
(`ui/Fireworks.ts`, the `fireworks` sound), Moke hops for joy and says "Phew! I did Liam's course!". Each hurdle and
pole gets a little click; the start a whoosh.

**The reward** (`CourseReward`, a dog activity that borrows the human): the human goes and waits just inside the
open slider holding out a **hamburger patty** ("Moke! Look what I made you!"). While he's still outside the HUD says
"Head back inside: someone is waiting with something good…". When he comes in and up to them they kneel and give it
("You did it! A hamburger patty for my champion!"); he eats it: "Obstacle course + hamburger = best day ever!". If he
stays out two minutes it goes down on the floor there for him; the Sock Heist borrowing the human calls it off and it
waits for later (he's owed it until he's had it). Run it again for another. Tuning: `config/obstacleCourse.ts`. No
Dog Logic entry.

FSD runs the course too (the `course` routine: the same moves as a player, then the `patty` routine to collect: as
soon as the human is on the way with it, he stays at their side, about 0.8 m, until he's had it). At the front door
FSD barks, steps into the corner beside it out of the human's way, and waits there until the package is in.

## Tests
`activities/ObstacleCourse.test.ts` (the rules: a whole lap, the HUD lines, going round the hurdles, weaving the
same side, going backwards, going indoors), `world/Backyard.test.ts` (Rapier: out through the slider to the course,
held in by the hedges, fence and house, a hurdle stops a trot but a hop clears it, the hill, a whole lap scored by
the rules), `DogActivities.test.ts` → "The obstacle course's reward" (the real human walks to the doors, waits,
feeds him once he's in; the floor fallback; the Sock Heist), `FullSelfDog.house.test.ts` (FSD out through the
slider and round the course),
`world/tv/TvChannels.test.ts` (every show and the whole broadcast drawn against a checking stand-in canvas; three
different shows, swaps, pausing; the special broadcast in sync on all three TVs, its home run once per broadcast at
`HOME_RUN_AT`, back to each TV's own show, the next one on schedule), `activities/WatchTheGame.test.ts` (offered only
during the special and only in front of a TV; every TV; the celebration once; stopping when moved or when it ends;
again next time; with the real TVs, one celebration at the home run),
`human/activities/HumanActivityController.test.ts` (a 20-minute simulated day in the whole house: all seven major
household activities, variety, rooms, sitting, no stuck, no give-ups; four more 20-minute days with Moke barking every
45 s: no give-ups, never stuck, hands empty between activities, no repeats, at most three things running in one seat,
dinner only after cooking, barks answered; cooking → dinner; cooldowns and location; resume; Moke in the seat;
invalid interaction-point recovery), `human/activities/HumanReactions.test.ts` (not a security camera; attention
weights; walking over to pet),
`activities/DogActivities.test.ts` (the lifecycle; Dog Logic; nap judging and timing; a full Treat Hunt in the
house, its hints and cancellation before and after hiding; Sock Heist priority; queued-reaction cleanup; Make Human
Play from asking to a real thrown ball, keep-away, and repeatable rope tug contests with automatic growls and a
guaranteed Moke win),
`world/Home.test.ts` (every nap and hiding spot reachable).
