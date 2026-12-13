# AGENTS.md — I'M DOG?

Shared, tool-independent instructions for every coding agent working in this repo (OpenAI Codex, Claude Code, others).
**The repository and its docs are the source of truth, not any agent's chat history.**

## Project
- **I'M DOG?** (keep the exact capitalization, apostrophe and question mark): a browser-based, stylized 3D
  third-person game about **Moke**, a real white Maltipoo. Cozy, funny, family friendly. No combat, no death.
- **Phase 1 is complete:** the first playable technical prototype (one living room), Milestones 1–10, closed by the
  owner on 2026-09-24 and tagged `phase-1-complete`. Scope and history: `docs/PHASE_1.md`.
- **Phase 2 is complete:** "Make Moke actually Moke", the Moke character foundation, closed by the owner on
  2026-09-24 and tagged `phase-2-complete`. Scope and history: `docs/PHASE_2.md`. It delivered the `moke.glb` path,
  animation blending, personality and attention, carrying, one authoritative scale (`MOKE_CHARACTER`) and the
  fallback.
- **Carried forward, not done: the final `moke.glb`.** A rigged, animated model built to `docs/MOKE_3D_SPEC.md` and
  installed per `docs/MOKE_INTEGRATION.md`. The game still shows the procedural `ToonMokeVisual` stand-in; don't
  call it the finished Moke.
- **Phase 3 is complete:** "Sock Heist + Mobile Web Play", closed by the owner on 2026-09-25 and tagged
  `phase-3-complete`. Scope and history: `docs/PHASE_3.md`. It delivered Sock Heist (one placeholder human, the
  treat trade, SOCK = TREAT), touch/mobile web play (the paw menu), jumping, phone audio fixes and background music.
  Real-device coverage is the owner's own phone playtest (device and browser not recorded): don't claim broader
  mobile testing. Details: `docs/SOCK_HEIST.md`, `docs/MOBILE.md`.
- **Phase 4 is complete:** "Moke's Home & Family Life", closed by the owner on 2026-09-28 and tagged
  `phase-4-complete`. Scope and history: `docs/PHASE_4.md`. It delivered the whole home
  (living room, kitchen, family room, dining room, and the home gym with its backyard view), a stylized human with a
  daily routine, Moke ↔ human interaction, Treat Hunt, Perfect Nap, Make Human Play, household moments (the doorbell,
  kitchen begging, pillows, table manners, toilet paper, Malibu the bird, the squeaky fish) and Dog Logic. The owner
  played it on the desktop and on their phone (the live site), tested it and approved it; the phone and browser
  weren't recorded, so don't claim broader mobile testing or measured phone performance.
  Details: `docs/HOME_REFERENCE.md`, `docs/HUMAN_SYSTEM.md`, `docs/ACTIVITIES.md`, `docs/DOG_LOGIC.md`.
- **Phase 5 is complete:** "FSD, Full Self Dog", closed by the owner on 2026-10-16 and tagged `phase-5-complete`.
  Scope and history: `docs/PHASE_5.md`. It delivered **FSD**, an autopilot that plays the dog through the house and
  its activities at random, including watching the Padres game with the camera zoomed in on the TV (D27); **the
  backyard with Liam's Obstacle Course** (one slider open, the contained yard, a fireworks "Moke is tired!" finish, a
  hamburger patty reward indoors; D28); Watch TV full screen with a fourth show; and **three playable dogs, Moke,
  Dougie and Nori** (D29), chosen on a "Choose Your Dog" screen after PLAY. The owner played the published game and
  asked for the fixes listed there; the device and browser weren't recorded, so don't claim phone testing.
- **Phase 6 is in progress:** "A Day with Moke", approved by the owner on 2026-10-16. Scope, milestones and the
  owner's answers: `docs/PHASE_6.md` (D30–D34): Halloween, photo mode, a day in the life, the Garage and a car ride to
  Torrey Pines (6.1 Halloween is done; the owner moved 6.4 the Garage and 6.5 the ride ahead of 6.2 and 6.3). The owner
  also added Christmas (D38): holiday costumes and Santa's sleigh, 1 – 26 December. Add or change milestones only as the owner approves them. Don't add
  more humans, more rooms, outdoors beyond the backyard, more dogs or another mini-game without the owner's approval.
  The owner added one (D35): **the household woman**, who lives here instead of the man on about half the visits
  (random but even, `src/human/household.ts`). Gameplay never branches on which of them it is, and lines about the
  human stay gender-neutral.
  Also carried over: `docs/PHASE_5.md` → "Carried forward", and the Known Issues in `docs/CURRENT_STATE.md`.
- **Current handoff:** `docs/CURRENT_STATE.md`.
- **Philosophy.** When in doubt, ask "does this make it more fun to be Moke?"
  - FUN > FEATURES
  - RESPONSIVENESS > COMPLEXITY
  - PERSONALITY > TECHNOLOGY
  - SMALL AND POLISHED > LARGE AND UNFINISHED
  - PLAYABLE > PERFECT

## Technology (what exists today)
- TypeScript (strict), three.js (WebGL 2), Vite, and HTML/CSS/DOM overlays for all UI. No UI framework.
- Rapier (`@dimforge/rapier3d-compat`) for physics and collision, lazy-loaded.
- Vitest for unit tests. Runtime dependencies are only `three`, Rapier and the self-hosted Fredoka font. Node 22.12+.
- Gameplay has no backend or player accounts. The build is a static site with relative paths; the public
  www.im-dog.com host also has a narrowly scoped Cloudflare Worker for feedback and anonymous usage counts
  (D22–D26, `docs/FEEDBACK.md`). Never put its credentials in the game bundle.
- Do not migrate to React, React Three Fiber, Unity, Unreal, Godot or any other framework or engine without explicit owner approval.

## Shared workflow
- Claude Code and Codex work **sequentially**, never at the same time on overlapping files.
- Another agent may have changed the repo since you last saw it. Start with `git status`, the recent `git log`,
  and `docs/CURRENT_STATE.md`. Don't rely on memory of a previous session.
- The repository is **public**, and every push to `main` publishes the game to https://christopher-013.github.io/im-dog/ (GitHub Actions)
  and to **https://www.im-dog.com** (the live site, which im-dog.com redirects to: the Workers in `wrangler.jsonc` and
  `wrangler.apex.jsonc`, deployed by `.github/workflows/deploy-cloudflare.yml` once its `CLOUDFLARE_API_TOKEN` secret
  exists; D23, D26, `docs/FEEDBACK.md`).
  Never put a secret in a Wrangler config or anywhere in the repo.
  Only push to `main` when the owner asks, and never commit anything private (the Moke photos stay git-ignored).

## Development rules
- Respect the current milestone. Don't expand scope without owner approval.
- Prefer simple, maintainable solutions. Avoid unnecessary dependencies.
- Don't silently change architectural decisions. Check `docs/DECISIONS.md`, propose any change, and record it once the owner approves.
- Keep Moke's visual model separate from controller and gameplay logic. Gameplay, camera, interactions and
  physics must never depend on the mesh, so `moke.glb` can replace the toon visual without rewrites. Carrying
  uses only `visual.attachments.mouth`. Moke's size lives only in `MOKE_CHARACTER.size` (D14). The same goes for the
  Sock Heist human: `HumanBrain` and `HumanController` never touch `ToonHumanVisual` (D16).
- Every playable dog shares all gameplay (D29): the controller, body, animation state, activities and FSD are one.
  What differs per dog (name, look, saved Dog Logic key) lives only in `src/config/dogs.ts` and
  `src/config/dogLooks.ts`. Player-facing lines are written for Moke and go through `dogText()` (via `UIManager`), so
  they name the dog being played and use their pronouns (Nori is a girl: "he/his/himself/good boy" become
  "she/her/herself/good girl"); don't hard-code a dog's name in a new HUD path that bypasses it, and in those lines keep
  he/him/his/boy for the dog only, never the human. Moke's
  appearance and his save key (`imdog.dogLogic`) must not change.
- Every input device (keyboard/mouse, controller, touch) feeds the same `InputState` actions; gameplay never
  branches on the device (D15). Don't detect phones by user-agent.
- Gameplay reads input *actions* from `src/config/input.ts`, never raw keys. Tunable numbers belong in `src/config/`.
- Never claim something was tested unless it actually was. Say what wasn't verified.
- Fix failures caused by the requested work before declaring completion.
- Preserve existing user changes: inspect `git status` and the diff before editing overlapping files, and never
  discard someone else's work. Don't commit or push unless the owner asks.
- Use the repository docs relevant to the task. You don't need to read every document for a minor edit.
  - `docs/ARCHITECTURE.md`: system boundaries.
  - `docs/DECISIONS.md`: established decisions.
  - `docs/PHASE_1.md`: milestone scope.
  - `docs/PHASE_1_SPEC.md`: detailed requirements for Milestones 5–10.
  - `docs/PHASE_2.md`: Phase 2 scope and status.
  - `docs/PHASE_3.md`: Phase 3 scope, history and what's carried forward; `docs/SOCK_HEIST.md` (the mini-game, the human) and
    `docs/MOBILE.md` (touch, quality, PWA, phone testing).
  - `docs/PHASE_4.md`: Phase 4 scope, history and what's carried forward; `docs/HOME_REFERENCE.md` (the game's house),
    `docs/HUMAN_SYSTEM.md` (the human's layers), `docs/ACTIVITIES.md` (daily life and dog activities),
    `docs/DOG_LOGIC.md`.
  - `docs/PHASE_5.md`: Phase 5 scope, history and what's carried forward (FSD, the backyard, the playable dogs).
  - `docs/MOKE_CHARACTER_REFERENCE.md`: character work.
  - `docs/MOKE_3D_SPEC.md` and `docs/MOKE_INTEGRATION.md`: the final `moke.glb` and how it plugs in.
  - `docs/ASSETS.md`: licence log. Record every external asset here. Original, CC0 or properly licensed only; never purchase anything.
- The title's visual identity is original. Never copy I'M DONUT? branding.

## Private references (Moke and the home)
`reference/moke/` contains **private development photographs** of the real Moke, and (since Phase 4)
`reference/home/` other private reference photos (D18). They're git-ignored (only each folder's README is tracked), so a
fresh clone won't include them. Never:
- move or copy them into `public/`, or import them from code;
- include them in production builds;
- upload or transmit them externally;
- modify or delete the originals;
- use them as textures (the rooms are modelled and textured in code);
- commit them unless the owner explicitly approves it.

Guards are already in place: `.gitignore`, a Vite plugin that fails the build on any import from `reference/`,
the dev server's `fs.deny`, and `scripts/verify-dist.mjs` after every build. Don't weaken them.

## Verification
These are the only scripts that exist (`package.json`):

| Purpose | Command |
|---|---|
| Development server | `npm run dev` (http://localhost:5173) |
| Development server on the local network (phone testing, opt-in) | `npm run dev:lan` (Vite `--host`; trusted Wi-Fi only, see `docs/MOBILE.md`) |
| Type checking | `npm run typecheck` (strict `tsc` for the app and `vite.config.ts`) |
| Tests | `npm test` (Vitest, `src/**/*.test.ts`; `npm run test:watch` for watch mode) |
| Production build | `npm run build` (type check + `vite build` with the generated service worker + private-photo leak check) |
| Serve the build | `npm run preview` (http://localhost:4173) |

No linter or formatter is configured. For visual or interactive changes, also run the game in a browser and check the console.

## Handoff
After significant implementation work:
1. Run the relevant validation commands.
2. Update `docs/CURRENT_STATE.md`.
3. Update `docs/DECISIONS.md` only when a meaningful decision changes.
4. Report the files you changed.
5. Report the verification you actually performed.
6. Leave the repository coherent for the next developer.
