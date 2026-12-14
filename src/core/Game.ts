import { Color, Frustum, Matrix4, PerspectiveCamera, Quaternion, Scene, Sphere, Vector3, type Object3D } from 'three';
import { MoveBasis } from '../camera/MoveBasis';
import { ThirdPersonCamera, type CameraInput, type CameraTarget } from '../camera/ThirdPersonCamera';
import { AudioManager } from '../audio/AudioManager';
import { ASSET_MANIFEST, MOKE_MODEL_AVAILABLE } from '../config/assets';
import { MOKE_ATTENTION } from '../config/attention';
import { CAMERA, TV_CLOSE_UP } from '../config/camera';
import { FSD } from '../config/autopilot';
import { tvCloseUp } from '../camera/TvCloseUp';
import { damp, smoothstep } from '../utils/math';
import { CAMERA_LENS, RENDER } from '../config/engine';
import { HOLD_RELEASE_AFTER, MOKE_BODY } from '../config/movement';
import { QUALITY, type QualityLevel } from '../config/quality';
import { HUMAN } from '../config/human';
import { SNIFF } from '../config/senses';
import { SockHeistRuntime } from '../heist/SockHeistRuntime';
import { DogActivityDirector, DogLogicBook } from '../activities/DogActivityDirector';
import type { DogActivityContext } from '../activities/DogActivity';
import { MakeHumanPlay } from '../activities/MakeHumanPlay';
import { NAP_QUALITIES, PerfectNap, type NapReport } from '../activities/PerfectNap';
import { TreatHunt } from '../activities/TreatHunt';
import { DoorDelivery } from '../activities/DoorDelivery';
import { DinnerBeg } from '../activities/DinnerBeg';
import { WatchTheGame } from '../activities/WatchTheGame';
import { WatchTv } from '../activities/WatchTv';
import { FsdPathView } from '../autopilot/FsdPathView';
import { FullSelfDog, type FsdCommand, type FsdPress, type FsdWorld } from '../autopilot/FullSelfDog';
import { MOUSE, type Action } from '../config/input';
import { MISCHIEF_TABLES, PILLOW_SOFAS } from '../config/mischief';
import { HOME_ACTIVITIES } from '../config/homeActivities';
import { SITE, USAGE } from '../config/site';
import { pinger, UsageCounter } from './UsageCounter';
import { KitchenBeg } from '../activities/KitchenBeg';
import { CourseReward } from '../activities/CourseReward';
import { CourseAssist } from '../activities/CourseAssist';
import { ObstacleCourse } from '../activities/ObstacleCourse';
import { COURSE_REWARD, COURSE_RULES, COURSE_TEXT } from '../config/obstacleCourse';
import { PillowDig } from '../activities/PillowDig';
import { TableManners } from '../activities/TableManners';
import { ToiletPaperMischief } from '../activities/ToiletPaperMischief';
import { CouchPillows } from '../world/CouchPillows';
import { FrontDoor } from '../world/FrontDoor';
import { HalloweenDecor } from '../world/HalloweenDecor';
import { ChristmasDecor } from '../world/ChristmasDecor';
import { doorGlowWanted, GarageDoorGlow } from '../world/GarageDoorGlow';
import { GarageView } from '../world/GarageView';
import { nextRideCar } from '../world/cars';
import { RideOffer } from '../activities/RideOffer';
import { Harness } from '../player/Harness';
import { RideDirector } from '../ride/RideDirector';
import { RIDE } from '../config/ride';
import { DogCostume } from '../player/DogCostume';
import { activeSeason, christmasOn, halloweenOn, type Season } from '../config/seasons';
import { HALLOWEEN_VISIT } from '../config/halloween';
import { BathroomView } from '../world/Bathroom';
import { CONURE } from '../config/conure';
import { ConureView } from '../world/Conure';
import { CAGE } from '../world/home/gymAndYard';
import { BATHROOM, GYM } from '../world/home/layout';
import { BOWL_REFILL, MOKE_REACTIONS } from '../config/activities';
import { BATHROOM_ACTIVITY } from '../config/bathroom';
import { CHEW } from '../config/props';
import { MOKE_ANIMATION } from '../config/animation';
import { DOG_ACTIVITIES } from '../config/dogActivities';
import { dogLogicEntry } from '../config/dogLogic';
import { HEIST } from '../config/heist';
import { DogLogicMemory } from '../heist/DogLogic';
import { Treat } from '../heist/Treat';
import { BowlRefill } from '../human/activities/BowlRefill';
import { HumanActivityController } from '../human/activities/HumanActivityController';
import { HumanReactions } from '../human/activities/HumanReactions';
import { HOUSEHOLD, pickHousehold, type HouseholdId } from '../human/household';
import { NavGrid } from '../human/NavGrid';
import { DogBowls, type BowlKind } from '../world/DogBowls';
import { BOWLS, placeById, TV_SCREENS, type TvScreenSpot } from '../world/home/places';
import { HouseholdEffects } from '../world/HouseholdEffects';
import { InteractionSystem } from '../interactions/InteractionSystem';
import { PickupSystem } from '../interactions/PickupSystem';
import { RestSystem } from '../interactions/RestSystem';
import { REST } from '../config/interaction';
import { CharacterBody } from '../physics/CharacterBody';
import { PhysicsWorld } from '../physics/PhysicsWorld';
import type { Vec3Like } from '../physics/CharacterBody';
import { BarkTimer, barkOrGrowl } from '../player/Bark';
import { RideExcitement } from '../ride/RideExcitement';
import type { MoveIntent } from '../player/Locomotion';
import { Moke } from '../player/Moke';
import { pickTrick, type Trick } from '../player/Tricks';
import { MokeController } from '../player/MokeController';
import { AttentionSystem, type AttentionKind, type AttentionObserver } from '../player/AttentionSystem';
import { createDogVisual, type MokeVisualChoice } from '../player/MokeVisual';
import { DogPreview } from '../player/DogPreview';
import { Announcer } from '../audio/Announcer';
import { ANNOUNCER, DOG_SELECT } from '../config/dogSelect';
import { costumeFor, DEFAULT_DOG, DOGS, dogById, type DogProfile } from '../config/dogs';
import { DogSelection } from './DogSelection';
import type { Prop } from '../props/Prop';
import { createRoomProps } from '../props/roomProps';
import { createRoomScents } from '../senses/roomScents';
import { ScentSystem } from '../senses/ScentSystem';
import { ScentWisps } from '../senses/ScentWisps';
import { DebugPanel, FrameStats, type DebugValues } from '../ui/DebugPanel';
import { actionGlyph, controlsSummary } from '../ui/ControlGlyphs';
import type { UIManager } from '../ui/UIManager';
import { Home } from '../world/Home';
import { applySoftEnvironment, RoomLighting } from '../world/RoomLighting';
import { AssetManager } from './AssetManager';
import { GameEvents } from './GameEvents';
import { FixedStep, GameLoop } from './GameLoop';
import { GameRenderer } from './GameRenderer';
import { InputManager } from './InputManager';
import { menuCommand } from './MenuInput';
import { AdaptiveResolution, pickQuality } from './Quality';
import type { Vec2Like } from './InputState';
import { applySettings, loadSettings, saveSettings, type PlayerSettings } from './PlayerSettings';

export type GameState = 'loading' | 'menu' | 'select' | 'playing' | 'paused';

/** The player has asked for less motion (the Choose Your Dog stage keeps still; CSS calms the rest). */
function reducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** What Moke says when he plays with Malibu again. */
const MALIBU_LINES = ['Hi Malibu!', 'Play, Malibu, play!', 'My bird friend!', 'Malibu! Malibu!'] as const;

/**
 * Top-level orchestrator: owns the renderer, scene, input, physics, UI and the game state
 * machine (loading → menu ⇄ select (Choose Your Dog) → playing ⇄ paused), and runs the frame:
 *
 *   input.beginFrame → global keys → fixed steps (Moke + physics) → Moke visuals → camera → render → debug
 */
export class Game {
  private state: GameState = 'loading';
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(CAMERA.fov, 1, CAMERA_LENS.near, CAMERA_LENS.far);
  private readonly gfx: GameRenderer;
  /** Graphics preset: HIGH on desktop, lower on phones and tablets (see config/quality.ts). */
  private readonly quality: QualityLevel;
  private readonly resolution: AdaptiveResolution;
  private readonly input: InputManager;
  private readonly assets = new AssetManager();
  private readonly debug: DebugPanel;
  private readonly loop: GameLoop;
  private readonly fixedStep = new FixedStep();
  private readonly frameStats = new FrameStats();
  /** The whole house: living room, hall bathroom, kitchen, family room and dining room. */
  private readonly room = new Home();
  private readonly followCamera: ThirdPersonCamera;
  private readonly moveBasis = new MoveBasis();
  private readonly interactions = new InteractionSystem(undefined, (o, d, max) =>
    this.physics?.rayDistance(o, d, max) ?? max,
  );
  private readonly scent = new ScentSystem();
  private readonly attention = new AttentionSystem();
  /** Where Moke is and how he's moving, for the attention system. Reused every frame (no allocation). */
  private readonly observer: { -readonly [K in keyof AttentionObserver]: AttentionObserver[K] } = {
    position: { x: 0, y: 0, z: 0 },
    heading: 0,
    speed: 0,
  };
  private visualChoice: MokeVisualChoice | null = null;
  /**
   * The dog being played (D29): their look on the one dog body, their name in every line, their own Dog Logic.
   * The last one chosen on this browser until Choose Your Dog says otherwise.
   */
  private dog: DogProfile = dogById(DEFAULT_DOG);
  /** Choose Your Dog, while it's up: who's highlighted, and the 3D stage. Null otherwise (nothing left behind). */
  private selection: DogSelection | null = null;
  private preview: DogPreview | null = null;
  private readonly announcer = new Announcer();
  private readonly wisps = new ScentWisps();
  private readonly barkTimer = new BarkTimer();
  private readonly rideExcitement = new RideExcitement();
  private readonly audio = new AudioManager();
  private readonly nose = new Vector3();
  private readonly screenPoint = new Vector3();
  private barkedThisFrame = false;
  private growledThisFrame = false;
  private lastTrick: Trick | null = null;
  private physics: PhysicsWorld | null = null;
  private moke: Moke | null = null;
  private props: Prop[] = [];
  private pickup: PickupSystem<Prop> | null = null;
  /** 1 just after a bite on the squeaky fish, springing back to 0; and the part of the toy that squashes. */
  private fishSquish = 0;
  private fishBody: Object3D | null = null;
  private readonly rest: RestSystem;
  /** Gameplay events (Sock Heist publishes; UI, audio and the heist listen). */
  private readonly events = new GameEvents();
  private heist: SockHeistRuntime | null = null;
  /** The human's daily life around the house (Phase 4), and how they respond to Moke. */
  private readonly routine: HumanActivityController;
  private readonly reactions = new HumanReactions();
  /** The TV glow, the cooking pot, dinner on the table. */
  private readonly household = new HouseholdEffects();
  /** What's in his bowls, and the human's errand to refill them. */
  private readonly bowls = new DogBowls(BOWLS);
  private bowlRefill: BowlRefill | null = null;
  /** Where he stands to eat or drink from the bowl he's at (stepped into while he does), or null. */
  private bowlSpot: { target: Vec3Like; heading: number } | null = null;
  /** Sounds due a little later in game time (the crunches of a meal), so pausing pauses them too. */
  private readonly laterSounds: { at: number; name: 'crunch' | 'lap' }[] = [];
  private gameTime = 0;
  /** Dog Logic: what Moke has learned (remembered in this browser), and the moments he learns it. */
  private readonly dogLogic: DogLogicBook;
  private readonly logicMemory = new DogLogicMemory();
  /** Treat Hunt, Perfect Nap, Make Human Play. */
  private director: DogActivityDirector | null = null;
  private readonly huntTreat = new Treat('hunt', DOG_ACTIVITIES.treatHunt.scentRadius);
  private readonly kitchenTreat = new Treat('kitchen', 3, 'carrot');
  /** A meatball off the human's dinner plate (begging at the dining table). */
  private readonly dinnerTreat = new Treat('dinner', 2, 'meatball');
  /** Liam's Obstacle Course (Phase 5): its rules; then a hamburger patty waiting indoors (CourseReward). */
  private readonly course = new ObstacleCourse({
    onStart: () => this.audio.play('whoosh'),
    onObstacle: () => this.audio.play('pickup'),
    onComplete: (seconds) => this.completeCourse(seconds),
  });
  /** One-press help with each hurdle and weave pole (not while FSD drives: it does the course its own way). */
  private readonly courseAssist = new CourseAssist(this.course, () => this.fsdOn);
  private readonly pattyTreat = new Treat('patty', 4, 'patty');
  private courseReward: CourseReward | null = null;
  private readonly frontDoor = new FrontDoor();
  /** Halloween (Phase 6, D30): on by the calendar or the pause screen's choice; the decorations and the dog's costume. */
  private halloween = false;
  /** Christmas (D38): on by the calendar (1 – 26 Dec) or the pause screen's choice; costumes, and the sleigh rides. */
  private christmas = false;
  /** The holiday the dogs dress up for now, if any (Christmas wins if both are on). */
  private season: Season | null = null;
  private settings: PlayerSettings = loadSettings();
  private readonly halloweenDecor = new HalloweenDecor();
  private readonly christmasDecor = new ChristmasDecor();
  /** The Garage's door, roll-up door and the family car (Phase 6, D32). */
  // The car for each ride; at Christmas, Santa's sleigh takes its turn among them (D38).
  private readonly garage = new GarageView(() => nextRideCar(this.christmas));
  /** The Garage door's blue pulse when he's near it or looking at it and a ride can be had (Phase 6). */
  private readonly garageGlow = new GarageDoorGlow();
  /** Going for a ride (Phase 6, D33): the human's offer and the leash walk; then the ride itself (the cinematic, the drive). */
  private rideOffer: RideOffer | null = null;
  private ride: RideDirector | null = null;
  private harness: Harness | null = null;
  private readonly heelSpot = { x: 0, y: 0, z: 0 };
  /** Seconds left looking at the Garage door after requesting a drive. */
  private garageLook = 0;
  /** Waiting for the human after Go On A Drive: the stick's been let go, so a fresh push means he's off (never mind). */
  private rideWalkAway = false;
  private readonly rideStick = { x: 0, y: 0 };
  private costume: DogCostume | null = null;
  /** Halloween: the pumpkin biscuit the human brings him after the trick-or-treaters. */
  private readonly biscuitTreat = new Treat('pumpkin', 3, 'pumpkin');
  private readonly bathroom = new BathroomView();
  /** Malibu, the conure in its cage in the gym: scenery with a life of its own, and Moke's friend to play with. */
  private readonly conure = new ConureView(GYM.cage, -Math.PI / 2);
  private delivery: DoorDelivery | null = null;
  private kitchenBeg: KitchenBeg | null = null;
  private dinnerBeg: DinnerBeg | null = null;
  private watchGame: WatchTheGame | null = null;
  /** Watch TV (Phase 5): any TV's show, close up like the ballgame, until any button. */
  private watchTv: WatchTv | null = null;
  /** FSD, Full Self Dog (Phase 5): the autopilot, whether it's driving, and this frame's command. */
  private fsd: FullSelfDog | null = null;
  private fsdOn = false;
  /** The rainbow path on the floor ahead of Moke while FSD drives. */
  private readonly fsdPath = new FsdPathView();
  private fsdCmd: FsdCommand | null = null;
  private fsdWorld: FsdWorld | null = null;
  /** The TV close-up while Moke watches the game: how far in (0..1), the screen, and scratch for the shot. */
  private closeUp = 0;
  private closeUpScreen: TvScreenSpot | null = null;
  private readonly closeUpPosition = new Vector3();
  private readonly closeUpLook = new Vector3();
  private readonly closeUpRotation = new Quaternion();
  private readonly closeUpMatrix = new Matrix4();
  private pillowDig: PillowDig | null = null;
  private tableManners: TableManners | null = null;
  private toiletPaper: ToiletPaperMischief | null = null;
  private pillows: CouchPillows | null = null;
  /** The human's walkable grid over the whole house. */
  private nav: NavGrid | null = null;
  /** Set by a bark or growl, read once by the dog activities in the next fixed step. */
  private barkForActivities = false;
  private nearStoveFor = 0;
  private wasAttending = false;
  private zzzIn = 0;

  private readonly lookDelta: Vec2Like = { x: 0, y: 0 };
  /** Which TVs the camera can see (TVs out of view skip their redraws: see TvChannels.inView). */
  private readonly view = { frustum: new Frustum(), matrix: new Matrix4(), sphere: new Sphere() };
  private readonly moveAxis: Vec2Like = { x: 0, y: 0 };
  private readonly moveIntent: MoveIntent = { x: 0, z: 0, walk: false, run: false };
  /** The anonymous player counter: only on im-dog.com, where the site Worker takes the pings (config/site.ts). */
  private readonly usage = typeof location !== 'undefined' && SITE.hosts.includes(location.hostname) ? new UsageCounter(pinger(USAGE.endpoint)) : null;
  private readonly stillIntent: MoveIntent = { x: 0, z: 0, walk: false, run: false };
  /** Seconds Moke has been held still while the player pushes to move (see HOLD_RELEASE_AFTER). */
  private heldAgainstInput = 0;
  private readonly cameraInput: CameraInput = { lookX: 0, lookY: 0, zoom: 0 };
  private readonly cameraTarget: CameraTarget = { position: new Vector3(), heading: 0, speed: 0, headroom: Infinity, rest: 0 };

  constructor(
    viewport: HTMLElement,
    private readonly ui: UIManager,
  ) {
    const params = new URLSearchParams(location.search);
    this.audio.sessionOverride = params.get('session');
    this.quality = pickQuality({
      forced: params.get('quality'),
      touchPrimary: matchMedia('(pointer: coarse)').matches && (navigator.maxTouchPoints ?? 0) > 0,
      memoryGB: (navigator as Navigator & { deviceMemory?: number }).deviceMemory,
      cores: navigator.hardwareConcurrency,
    });
    const quality = QUALITY[this.quality];
    this.resolution = new AdaptiveResolution(quality);
    this.gfx = new GameRenderer(viewport, quality);
    this.input = new InputManager(this.gfx.canvas, ui.touchRoot);
    this.debug = new DebugPanel(viewport.parentElement ?? document.body);
    this.loop = new GameLoop(this.gfx.renderer, this.frame);

    this.routine = new HumanActivityController(this.room.places, this.events);
    this.routine.startAnywhere = true;
    this.routine.reactions = this.reactions;
    this.reactions.say = (text, mood) => this.routine.say(text, mood);
    this.reactions.onPet = () => this.petted();
    this.logicMemory.switchTo(this.dog.logicKey);
    this.dogLogic = new DogLogicBook(this.logicMemory, this.events);
    // Somewhere to lie down all over the house: his bed, his blanket, the sofas, the hearth (Perfect Nap).
    const { dogBed, dogBedFront } = this.room.landmarks;
    this.rest = new RestSystem(
      this.interactions,
      this.room.napSpots.map((spot) => ({
        id: spot.id,
        position: spot.position,
        facing: spot.id === 'dogBed' ? Math.atan2(dogBedFront.x - dogBed.x, dogBedFront.z - dogBed.z) : spot.facing,
        label: spot.id === 'dogBed' ? 'Lie Down' : 'Nap Here',
      })),
    );

    this.scene.background = new Color(RENDER.background);
    this.scene.add(new RoomLighting(quality, { ...this.room.houseBounds, height: 2.7 }).object, this.room.object, this.wisps.object, this.household.object, this.bowls.object);
    this.events.on('DOG_LOGIC_DISCOVERED', ({ id, first }) => {
      this.ui.showDiscovery(first, HEIST.discoveryTime * 1000 - 250, dogLogicEntry(id));
      this.audio.play('discovery');
    });
    applySoftEnvironment(this.gfx.renderer, this.scene);
    this.followCamera = new ThirdPersonCamera(this.camera, this.updateCameraTarget());

    ui.setDog(this.dog);
    this.announcer.onSpeaking = (speaking) => this.audio.duckForVoice(speaking);
    this.announcer.onLineOver = () => this.audio.afterSpeech();
    this.audio.isSpeechBusy = () => this.announcer.busy;
    this.announcer.holdFor = () => this.audio.restarting;
    ui.bindDogSelect({
      onStep: (step) => this.stepDog(step),
      onPick: (index) => this.highlightDog(() => this.selection?.select(index) ?? false, true),
      onTap: (ndcX) => {
        const index = this.preview?.dogAt(ndcX) ?? -1;
        if (index >= 0) this.highlightDog(() => this.selection?.select(index) ?? false, true);
      },
      onBegin: () => this.beginWithDog(true),
      onCostume: () => this.ui.setCostumes(!this.settings.costumes),
    });
    ui.bind({
      onPlay: () => this.openDogSelect(),
      onResume: () => this.resume(),
      onFsd: () => this.setFsd(!this.fsdOn),
      onTvExit: () => this.watchTv?.stop(),
      onRideHome: () => {
        this.ride?.headHome();
        this.resume();
      },
      onRideView: () => this.ride?.nextView(),
    });
    const settings = this.settings;
    applySettings(settings);
    this.audio.setMusic(settings.music, settings.musicVolume);
    ui.bindSettings(settings, (changed) => {
      applySettings(changed);
      this.audio.setMusic(changed.music, changed.musicVolume);
      saveSettings(changed);
      this.settings = changed;
      this.applySeason();
    });
    this.applySeason();
    ui.setInputMode(this.input.mode);
    this.input.onModeChange = (mode) => {
      ui.setInputMode(mode);
      if (mode !== 'keyboard') ui.setPointerHint(false);
    };
    this.input.onPointerLockChange = (locked) => {
      if (!locked && this.state === 'playing') this.pause();
      this.ui.setPointerHint(this.state === 'playing' && !locked && this.input.mode === 'keyboard');
    };
    this.input.onPointerLockError = () => {
      if (this.state === 'playing' && this.input.mode === 'keyboard') this.ui.setPointerHint(true);
    };
    this.gfx.canvas.addEventListener('click', () => {
      if (this.state === 'playing' && !this.input.isPointerLocked) void this.input.requestPointerLock();
    });
    this.gfx.onContextLost = () => this.ui.showToast('Graphics hiccup. Trying to recover…', 6000);
    this.gfx.onContextRestored = () => {
      // The prefiltered environment was only ever on the GPU: without it the whole house comes back darker.
      applySoftEnvironment(this.gfx.renderer, this.scene);
      this.ui.showToast('Back!', 2000);
    };

    // Phones stop web audio by themselves (a call, the lock screen, switching apps), and only a user gesture may
    // start it again: every tap, click or key wakes it. (Pointer-down counts for a mouse, pointer-up for a finger.)
    for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown'] as const) {
      window.addEventListener(type, () => this.audio.wake(), { capture: true, passive: true });
    }

    // Phone locked, app switched, tab hidden: pause (never keep running unseen) and silence the audio.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pause();
        this.audio.suspend();
      } else {
        this.loop.resetClock();
      }
    });

    this.registerDebugSections();
    if (params.has('debug')) this.debug.setVisible(true);
  }

  async start(): Promise<void> {
    this.setState('loading');
    this.ui.setLoadingProgress(0, 'Sniffing around for assets…');
    await this.assets.preload(ASSET_MANIFEST, (fraction) => this.ui.setLoadingProgress(fraction * 0.4));

    this.ui.setLoadingProgress(0.45, 'Waking up the zoomies…');
    const physics = await PhysicsWorld.create();
    physics.addStaticBoxes(this.room.colliders);
    physics.commitStaticGeometry();
    this.physics = physics;
    const moke = (this.moke = this.spawnMoke(physics));
    this.spawnProps(physics, moke);
    this.spawnHeist(physics, moke);
    this.followCamera.collider = physics;
    this.followCamera.snapBehind(this.updateCameraTarget());

    // Compile shaders up front so the first frames don't hitch.
    this.ui.setLoadingProgress(0.75, 'Fluffing the cushions…');
    this.gfx.syncSize(this.camera);
    await this.gfx.renderer.compileAsync(this.scene, this.camera);
    this.ui.setLoadingProgress(1, 'Ready!');

    this.loop.start();
    this.setState('menu');
    this.usage?.open();
  }

  /** Development: put Moke somewhere (`imdog.teleport(13, 3)` in the console) with the camera behind him. */
  teleport(x: number, z: number, heading = 0, y = 0): void {
    if (!this.moke) return;
    this.moke.controller.teleport({ x, y, z }, heading);
    this.moke.update(0, 1);
    this.followCamera.snapBehind(this.updateCameraTarget());
  }

  dispose(): void {
    this.loop.stop();
    this.input.dispose();
    this.audio.dispose();
    this.wisps.dispose();
    this.toiletPaper?.resetAll();
    this.moke?.visual.dispose();
    this.delivery?.resetAll();
    this.kitchenBeg?.resetAll();
    this.dinnerBeg?.resetAll();
    this.watchGame?.stop();
    this.pillowDig?.resetAll();
    this.tableManners?.resetAll();
    this.pillows?.reset();
    this.frontDoor.dispose();
    this.halloweenDecor.dispose();
    this.christmasDecor.dispose();
    this.garage.dispose();
    this.garageGlow.dispose();
    this.costume?.dispose();
    this.biscuitTreat.dispose();
    this.bathroom.dispose();
    this.conure.dispose();
    this.kitchenTreat.dispose();
    this.dinnerTreat.dispose();
    this.courseReward?.resetAll();
    this.pattyTreat.dispose();
    this.fsdPath.dispose();
    this.room.tv.dispose();
    this.closeDogSelect();
    this.announcer.stop();
    this.gfx.dispose();
  }

  private spawnMoke(physics: PhysicsWorld): Moke {
    const { position, heading } = this.room.spawn;
    const body = new CharacterBody(physics, position, MOKE_BODY);
    this.visualChoice = createDogVisual(this.dog, this.assets.getGLTF('moke'), MOKE_MODEL_AVAILABLE);
    const moke = new Moke(new MokeController(body, heading), this.visualChoice.visual);
    this.scene.add(moke.visual.object);
    this.moke = moke;
    this.dressDog();
    return moke;
  }

  /** The loose props, and carrying them: the view rides in the mouth socket, physics stays out of it. */
  private spawnProps(physics: PhysicsWorld, moke: Moke): void {
    this.props = createRoomProps(physics, this.room, this.room.bounds);
    for (const prop of this.props) this.scene.add(prop.view);
    this.fishBody = this.props.find((p) => p.id === 'fish')?.view.getObjectByName('squish') ?? null;
    const pickup = new PickupSystem<Prop>(this.interactions, moke.controller, (origin, direction, max, radius) =>
      physics.sweepWorldSphere(origin, direction, radius, max),
    );
    for (const prop of this.props) pickup.add(prop);
    pickup.onPickUp = (prop) => {
      prop.holdIn(moke.visual.attachments.mouth);
      moke.carrying = true;
      this.audio.play('pickup');
      if (prop.id === 'sock') this.events.emit('SOCK_PICKED_UP', { by: 'moke' });
    };
    pickup.onDrop = (prop) => {
      prop.release(this.scene);
      moke.carrying = false;
      this.audio.play('drop');
      if (prop.id === 'sock') this.events.emit('SOCK_DROPPED', { at: prop.position });
    };
    // A trade: the sock goes into the human's hand, not back into the world.
    pickup.onHandOver = () => {
      moke.carrying = false;
      this.audio.play('drop');
    };
    this.pickup = pickup;
    for (const source of createRoomScents(this.room, this.props)) this.scent.register(source);
    this.registerAttention();
  }

  /**
   * Who's home this visit: the man or the woman, random but even over time (human/household.ts). `?human=man` or
   * `?human=woman` picks one for testing without using up a turn.
   */
  private whoLivesHere(): HouseholdId {
    const asked = new URLSearchParams(location.search).get('human');
    if (asked === 'man' || asked === 'woman') return asked;
    let storage: Storage | null = null;
    try {
      storage = localStorage;
    } catch {
      storage = null;
    }
    return pickHousehold(storage);
  }

  /** Sock Heist: the human, the treat and the trade (see heist/SockHeistRuntime.ts and docs/SOCK_HEIST.md). */
  private spawnHeist(physics: PhysicsWorld, moke: Moke): void {
    const sock = this.props.find((p) => p.id === 'sock');
    if (!sock || !this.pickup) return;
    this.nav = new NavGrid(this.room.colliders, { bounds: this.room.bounds, cell: 0.1, agentRadius: HUMAN.body.radius, minY: 0.08, maxY: 1.7 });
    this.heist = new SockHeistRuntime({
      scene: this.scene,
      physics,
      room: this.room,
      events: this.events,
      interactions: this.interactions,
      pickup: this.pickup,
      sock,
      moke,
      scent: this.scent,
      attention: this.attention,
      ui: this.ui,
      audio: this.audio,
      mokeSays: (text) => this.showVoiceBubble(text),
      routine: this.routine,
      nav: this.nav,
      memory: this.logicMemory,
      humanLook: HOUSEHOLD[this.whoLivesHere()],
    });
    this.events.on('HEIST_COMPLETE', ({ seconds }) => this.completeHeist(seconds));
    this.spawnDogActivities(physics, moke);
  }

  /**
   * The Phase 4 dog activities, and asking the human for pets. They start themselves: a trick near the human (Treat
   * Hunt), lying down somewhere (Perfect Nap), bringing them a toy (Make Human Play).
   */
  private spawnDogActivities(physics: PhysicsWorld, moke: Moke): void {
    const heist = this.heist;
    const nav = this.nav;
    if (!heist || !nav) return;
    const human = heist.human;
    const treat = this.huntTreat;
    this.scent.register(treat.scent);
    this.attention.register(treat.attention);
    this.interactions.register(treat.interactable);
    this.scent.register(this.household.foodScent);

    const hunt = new TreatHunt({
      routine: this.routine,
      hand: human.visual.hands.right,
      treat,
      scene: this.scene,
      jar: this.room.kitchenTreats,
      spots: this.room.treatHidingSpots,
      nav,
      mokeCanSee: (spot) => physics.lineOfSight({ x: moke.controller.position.x, y: moke.controller.position.y + 0.33, z: moke.controller.position.z }, { x: spot.x, y: 0.08, z: spot.z }),
      roomName: (at) => this.room.roomAt(at.x, at.z).name,
      onFound: (seconds) => {
        moke.animation.eat();
        this.audio.play('crunch');
        this.showVoiceBubble('Nom nom!');
        this.dogLogic.discover('sniff=treat');
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        window.setTimeout(() => this.ui.showToast(`Treat Hunt: found it in ${m}:${String(s).padStart(2, '0')}!`, 3500), HEIST.discoveryTime * 1000);
      },
    });
    const nap = new PerfectNap({
      spots: this.room.napSpots,
      fire: this.room.fire,
      noise: () => this.noiseAt(),
      humanPosition: () => human.controller.position,
      onNapped: (report) => this.napped(report),
    });
    const toys = this.props.filter((p) => p.id === 'ball' || p.id === 'toy');
    const play = new MakeHumanPlay({
      routine: this.routine,
      reactions: this.reactions,
      toys,
      hand: human.visual.hands.right,
      scene: this.scene,
      clearDistance: (from, direction, max) => physics.sweepWorldSphere(from, direction, 0.08, max),
      openFloor: (x, z) => nav.isWalkable(x, z),
      onThrow: (toy, first) => {
        this.audio.play('whoosh');
        this.dogLogic.discover(toy.id === 'ball' ? 'human+ball=play' : 'human+toy=play', !first);
      },
      onTugChange: (active) => moke.animation.tug(active),
      onTugGrowl: () => {
        moke.animation.growl();
        this.audio.play('growl');
        this.growledThisFrame = true;
      },
      onTugWin: (_toy, first) => {
        this.dogLogic.discover('human+toy=play', !first);
        this.dogLogic.discover('moke=strongest', !first);
        this.showVoiceBubble('I win! Strongest in the house!');
      },
    });
    this.scene.add(this.frontDoor.object, this.halloweenDecor.object, this.christmasDecor.object, this.garage.object, this.garageGlow.object);
    this.scene.add(this.bathroom.object, this.conure.object);
    this.scent.register(this.biscuitTreat.scent);
    this.attention.register(this.biscuitTreat.attention);
    this.interactions.register(this.biscuitTreat.interactable);
    this.biscuitTreat.onEat = () => {
      moke.animation.cancelTrick(); moke.animation.eat(); this.audio.play('crunch');
      this.dogLogic.discover('doorbell+costumes=friends');
      this.showVoiceBubble(HALLOWEEN_VISIT.lines.fed);
    };
    this.delivery = new DoorDelivery({
      routine: this.routine, hand: human.visual.hands.right, view: this.frontDoor,
      onRing: () => this.audio.play('doorbell'), onBark: () => this.bark(),
      onGuardVoice: (kind) => {
        if (kind === 'bark') {
          moke.animation.bark();
          this.barkedThisFrame = true;
          heist.noteBark();
        } else {
          moke.animation.growl();
          this.growledThisFrame = true;
        }
        this.audio.play(kind);
        this.barkForActivities = true;
      },
      onDefended: (visit) => {
        if (visit === 'trickOrTreat') return; // his moment is the pumpkin biscuit (biscuitTreat.onEat)
        if (visit === 'carolers') {
          this.showVoiceBubble('They sang at my door! I howled along!');
          return;
        }
        this.dogLogic.discover('bark=protector');
        this.showVoiceBubble('House defended! I am the protector!');
      },
      halloween: () => this.halloween,
      christmas: () => this.christmas,
      onCarol: () => this.audio.play('carol'),
      biscuit: { treat: this.biscuitTreat, scene: this.scene, openFloor: (x, z) => nav.isWalkable(x, z) },
      // Not while he's been asked, has asked or is out on a ride: he couldn't answer it.
      canRing: () => !this.rideOffer?.requested && !this.rideOffer?.running && !this.ride?.active,
    });
    this.interactions.register(this.delivery.interactable);
    this.scent.register(this.kitchenTreat.scent);
    this.attention.register(this.kitchenTreat.attention);
    this.interactions.register(this.kitchenTreat.interactable);
    this.kitchenBeg = new KitchenBeg({
      routine: this.routine, hand: human.visual.hands.right, humanPosition: () => human.controller.position,
      treat: this.kitchenTreat, scene: this.scene, openFloor: (x, z) => nav.isWalkable(x, z),
      clearPath: (from, to) => physics.lineOfSight({ x: from.x, y: from.y + 0.2, z: from.z }, { x: to.x, y: to.y + 0.2, z: to.z }),
      onBeg: () => { moke.animation.trick('beg', true); },
      onFed: () => {
        moke.animation.cancelTrick(); moke.animation.eat(); this.audio.play('crunch');
        this.showVoiceBubble('Begging + dinner prep = snacks!'); this.dogLogic.discover('beg+prep=food');
      },
    });
    this.interactions.register(this.kitchenBeg.interactable);
    this.scent.register(this.dinnerTreat.scent);
    this.attention.register(this.dinnerTreat.attention);
    this.dinnerBeg = new DinnerBeg({
      routine: this.routine, hands: human.visual.hands, treat: this.dinnerTreat,
      onBeg: () => { moke.animation.trick('beg', true); },
      onFed: () => {
        moke.animation.cancelTrick(); moke.animation.eat(); this.audio.play('crunch');
        const first = this.dogLogic.discover('beg=food');
        this.showVoiceBubble(first ? 'Begging = FOOD! I knew it!' : 'Begging works every time!');
      },
    });
    this.interactions.register(this.dinnerBeg.interactable);
    this.watchGame = new WatchTheGame({
      tv: this.room.tv, screens: TV_SCREENS,
      onWatch: (screen) => moke.animation.watch(screen !== null),
      onCelebrate: () => {
        moke.animation.watch(false);
        moke.animation.trick(moke.controller.headroom >= MOKE_ANIMATION.tricks.begHeadroom ? 'celebrate' : 'spin', true);
        this.audio.play('bark');
        this.showVoiceBubble(HOME_ACTIVITIES.watchGame.cheer);
      },
    });
    this.room.tv.onHomeRun = () => this.watchGame?.homeRun();
    this.interactions.register(this.watchGame.interactable);
    this.watchTv = new WatchTv({
      screens: TV_SCREENS,
      specialOn: () => this.room.tv.specialOn,
      onWatch: (screen) => {
        moke.animation.watch(screen !== null);
        const show = screen ? this.room.tv.showOn(this.room.tvIndex(screen.id)) : null;
        this.ui.showTv(screen ? (show ? `${show.name} · CH ${String(show.channel).padStart(2, '0')}` : 'TV') : null);
      },
    });
    this.interactions.register(this.watchTv.interactable);
    this.pillows = new CouchPillows(this.room.object);
    this.pillowDig = new PillowDig({ routine: this.routine, pillows: this.pillows, nav,
      hand: human.visual.hands.right, grounded: () => moke.controller.grounded,
      onDigging: (active) => moke.animation.dig(active),
      onFun: () => { this.showVoiceBubble('Pillows are fun to move!'); this.dogLogic.discover('pillows=fun', true); },
    });
    this.tableManners = new TableManners({ routine: this.routine, nav, grounded: () => moke.controller.grounded });
    this.toiletPaper = new ToiletPaperMischief({ routine: this.routine, nav, view: this.bathroom,
      mouth: () => moke.visual.attachments.mouth,
      onHoldChange: (holding) => { moke.carrying = holding || !!this.pickup?.carried; },
      onLearn: () => { this.showVoiceBubble('Toilet paper is fun—and my human notices!'); this.dogLogic.discover('paper=fun+attention', true); },
    });
    this.interactions.register(this.pillowDig.interactable);
    this.interactions.register(this.toiletPaper.interactable);
    this.interactions.register(this.courseAssist.interactable);
    this.scent.register(this.pattyTreat.scent);
    this.attention.register(this.pattyTreat.attention);
    this.interactions.register(this.pattyTreat.interactable);
    this.courseReward = new CourseReward({
      routine: this.routine, hand: human.visual.hands.right, treat: this.pattyTreat, scene: this.scene,
      inside: (p) => this.room.roomAt(p.x, p.z).id !== 'backyard',
      openFloor: (x, z) => nav.isWalkable(x, z),
      onFed: () => {
        moke.animation.cancelTrick(); moke.animation.eat(); this.audio.play('crunch');
        this.showVoiceBubble(COURSE_REWARD.lines.fed);
      },
    });
    this.rideOffer = new RideOffer({
      routine: this.routine,
      onHarness: (on) => this.harnessOn(on),
      onAtDoor: () => this.startRide(),
      canOffer: () => !heist.heist.running && this.course.phase === 'idle' && !this.watchTv?.watching && !this.watchGame?.watchingScreen && !this.delivery?.ringing,
      onGarageRequest: () => {
        this.rest.standUp();
        this.moke?.animation.releaseHolds();
        this.garageLook = RIDE.askAt.lookFor;
      },
    });
    this.interactions.register(this.rideOffer.interactable);
    this.interactions.register(this.rideOffer.garageRide);
    const self = this;
    this.ride = new RideDirector(
      // The dog's visual changes with the dog chosen (Choose Your Dog), so it's looked up each time.
      { get dog() { return self.moke!.visual; }, human: human.visual, scene: this.scene, garage: this.garage },
      {
        loadDrive: () => import('../ride/CoastDrive'),
        music: (on) => this.audio.rideMusic(on),
        fade: (alpha) => this.ui.setFade(alpha),
        say: (text) => this.routine.say(text, 'happy'),
        leash: (hand) => this.moke && this.harness?.wear(this.moke.visual, hand),
        harnessOff: () => this.harnessOn(false),
        done: (dogAt, dogHeading, humanAt, humanHeading) => this.endRide(dogAt, dogHeading, humanAt, humanHeading),
      },
    );
    this.director = new DogActivityDirector([this.delivery, this.courseReward, this.rideOffer, this.kitchenBeg, this.dinnerBeg, this.watchGame, this.pillowDig, this.tableManners, this.toiletPaper, hunt, nap, play]);
    this.spawnFsd(moke);

    // "Get Pets": close to the human while they're free.
    const game = this;
    this.interactions.register({
      id: 'human:pet',
      type: 'PET',
      label: 'Get Pets',
      interactionDistance: MOKE_REACTIONS.petReach,
      get enabled() {
        return !moke.carrying && !heist.heist.running && game.reactions.canPet(game.routine);
      },
      get position() {
        return human.controller.position;
      },
      requiresClearPath: false,
      priority: 5,
      interact: () => this.reactions.requestPet(),
    });

    // Malibu's cage: "Play with Malibu". He stands up on his hind legs, and Malibu bounces and chirps.
    const cageFront = { x: GYM.cage.x - CAGE.depth / 2, y: 0, z: GYM.cage.z };
    this.conure.onChirp = () => this.audio.play('chirp');
    this.interactions.register({
      id: 'bird:play',
      type: 'PLAY',
      label: 'Play with Malibu',
      interactionDistance: CONURE.frontReach,
      get enabled() {
        return !game.rest.holdsMoke && moke.controller.headroom >= MOKE_ANIMATION.tricks.begHeadroom && game.conure.canPlay(moke.controller.position);
      },
      position: cageFront,
      // The cage's own bars would block a line-of-sight check to its front.
      requiresClearPath: false,
      priority: 4,
      interact: () => this.playWithMalibu(),
    });

    // His bowls: "Eat" and "Drink" when he's at a full one; once he's emptied it, the human comes to refill it.
    for (const kind of ['food', 'water'] as const) {
      this.interactions.register({
        id: `bowl:${kind}`,
        type: kind === 'food' ? 'EAT' : 'DRINK',
        label: kind === 'food' ? 'Eat' : 'Drink',
        interactionDistance: BOWL_REFILL.reach,
        get enabled() {
          return game.bowls.has(kind) && !moke.carrying && !moke.animation.eating && !game.rest.holdsMoke;
        },
        get position() {
          return game.bowls.position(kind);
        },
        // He's right at it; the bowl's own rim would block a line-of-sight check to its middle.
        requiresClearPath: false,
        priority: 6,
        interact: () => this.eatFromBowl(kind),
      });
    }
    const counter = placeById(BOWLS.sources.food);
    const sink = placeById(BOWLS.sources.water);
    this.bowlRefill = new BowlRefill({
      routine: this.routine,
      bowls: this.bowls,
      stand: BOWLS.stand,
      sources: { food: { stand: counter.stand, facing: counter.facing }, water: { stand: sink.stand, facing: sink.facing } },
      onPour: () => this.audio.play('pour'),
    });
    this.bowls.onEmptied = (kind) => this.bowlRefill?.request(kind);
  }

  /**
   * Eats his dinner or has a drink at his bowl: he steps in to it (see fixedUpdate: `bowlSpot`) and stays there, nose
   * in the bowl, until it's all gone.
   */
  private eatFromBowl(kind: BowlKind): void {
    const moke = this.moke;
    if (!moke || !this.bowls.has(kind)) return;
    moke.animation.cancelTrick();
    // On the bowl's open side (where the human kneels to fill it), facing it, close enough to reach in.
    const bowl = this.bowls.position(kind);
    const heading = BOWLS.facing;
    const d = BOWL_REFILL.standoff;
    this.bowlSpot = { target: { x: bowl.x - Math.sin(heading) * d, y: 0, z: bowl.z - Math.cos(heading) * d }, heading };
    if (kind === 'food') {
      const seconds = MOKE_ANIMATION.bowlEatDuration;
      moke.animation.eat(seconds);
      this.bowls.finish('food', seconds);
      this.audio.play('crunch');
      for (const later of [1.15, 2.3]) this.laterSounds.push({ at: this.gameTime + later, name: 'crunch' });
      this.showVoiceBubble('Nom nom!');
    } else {
      const seconds = MOKE_ANIMATION.drinkDuration;
      moke.animation.drink(seconds);
      this.bowls.finish('water', seconds);
      this.audio.play('lap');
      this.laterSounds.push({ at: this.gameTime + 2.4, name: 'lap' });
    }
  }

  /** The bowls drain while he eats or drinks; the sounds of the meal carry on (in game time). */
  private updateBowls(dt: number): void {
    this.gameTime += dt;
    this.bowls.update(dt);
    for (let i = this.laterSounds.length - 1; i >= 0; i--) {
      const sound = this.laterSounds[i]!;
      if (this.gameTime < sound.at) continue;
      this.audio.play(sound.name);
      this.laterSounds.splice(i, 1);
    }
  }

  /** The human reached down to pet him: he sits, leans in and wags; a little heart. */
  private petted(): void {
    const moke = this.moke;
    if (!moke || moke.carrying) return;
    moke.animation.cancelTrick();
    moke.animation.pet();
    this.showVoiceBubble('♥');
  }

  /** Something noisy right now (the TV on, dinner cooking), for how quiet a nap spot is. */
  private noiseAt(): { x: number; y: number; z: number } | null {
    const effect = this.routine.effect;
    const place = this.routine.place;
    if (effect === 'tv' && place?.look) return place.look;
    if (effect === 'cooking') return this.household.foodScent.position;
    return null;
  }

  /** A nap judged: the card (five little signs), and what it taught him. */
  private napped(report: NapReport): void {
    const icons: Record<(typeof NAP_QUALITIES)[number], [string, string]> = {
      sunny: ['sun', 'Sunny'],
      soft: ['soft', 'Soft'],
      warm: ['warm', 'Warm'],
      quiet: ['quiet', 'Quiet'],
      nearHuman: ['human', 'Human nearby'],
    };
    const signs = NAP_QUALITIES.map((q) => ({ icon: icons[q][0], label: icons[q][1], lit: report.qualities[q] }));
    this.ui.showNap(report.perfect ? 'Perfect nap!' : 'Nap', signs, report.caption);
    for (const id of report.learned) this.dogLogic.discover(id, true);
  }

  /**
   * "Sock Heist Complete": a card over the game for a few seconds, then it fades. Play never stops: the next steal
   * starts a new heist (the human tidies the sock away first).
   */
  private completeHeist(seconds: number): void {
    this.heist?.heist.keepExploring();
    this.ui.showComplete(seconds, HEIST.completeCardTime * 1000);
  }

  /**
   * Liam's Obstacle Course done: fireworks and "Moke is tired!" for a few seconds, a happy hop, and back inside the
   * human waits with a hamburger patty (CourseReward).
   */
  private completeCourse(seconds: number): void {
    this.ui.showCourseComplete(COURSE_TEXT.tiredDetail(seconds), COURSE_RULES.celebrateFor * 1000);
    this.audio.play('fireworks');
    const moke = this.moke;
    if (moke) moke.animation.trick(moke.controller.headroom >= MOKE_ANIMATION.tricks.begHeadroom ? 'celebrate' : 'spin', true);
    this.showVoiceBubble('Phew! I did Liam\'s course!');
    this.courseReward?.earn();
  }

  /** The squeaky fish in his mouth: he chomps on it the whole time he holds it. Returns the fish while he does. */
  private updateChewing(playing: boolean): Prop | null {
    const fish = this.pickup?.carried?.id === 'fish' ? this.pickup.carried : null;
    this.moke?.animation.chew(playing && fish !== null, fish !== null);
    return playing ? fish : null;
  }

  /** Every bite squeaks and squashes the toy, which springs back. */
  private afterChewing(fish: Prop | null, dt: number): void {
    const bites = this.moke?.animation.takeBites() ?? 0;
    if (fish && bites > 0) {
      this.audio.play('squeak');
      this.fishSquish = 1;
    }
    const squish = Math.max(0, this.fishSquish - dt * CHEW.springBack);
    const view = this.fishBody;
    // Only while it's springing back (or has just finished): at rest it keeps its shape without being touched.
    if (view && (squish > 0 || this.fishSquish > 0)) {
      // Held on edge, the jaws close across its width (local x): squeezed there, bulging a little through its thickness.
      const k = squish * CHEW.squash;
      view.scale.set(1 - k * 0.7, 1 + k * 0.5, 1 + k * 0.1);
    }
    this.fishSquish = squish;
  }

  /** What catches Moke's eye: the loose props (not while in his mouth) and his bed. */
  private registerAttention(): void {
    const kinds: Record<string, AttentionKind> = { sock: 'sock', ball: 'ball', toy: 'toy', fish: 'toy' };
    for (const prop of this.props) {
      const kind = kinds[prop.id] ?? 'toy';
      this.attention.register({
        id: prop.id,
        kind,
        interest: MOKE_ATTENTION.interest[kind],
        get position() {
          return prop.position;
        },
        get enabled() {
          return !prop.carried;
        },
      });
    }
    const bed = this.room.landmarks.dogBed;
    this.attention.register({ id: 'dogBed', kind: 'bed', interest: MOKE_ATTENTION.interest.bed, position: { x: bed.x, y: 0.12, z: bed.z } });
  }

  /** Visual only: something for Moke to glance at, or the strongest scent while he sniffs. */
  private updateAttention(dt: number): void {
    const moke = this.moke;
    if (!moke) return;
    this.attention.focus = this.scent.active && this.scent.hitsLength > 0 ? this.scent.hitAt(0).source.position : null;
    const busy = this.rest.holdsMoke || moke.animation.performingTrick;
    const c = moke.controller;
    const observer = this.observer;
    observer.position = moke.renderPosition;
    observer.heading = c.heading;
    observer.speed = c.actualSpeed;
    moke.lookAt = this.attention.update(dt, observer, busy);
  }

  private setState(next: GameState): void {
    this.state = next;
    this.input.gameplayFocus = next === 'playing';
    this.followCamera.mode = next === 'loading' || next === 'menu' || next === 'select' ? 'attract' : 'follow';
    this.ui.showScreen(next === 'playing' ? null : next);
    this.ui.setPlaying(next === 'playing');
    this.audio.duckMusic(next === 'paused');
  }

  /**
   * PLAY: Choose Your Dog. The PLAY click (or A) is the gesture that lets sound and speech start, so the fight theme
   * starts and the announcer says "Choose your dog!" now (the words are on screen either way). The 3D stage is built
   * here and compiled in the background; the house keeps showing until it's ready.
   */
  private openDogSelect(): void {
    if (this.state !== 'menu') return;
    this.audio.unlock();
    this.audio.selectMusic(true);
    this.selection = new DogSelection(DOGS.map((dog) => dog.id), DEFAULT_DOG);
    const preview = (this.preview = new DogPreview(DOGS, this.assets.getGLTF('moke')));
    preview.setCostumes(this.settings.costumes ? this.season : null);
    this.gfx.syncSize(this.camera);
    void preview.compile(this.gfx.renderer);
    this.setState('select');
    this.ui.showDogSelect(DOGS, this.selection.position);
    this.audio.play('announce');
    this.announcer.say(ANNOUNCER.choose);
  }

  /** Left/right on Choose Your Dog (wrapping round). */
  private stepDog(step: -1 | 1): void {
    this.highlightDog(() => (step < 0 ? this.selection?.prev() : this.selection?.next()) ?? false);
  }

  /**
   * Moves the highlight; the announcer calls out the dog's name. `picked`: a click or tap on a dog (or its name), which
   * calls the name out even when that dog was already highlighted.
   */
  private highlightDog(change: () => boolean, picked = false): void {
    if (this.state !== 'select' || !this.selection) return;
    const changed = change();
    if (!changed && !picked) return;
    if (changed) this.ui.setSelectedDog(DOGS, this.selection.position);
    this.audio.play('dogSwitch');
    this.announcer.say(ANNOUNCER.dogName(dogById(this.selection.current).spoken));
  }

  /**
   * BEGIN: the highlighted dog it is. Their look goes on the dog body, their name into every line, their own Dog Logic
   * is loaded; the stage is disposed; "Begin!" (said and shown) and play starts. `captureMouse`: from a click, so the
   * mouse can be captured; not from a controller.
   */
  private beginWithDog(captureMouse: boolean): void {
    if (this.state !== 'select' || !this.selection) return;
    const dog = dogById(this.selection.current);
    this.closeDogSelect();
    this.useDog(dog);
    this.audio.play('begin');
    this.announcer.say(ANNOUNCER.begin);
    this.ui.showAnnouncement(DOG_SELECT.begin, DOG_SELECT.beginCaption * 1000);
    this.play(captureMouse);
  }

  /** BACK: to the title screen, nothing chosen or changed. */
  private backToTitle(): void {
    if (this.state !== 'select') return;
    this.closeDogSelect();
    this.announcer.stop();
    this.setState('menu');
  }

  private closeDogSelect(): void {
    this.audio.selectMusic(false);
    this.preview?.dispose();
    this.preview = null;
    this.selection = null;
  }

  /**
   * Plays as `dog` from now on (only ever before play starts, so nothing's carried and no activity is under way).
   * Gameplay is untouched: the same controller, body, systems and activities; only the look, the name and where
   * Dog Logic is remembered change. Remembered as the dog to start on next time.
   */
  private useDog(dog: DogProfile): void {
    if (dog.id === this.dog.id) return;
    this.dog = dog;
    this.logicMemory.switchTo(dog.logicKey);
    this.ui.setDog(dog);
    if (this.moke) {
      this.visualChoice = createDogVisual(dog, this.assets.getGLTF('moke'), MOKE_MODEL_AVAILABLE);
      this.costume?.takeOff(); // off the old visual before it's disposed (a glTF one disposes everything under it)
      this.moke.setVisual(this.visualChoice.visual);
      this.dressDog();
    }
  }

  private play(captureMouse = true): void {
    if (this.state !== 'select') return;
    this.audio.unlock(); // inside the BEGIN click: browsers only allow sound after a gesture
    this.audio.startMusic();
    this.setState('playing');
    this.followCamera.recenterBehind(this.updateCameraTarget());
    if (captureMouse) void this.input.requestPointerLock();
    this.showControlsIntro();
  }

  /** The first time on each kind of controls, a few seconds of how-to; after that, a one-line reminder. */
  private showControlsIntro(): void {
    const mode = this.input.mode;
    const seenKey = `imdog.onboarded.${mode}`;
    let seen = false;
    try {
      seen = localStorage.getItem(seenKey) === '1';
      localStorage.setItem(seenKey, '1');
    } catch {
      // Private mode or blocked storage: just show it.
    }
    if (seen) this.ui.showToast(controlsSummary(mode), 5000);
    else this.ui.showOnboarding(mode);
  }

  private resume(captureMouse = true): void {
    if (this.state !== 'paused') return;
    this.audio.unlock();
    this.setState('playing');
    if (captureMouse) void this.input.requestPointerLock();
  }

  private pause(): void {
    if (this.state !== 'playing') return;
    this.watchTv?.stop();
    this.setState('paused');
    this.input.exitPointerLock();
    this.input.releaseAll();
  }

  private readonly frame = (dt: number, elapsed: number): void => {
    this.input.beginFrame(dt);
    const input = this.input.state;
    if (input.wasPressed('toggleDebug')) this.debug.toggle();
    // With pointer lock, the browser eats Esc and we pause via onPointerLockChange instead.
    const command = menuCommand(this.state, (action) => input.wasPressed(action), this.ui.controlsOpen);
    if (command === 'pause') this.pause();
    else if (command === 'resume') this.resume(false);
    else if (command === 'play') this.openDogSelect();
    else if (command === 'begin') this.beginWithDog(false);
    else if (command === 'back') this.backToTitle();
    else if (command === 'prevDog') this.stepDog(-1);
    else if (command === 'nextDog') this.stepDog(1);
    else if (command === 'closeControls') this.ui.closeControls();
    // The press that started or resumed play mustn't also count as an in-game action (A is also "interact").
    const enteredPlay = command === 'resume' || command === 'begin';
    // Going for a ride: it has the screen (the house stands still) until they're home.
    if (this.ride?.active) {
      this.updateRide(dt, elapsed, enteredPlay);
      return;
    }

    const playing = this.state === 'playing';
    this.usage?.update(dt, playing, this.moveIntent.x !== 0 || this.moveIntent.z !== 0);
    // FSD drives: this frame's moves and button presses (read below and in the fixed steps, like a player's).
    // (Once he's said yes to a ride, the ride has him: no FSD steering or presses until he's home.)
    this.fsdCmd = playing && this.fsdOn && this.fsd && this.fsdWorld && !this.rideOffer?.holdsDog ? this.fsd.update(dt, this.fsdWorld) : null;
    if (this.fsdCmd && this.fsd) this.ui.setFsdStatus(this.fsd.status);
    // Watching TV full screen: any button (or FSD wanting to do something else) and he's done; that press does
    // nothing else.
    let tvExit = false;
    if (playing && this.watchTv?.watching) {
      const cmd = this.fsdCmd;
      if (input.wasAnyPressed() || (cmd && (cmd.presses.size > 0 || Math.hypot(cmd.x, cmd.z) > 0.1))) {
        this.watchTv.stop();
        tvExit = true;
      }
    }
    // Discrete actions are read once per rendered frame, so a tap is never missed or doubled.
    if (playing && !enteredPlay && !tvExit) this.handleActions();
    this.barkTimer.update(playing ? dt : 0);

    // The world only advances while playing; menus and pause freeze it.
    const alpha = this.fixedStep.advance(playing ? dt : 0, this.fixedUpdate);
    // The ride can start inside a fixed step. Hand over NOW, before the house poses/hides the dog again.
    if (this.ride?.active) {
      this.updateRide(dt, elapsed, enteredPlay);
      return;
    }
    this.updateRideExcitement(playing ? dt : 0);
    this.updateAttention(dt);
    if (this.toiletPaper?.grabbing && this.moke) {
      this.moke.lookAt = BATHROOM.paper;
      this.moke.sniffing = true;
    }
    // Watching the ballgame (or any show): eyes on the screen.
    const screen = this.watchGame?.watchingScreen ?? this.watchTv?.watching;
    if (screen && this.moke) this.moke.lookAt = screen;
    // Asking for a ride: eyes on the Garage door.
    if (this.garageLook > 0 && this.moke) {
      this.garageLook -= playing ? dt : 0;
      this.moke.lookAt = RIDE.askAt.lookAt;
    }
    const chewing = this.updateChewing(playing);
    this.moke?.update(dt, alpha);
    // FSD's way ahead, in rainbow on the floor (only while it drives and he's on his way somewhere).
    const driving = playing && this.fsdOn && this.fsd && this.moke;
    this.fsdPath.update(playing ? dt : 0, driving ? this.moke!.controller.position : null, driving ? this.fsd!.trail : null);
    this.afterChewing(chewing, playing ? dt : 0);
    this.bathroom.updateMouthLink();
    this.conure.update(this.state === 'playing' ? dt : 0, this.moke?.controller.position ?? null);
    this.heist?.update(dt, alpha, this.camera, this.gfx.canvas, playing, this.course.objective ?? this.director?.objective ?? this.delivery?.objective ?? this.kitchenBeg?.objective ?? this.dinnerBeg?.objective ?? null);
    this.huntTreat.update();
    this.kitchenTreat.update();
    this.dinnerTreat.update();
    this.pattyTreat.update();
    this.biscuitTreat.update();
    this.frontDoor.update(playing ? dt : 0);
    this.halloweenDecor.update(dt);
    this.christmasDecor.update(dt);
    this.updateGarageGlow(dt, playing);
    this.household.update(dt, { effect: this.routine.effect, place: this.routine.place });
    this.updateBowls(playing ? dt : 0);
    this.updateNapping(playing ? dt : 0, playing);
    for (const prop of this.props) prop.render(alpha);
    this.updateInteractionPrompt(playing);
    this.updateSniff(playing ? dt : 0, playing);
    this.ui.setResting(playing && this.rest.lying);

    input.getLookDelta(this.lookDelta);
    this.cameraInput.lookX = playing ? this.lookDelta.x : 0;
    this.cameraInput.lookY = playing ? this.lookDelta.y : 0;
    this.cameraInput.zoom = playing ? input.getZoomDelta() : 0;
    this.followCamera.update(dt, this.cameraInput, this.updateCameraTarget());
    this.updateTvCloseUp(dt);
    // The TVs play on, redrawing only the ones in view (after the camera's moved, so it's this frame's view).
    this.updateTvsInView();
    this.room.update(playing ? dt : 0);
    // Walls can force the camera right up against Moke; hide him then rather than render his insides.
    if (this.moke) this.moke.visual.object.visible = !this.followCamera.isInsideTarget;
    if (this.barkedThisFrame) this.showBarkBubble();
    if (this.growledThisFrame) this.showGrowlBubble();

    // Dynamic resolution on phones: a slightly softer picture beats a stuttering one.
    if (playing && this.resolution.update(dt, elapsed * 1000)) this.gfx.pixelRatioCap = this.resolution.pixelRatio;
    // Choose Your Dog: the dogs' stage instead of the house (once its shaders are ready).
    const preview = this.state === 'select' ? this.preview : null;
    if (preview && this.selection) preview.update(dt, this.selection.position, reducedMotion());
    if (preview?.ready) {
      this.gfx.syncSize(this.camera);
      preview.render(this.gfx.renderer);
    } else {
      this.gfx.render(this.scene, this.camera);
    }
    this.frameStats.record(elapsed);
    this.debug.update(dt);
  };

  /** Where the household human is (null before they exist), e.g. so doors open for them too. */
  private homeHumanPosition(): Vec3Like | null {
    return this.heist?.human.controller.position ?? null;
  }

  private readonly fixedUpdate = (step: number): void => {
    if (!this.moke || !this.physics || this.ride?.active) return;
    const c = this.moke.controller;
    this.updateMoveIntent(step);
    const glideTarget = this.rest.glideTarget;
    const paperTarget = this.toiletPaper?.approachTarget;
    const watching = this.watchGame?.watchingScreen ?? null;
    // Watching the ballgame: moving off stops it; otherwise he stays put, turning to face the screen.
    if (watching && (this.moveIntent.x !== 0 || this.moveIntent.z !== 0)) this.watchGame?.stop();
    this.watchTv?.update({ position: c.position, heading: c.heading, speed: c.actualSpeed, carrying: this.toiletPaper?.holdingPaper ? 'paper' : this.pickup?.carried?.id ?? null, napping: this.rest.lying });
    const tv = this.watchGame?.watchingScreen ?? this.watchTv?.watching ?? null;
    if (this.rideOffer?.waitingForHuman) {
      // Hold at the selected spot; retain collision/gravity, but discard player/FSD movement and jump input.
      c.glideTo(step, c.position, c.heading, 0, 0);
    } else if (tv && !glideTarget && !paperTarget) {
      c.glideTo(step, c.position, Math.atan2(tv.x - c.position.x, tv.z - c.position.z), 0, HOME_ACTIVITIES.watchGame.turnRate);
    } else if (glideTarget) {
      c.glideTo(step, glideTarget, this.rest.glideHeading(c), REST.settleSpeed, REST.settleTurnRate);
    } else if (paperTarget) {
      c.glideTo(step, paperTarget, Math.atan2(BATHROOM.paper.x - c.position.x, BATHROOM.paper.z - c.position.z),
        BATHROOM_ACTIVITY.approachSpeed, BATHROOM_ACTIVITY.approachTurnRate);
    } else if (this.bowlSpot && this.moke.animation.eating && this.moveIntent.x === 0 && this.moveIntent.z === 0) {
      // At his bowl: a step in, nose over it, and he stays there till it's all gone (steering away still lets him
      // go, below, as it always has).
      c.glideTo(step, this.bowlSpot.target, this.bowlSpot.heading, BOWL_REFILL.settleSpeed, BOWL_REFILL.settleTurnRate);
    } else {
      this.bowlSpot = null;
      // A trick holds him in place; heading off somewhere cuts it short.
      const tricking = this.moke.animation.holdsStillForTrick;
      if (tricking && (this.moveIntent.x !== 0 || this.moveIntent.z !== 0)) this.moke.animation.cancelTrick();
      const stayPut =
        this.rest.holdsMoke || this.toiletPaper?.grabbing ||
        this.moke.animation.holdsStillForTrick ||
        this.moke.animation.eating ||
        this.moke.animation.petting ||
        this.moke.animation.tugging || this.moke.animation.digging;
      const pushing = this.moveIntent.x !== 0 || this.moveIntent.z !== 0;
      this.heldAgainstInput = stayPut && pushing && !this.rest.holdsMoke ? this.heldAgainstInput + step : 0;
      if (this.heldAgainstInput >= HOLD_RELEASE_AFTER) {
        this.heldAgainstInput = 0;
        this.moke.animation.releaseHolds();
      }
      this.moke.fixedUpdate(step, stayPut ? this.stillIntent : this.moveIntent);
    }
    this.rest.update(step, c);
    this.bathroom.update(step, c.position, this.homeHumanPosition());
    this.moke.resting = this.rest.lying;
    this.heist?.fixedUpdate(step);
    this.bowlRefill?.update(step);
    this.updateDogActivities(step);
    this.pillows?.update(step);
    this.physics.step();
    for (const prop of this.props) prop.afterStep();
  };

  /**
   * WASD relative to the camera: W = away from it. While keys stay held, the reference angle only
   * follows the player's own mouse turns (see MoveBasis), so automatic camera motion can't bend his path.
   */
  private updateMoveIntent(step: number): void {
    const input = this.input.state;
    // Watching TV full screen: he sits still (any button ends it, in frame()).
    if (this.watchTv?.watching || this.rideOffer?.waitingForHuman) {
      this.moveIntent.x = this.moveIntent.z = 0;
      this.moveIntent.walk = this.moveIntent.run = false;
      return;
    }
    // On the leash to the Garage (going for a ride): he walks at the human's side whatever's pressed.
    if (this.rideOffer?.leading && this.fsd && this.fsdWorld) {
      const heel = this.rideOffer.heel(this.heelSpot);
      const cmd = this.fsd.followOnLeash(step, this.fsdWorld, heel, RIDE.heel);
      this.moveIntent.x = cmd.x;
      this.moveIntent.z = cmd.z;
      this.moveIntent.walk = cmd.walk;
      this.moveIntent.run = false;
      // Hopelessly held up: the leash brings him along (to heel).
      if (cmd.stuck && this.moke) this.moke.controller.teleport(heel, this.moke.controller.heading);
      return;
    }
    const axis = input.getMoveAxis(this.moveAxis);
    const moving = axis.x !== 0 || axis.y !== 0;
    if (this.fsdOn) {
      // Steering takes over from FSD, like grabbing the wheel.
      if (moving) this.setFsd(false, 'FSD off: you\'re driving.');
      else {
        const cmd = this.fsdCmd;
        this.moveIntent.x = cmd?.x ?? 0;
        this.moveIntent.z = cmd?.z ?? 0;
        this.moveIntent.walk = cmd?.walk ?? false;
        this.moveIntent.run = cmd?.run ?? false;
        return;
      }
    }
    if (this.courseAssist.active && this.moke) {
      // Helping over a hurdle or round a weave pole: moving yourself takes over.
      if (moving) this.courseAssist.cancel();
      else {
        const cmd = this.courseAssist.steer(step, this.moke.controller);
        if (cmd) {
          this.moveIntent.x = cmd.x;
          this.moveIntent.z = cmd.z;
          this.moveIntent.walk = false;
          this.moveIntent.run = cmd.run;
          if (cmd.jump) this.jump();
          return;
        }
      }
    }
    const yaw = this.moveBasis.update(moving, this.followCamera.yaw, this.followCamera.takeManualYawDelta());
    const sin = Math.sin(yaw);
    const cos = Math.cos(yaw);
    // Camera forward is (-sin, -cos); camera right is (cos, -sin).
    this.moveIntent.x = -sin * axis.y + cos * axis.x;
    this.moveIntent.z = -cos * axis.y - sin * axis.x;
    this.moveIntent.walk = input.isDown('walk');
    this.moveIntent.run = input.isDown('run');
  }

  /** The discrete action keys, once per rendered frame while playing: E interact, Space jump, F bark or growl, Q trick, R sniff. */
  private handleActions(): void {
    const input = this.input.state;
    if (input.wasPressed('autopilot')) this.setFsd(!this.fsdOn);
    // A button pressed by the player, or by FSD while it drives (D27: one input path either way).
    const presses = this.fsdCmd?.presses;
    const pressed = (action: Action) => input.wasPressed(action) || (presses?.has(action as FsdPress) ?? false);
    if (pressed('interact') && !this.rideOffer?.holdsDog && !this.toiletPaper?.grabbing && !this.toiletPaper?.holdingPaper) {
      this.moke?.animation.cancelTrick();
      // Nothing to use here: the paw (or E) sniffs instead, so a phone can hunt for treats without a sniff button.
      if (!this.interactions.interact() && !this.rest.holdsMoke && !this.moke?.animation.performingTrick && this.scent.start()) this.audio.play('sniff');
    }
    // Still waiting for the human after Go On A Drive: walking off calls it off (not a stick already held then).
    if (this.rideOffer?.waitingForHuman) {
      const stick = input.getMoveAxis(this.rideStick);
      const push = Math.hypot(stick.x, stick.y);
      if (push < 0.2) this.rideWalkAway = true;
      else if (push > 0.5 && this.rideWalkAway) this.rideOffer.withdraw();
    } else this.rideWalkAway = false;
    if (this.rideOffer?.holdsDog) {
      if (pressed('bark')) this.bark();
      return;
    }
    // Any fresh movement key (or a jump) gets him up out of his bed.
    const moved = ['moveForward', 'moveBackward', 'moveLeft', 'moveRight', 'jump'] as const;
    const wasResting = this.rest.holdsMoke;
    if (wasResting && (input.wasMoveStarted() || moved.some((a) => pressed(a)))) this.rest.standUp();
    if (pressed('jump') && !wasResting) this.jump();
    if (pressed('bark') && this.moke && !this.delivery?.guarding) {
      if (this.delivery?.ringing) this.bark();
      else if (barkOrGrowl() === 'growl') this.growl();
      else this.bark();
    }
    if (pressed('trick')) this.startTrick();
    if (pressed('sniff') && !this.moke?.animation.performingTrick && this.scent.start()) this.audio.play('sniff');
  }

  /**
   * Watching the ballgame, the camera eases in from behind Moke to a close-up of the screen (the picture filling the
   * view, drawn sharper), and back out when he's done. It overrides the follow camera's pose only for the frame;
   * the follow camera carries on underneath, so it picks up exactly where it was.
   */
  /** Marks each TV in or out of the camera's view (its screen's bounding sphere against the view frustum). */
  private updateTvsInView(): void {
    const { frustum, matrix, sphere } = this.view;
    this.camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse));
    this.room.tvScreens.forEach((screen, i) => {
      sphere.center.set(screen.x, screen.y, screen.z);
      sphere.radius = screen.width * 0.6;
      this.room.tv.inView[i] = frustum.intersectsSphere(sphere);
    });
  }

  private updateTvCloseUp(dt: number): void {
    // The ballgame, or any show he's sat down to watch (Watch TV): the same close-up.
    const watching = this.watchGame?.watchingScreen ?? this.watchTv?.watching ?? null;
    if (watching) this.closeUpScreen = watching;
    this.closeUp = damp(this.closeUp, watching ? 1 : 0, TV_CLOSE_UP.blendRate, dt);
    const screen = this.closeUpScreen;
    if (!screen || (!watching && this.closeUp < 0.002)) {
      this.closeUp = watching ? this.closeUp : 0;
      this.room.tv.setDetail(null);
      return;
    }
    this.room.tv.setDetail(this.room.tvIndex(screen.id));
    tvCloseUp(screen, this.camera.aspect, this.camera.fov, this.closeUpPosition, this.closeUpLook);
    this.closeUpMatrix.lookAt(this.closeUpPosition, this.closeUpLook, this.camera.up);
    this.closeUpRotation.setFromRotationMatrix(this.closeUpMatrix);
    const k = smoothstep(0, 1, this.closeUp);
    this.camera.position.lerp(this.closeUpPosition, k);
    this.camera.quaternion.slerp(this.closeUpRotation, k);
  }

  /** FSD on or off. On, it starts fresh; off (the button, G, or the player steering), Moke is the player's again. */
  private setFsd(on: boolean, toast?: string): void {
    if (!this.fsd || this.fsdOn === on) return;
    this.fsdOn = on;
    this.fsdCmd = null;
    if (on) {
      this.fsd.reset();
      this.courseAssist.cancel();
    }
    this.ui.setFsd(on);
    this.ui.showToast(toast ?? (on ? 'FSD on: Moke is driving himself. Move to take over.' : 'FSD off: Moke is all yours.'), 2600);
  }

  /**
   * FSD, Full Self Dog (Phase 5): its own navigation grid at Moke's size, and its view of the world: the prompts the
   * player would see, Moke, the human, and a few things going on (the doorbell, the ballgame, the toilet paper).
   */
  private spawnFsd(moke: Moke): void {
    const nav = new NavGrid(this.room.colliders, { bounds: this.room.bounds, cell: 0.1, agentRadius: MOKE_BODY.radius + 0.04, minY: 0.03, maxY: 0.38 });
    // And a finer one at his exact size, for squeezes: built now, while loading, with its patches of floor labelled,
    // so it never costs a hitch in play.
    const tightNav = new NavGrid(this.room.colliders, { bounds: this.room.bounds, cell: 0.05, agentRadius: MOKE_BODY.radius + 0.01, minY: 0.03, maxY: 0.38 });
    tightNav.region(0, 0);
    nav.region(0, 0);
    this.fsd = new FullSelfDog(nav, Math.random, FSD, () => tightNav);
    this.scene.add(this.fsdPath.mesh);
    const game = this;
    const c = moke.controller;
    const surfaces = [
      ...MISCHIEF_TABLES.map((t) => ({ id: t.id, kind: 'table' as const, x: t.x, z: t.z, halfX: t.halfX, halfZ: t.halfZ, height: t.height })),
      ...PILLOW_SOFAS.map((s) => ({ id: s.id, kind: 'sofa' as const, x: s.x, z: s.z, halfX: s.halfX, halfZ: s.halfZ, height: s.height })),
    ];
    const mokeView = {
      get position() { return c.position; },
      get heading() { return c.heading; },
      get grounded() { return c.grounded; },
      get speed() { return c.actualSpeed; },
      get carrying() { return game.toiletPaper?.holdingPaper ? 'paper' : game.pickup?.carried?.id ?? null; },
      get resting() { return game.rest.holdsMoke; },
      get watching() { return !!game.watchGame?.watchingScreen; },
      get busy() {
        const a = moke.animation;
        return a.eating || a.petting || a.tugging || a.digging || a.performingTrick || !!game.toiletPaper?.grabbing;
      },
    };
    const humanView = {
      get position() { return game.heist!.human.controller.position; },
      get available() { return game.routine.available && !game.heist!.heist.running; },
      get effect() { return game.routine.effect ?? null; },
      get placeKind() { return game.routine.place?.kind ?? null; },
    };
    this.fsdWorld = {
      moke: mokeView,
      get human() { return game.heist ? humanView : null; },
      get heistRunning() { return game.heist?.heist.running ?? false; },
      get heistPhase() { return game.heist?.heist.phase ?? 'waiting'; },
      get doorRinging() { return game.delivery?.ringing ?? false; },
      get deliveryOn() { return game.delivery?.inProgress ?? false; },
      get ballgameOn() { return game.room.tv.homeRunToCome; },
      get holdingPaper() { return game.toiletPaper?.holdingPaper ?? false; },
      get paperAvailable() { return game.toiletPaper?.state === 'AVAILABLE'; },
      course: this.course,
      play: {
        get phase() {
          const play = game.director?.find<MakeHumanPlay>('makeHumanPlay');
          return play?.state === 'ACTIVE' ? 'playing' as const : play?.state === 'STARTING' ? 'asking' as const : 'idle' as const;
        },
      },
      get rewardWaiting() { return !!game.courseReward?.pending && game.pattyTreat.state === 'held'; },
      get rewardComing() { return !!game.courseReward?.pending && !!game.courseReward.running; },
      interactables: this.interactions.all,
      get current() { return game.interactions.current?.id ?? null; },
      screens: TV_SCREENS,
      surfaces,
      roomName: (x, z) => game.room.roomAt(x, z).name,
    };
  }

  /** Up he goes (MokeController decides whether he can: on his feet, nothing low overhead, under the height cap). */
  private jump(): void {
    const moke = this.moke;
    if (!moke || moke.animation.eating) return;
    moke.animation.cancelTrick();
    moke.controller.requestJump();
  }

  private bark(): void {
    if (!this.moke || !this.barkTimer.tryBark()) return;
    this.moke.animation.bark();
    this.audio.play('bark');
    this.barkedThisFrame = true;
    this.heist?.noteBark();
    this.delivery?.noteBark(this.moke.controller.position);
    this.rideOffer?.noteBark(this.moke.controller.position);
    this.conure.startle(this.moke.controller.position);
    this.barkForActivities = true;
  }

  private growl(): void {
    if (!this.moke) return;
    this.barkForActivities = true;
    this.moke.animation.growl();
    this.audio.play('growl');
    this.growledThisFrame = true;
  }

  /** Up on his hind legs at Malibu's cage; Malibu bounces and chirps back. The first time, he learns Malibu is his friend. */
  private playWithMalibu(): void {
    const moke = this.moke;
    if (!moke || !moke.animation.trick('beg', true)) return;
    this.conure.play(moke.controller.position);
    this.lastTrick = 'beg';
    const first = this.dogLogic.discover('malibu=friend', true);
    this.showVoiceBubble(first ? 'Malibu is my friend!' : MALIBU_LINES[Math.floor(Math.random() * MALIBU_LINES.length)]!);
  }

  /** A random trick (see Tricks.ts): not while in his bed, sniffing, or already doing one. */
  private startTrick(): void {
    const moke = this.moke;
    if (!moke || this.rest.holdsMoke || this.scent.active || moke.animation.performingTrick) return;
    if (this.kitchenBeg?.requestBeg() || this.dinnerBeg?.requestBeg()) return;
    const trick = pickTrick(Math.random, this.lastTrick, { carrying: moke.carrying, headroom: moke.controller.headroom });
    if (trick && moke.animation.trick(trick)) this.lastTrick = trick;
  }

  /** Sniff mode: which scents are noticeable from his nose, the wisps, his nose-down pose and the haze. */
  private updateSniff(dt: number, playing: boolean): void {
    if (!this.moke) return;
    const c = this.moke.controller;
    const p = this.moke.renderPosition;
    this.nose.set(p.x + Math.sin(c.heading) * SNIFF.noseForward, p.y + SNIFF.noseHeight, p.z + Math.cos(c.heading) * SNIFF.noseForward);
    this.scent.update(dt, this.nose);
    this.moke.sniffing = this.scent.active;
    this.wisps.update(dt, this.scent, this.nose, this.camera, this.gfx.drawingBufferSize.height);
    this.ui.setSniffing(playing && this.scent.active);
  }

  private showBarkBubble(): void {
    this.barkedThisFrame = false;
    const words = ['Arf!', 'Woof!', 'Arf!', 'Yip!'];
    this.showVoiceBubble(words[Math.floor(Math.random() * words.length)]!);
  }

  private showGrowlBubble(): void {
    this.growledThisFrame = false;
    const words = ['grrr…', 'grr!', 'tiny grrr…'];
    this.showVoiceBubble(words[Math.floor(Math.random() * words.length)]!);
  }

  /** The harness on (and the leash to the human's hand), or off. */
  private harnessOn(on: boolean): void {
    const moke = this.moke;
    if (!moke) return;
    // Going out: the human puts their shoes on (both socks, too) with his harness, and takes them off with it.
    this.heist?.human.visual.setGoingOut?.(on);
    if (!on) {
      this.harness?.dispose();
      this.harness = null;
      return;
    }
    // Up out of bed and nothing in his mouth: he's going out.
    this.rest.standUp();
    if (this.pickup?.carried) this.pickup.drop();
    this.harness?.dispose();
    this.harness = new Harness(this.dog.look.harness);
    this.harness.wear(moke.visual, this.heist?.human.visual.hands.left ?? null);
    this.scene.add(this.harness.leash);
  }

  /** At the Garage door: the ride takes over (the cinematic, then the drive). */
  private startRide(): void {
    if (!this.ride || !this.moke) return;
    this.watchTv?.stop();
    this.ui.setPrompt(null, null);
    this.fsdPath.update(0, null, null);
    this.ui.setObjective('Going for a ride!');
    this.ui.showToast(this.rideControls(), 6000);
    this.ride.start();
  }

  /** The ride's buttons, in the player's own controls. */
  private rideControls(): string {
    const mode = this.input.mode;
    if (mode === 'touch') return 'On the ride: drag to look around, the paw (or Trick) changes the view, Bark, Jump puts his head in or out.';
    const g = (a: Action) => actionGlyph(a, mode) ?? '';
    const look = mode === 'gamepad' ? 'right stick' : 'mouse';
    return `On the ride: ${look} look around · ${g('interact')} or ${g('trick')} change the view · ${g('bark')} bark · ${g('jump')} head in or out`;
  }

  /** While the ride has the screen: its own buttons, the ride, the leash and the human's words, then its picture. */
  /** The Garage door pulses blue when he's near it or looks at it, while a ride can be asked for there. */
  private updateGarageGlow(dt: number, playing: boolean): void {
    const c = this.moke?.controller;
    const available = playing && !!c && !this.ride?.active && (this.rideOffer?.garageRide.enabled ?? false);
    this.garageGlow.update(dt, !!c && doorGlowWanted({ x: c.position.x, z: c.position.z, heading: c.heading }, available));
  }

  private updateRide(dt: number, elapsed: number, enteredPlay: boolean): void {
    const ride = this.ride!;
    const playing = this.state === 'playing';
    const input = this.input.state;
    if (playing && !enteredPlay) {
      if (input.wasPressed('autopilot')) this.setFsd(!this.fsdOn);
      if (input.wasPressed('bark') && this.barkTimer.tryBark()) {
        this.audio.play('bark');
        ride.bark();
      }
      // The paw and Trick both change the view (owner); Jump puts his head in or out.
      if (input.wasPressed('interact') || input.wasPressed('trick')) ride.nextView();
      if (input.wasPressed('jump')) ride.toggleHead();
    }
    // Looking around turns his head (mouse right / stick right: he looks right; down: he looks down).
    input.getLookDelta(this.lookDelta);
    if (playing) {
      const k = MOUSE.sensitivity * MOUSE.sensitivityScale;
      ride.look(-this.lookDelta.x * k, -this.lookDelta.y * k * (MOUSE.invertY ? -1 : 1));
    }
    this.barkTimer.update(playing ? dt : 0);
    this.updateRideExcitement(playing ? dt : 0);
    this.input.touchLookOnly = true;
    this.ui.setRideHome(this.state === 'paused' && ride.driving);
    this.ui.setRideView(true, ride.driving ? ride.viewName : null, ride.returning);
    this.gfx.syncSize(this.camera);
    ride.update(playing ? dt : 0, this.camera.aspect, this.fsdOn);
    this.harness?.update();
    // The human's words float near the top of the screen while they're out.
    this.ui.placeSpeech(this.gfx.canvas.clientWidth / 2, 0);
    if (this.ride?.active) ride.render(this.gfx.renderer);
    else this.gfx.render(this.scene, this.camera);
    this.frameStats.record(elapsed);
    this.debug.update(dt);
  }

  /** The committed door request quiets as soon as the human begins harness preparation. */
  private updateRideExcitement(dt: number): void {
    const waiting = !!this.rideOffer?.anticipatingRide && !this.ride?.active;
    if (!this.rideExcitement.update(dt, waiting) || !this.moke || !this.barkTimer.tryBark()) return;
    this.audio.play('bark'); // always playful; no NPC/activity bark side effects
    if (this.ride?.active) this.ride.bark();
    else this.moke.animation.bark();
  }

  /** Home from the ride: their bodies where the cinematic left them, the human back to their day, a Dog Logic moment. */
  private endRide(dogAt: readonly [number, number], dogHeading: number, humanAt: readonly [number, number], humanHeading: number): void {
    const moke = this.moke;
    const human = this.heist?.human;
    if (moke) {
      moke.controller.teleport({ x: dogAt[0], y: 0, z: dogAt[1] }, dogHeading);
      if (moke.visual.object.parent !== this.scene) this.scene.add(moke.visual.object);
    }
    if (human) {
      human.controller.teleport({ x: humanAt[0], y: 0, z: humanAt[1] }, humanHeading);
      if (human.visual.object.parent !== this.scene) this.scene.add(human.visual.object);
    }
    this.harnessOn(false);
    this.rideOffer?.home();
    // FSD picks up from scratch (whatever it was doing before the ride is long over).
    if (this.fsdOn) this.fsd?.reset();
    this.ui.setObjective(null);
    this.ui.setRideHome(false);
    this.ui.setRideView(false, null);
    this.input.touchLookOnly = false;
    this.dogLogic.discover('car+window=wind');
    this.showVoiceBubble('Best day ever! Wind in my ears!');
    this.followCamera.recenterBehind(this.updateCameraTarget());
  }

  /**
   * The holidays on or off, from the settings and the calendar. Halloween (D30): the decorations and the shelf by the
   * door. Christmas (D38): Santa's sleigh joins the rides. Either: the costume button and every dog's costume for it.
   * Called at start and whenever the settings change.
   */
  private applySeason(): void {
    this.halloween = halloweenOn(this.settings.halloween);
    this.christmas = christmasOn(this.settings.christmas);
    this.season = activeSeason(this.settings);
    this.halloweenDecor.visible = this.halloween;
    this.christmasDecor.visible = this.christmas;
    this.room.tv.setChristmas(this.christmas);
    this.frontDoor.setHalloween(this.halloween);
    this.ui.setHoliday(this.season !== null, this.settings.costumes);
    this.preview?.setCostumes(this.settings.costumes ? this.season : null);
    this.dressDog();
  }

  /** The dog being played in their costume for the holiday, or out of it. Presentation only (D14). */
  private dressDog(): void {
    const visual = this.moke?.visual;
    if (!visual) return;
    if (!this.season || !this.settings.costumes) {
      this.costume?.takeOff();
      return;
    }
    const kind = costumeFor(this.dog, this.season);
    if (this.costume?.kind !== kind) {
      this.costume?.dispose();
      this.costume = new DogCostume(kind);
    }
    this.costume.wear(visual);
  }

  private showVoiceBubble(text: string): void {
    if (!this.moke) return;
    const v = this.screenPoint.copy(this.moke.renderPosition);
    v.y += 0.5;
    v.project(this.camera);
    if (v.z > 1) return; // behind the camera
    const canvas = this.gfx.canvas;
    this.ui.showBark(((v.x + 1) / 2) * canvas.clientWidth, ((1 - v.y) / 2) * canvas.clientHeight, text);
  }

  /** Chooses what E would do now and shows it as "E — …" (hidden outside play). */
  private updateInteractionPrompt(playing: boolean): void {
    const current = playing && this.moke && !this.toiletPaper?.grabbing && !this.toiletPaper?.holdingPaper
      ? this.interactions.update(this.moke.controller) : null;
    this.ui.setPrompt(current ? 'interact' : null, current?.label ?? null);
  }

  /** What the camera follows: Moke as rendered this frame (or the spawn point before he exists). */
  private updateCameraTarget(): CameraTarget {
    const target = this.cameraTarget;
    if (this.moke) {
      const c = this.moke.controller;
      target.position.copy(this.moke.renderPosition);
      target.heading = c.heading;
      target.speed = c.actualSpeed;
      target.headroom = c.headroom;
      target.rest = this.moke.animation.state.rest;
    } else {
      target.position.copy(this.room.spawn.position);
      target.heading = this.room.spawn.heading;
    }
    return target;
  }

  /** Each fixed step: the dog activities see what Moke and the human are up to, and a couple of Dog Logic moments. */
  private updateDogActivities(step: number): void {
    const moke = this.moke;
    const heist = this.heist;
    if (!moke || !heist || !this.director) return;
    const human = heist.human;
    const c = moke.controller;
    const ctx: DogActivityContext = {
      moke: {
        position: c.position,
        speed: c.actualSpeed,
        carrying: this.toiletPaper?.holdingPaper ? 'paper' : this.pickup?.carried?.id ?? null,
        barked: this.barkForActivities,
        trick: moke.animation.performingTrick,
        sniffing: this.scent.active,
        napSpot: this.rest.lying ? this.rest.spot.id : null,
      },
      human: {
        position: human.controller.position,
        available: this.routine.available && !heist.heist.running,
        seesMoke: human.brain.seesMoke,
        engaged: this.reactions.engaged,
      },
      heistRunning: heist.heist.running,
    };
    this.barkForActivities = false;
    this.course.update(step, c, this.room.roomAt(c.position.x, c.position.z).id === 'backyard');
    this.courseAssist.update(c);
    this.director.update(step, ctx);

    // KITCHEN = FOOD?: hanging about the stove while dinner cooks.
    const food = this.household.foodScent;
    const byStove = this.routine.effect === 'cooking' && Math.hypot(c.position.x - food.position.x, c.position.z - food.position.z) < 2.2;
    this.nearStoveFor = byStove ? this.nearStoveFor + step : 0;
    if (this.nearStoveFor > 3) {
      this.nearStoveFor = -Infinity;
      this.dogLogic.discover('kitchen=food?', true);
    }
    // BARK = ATTENTION: barking until the human gives in.
    const attending = this.reactions.kind === 'attend';
    if (attending && !this.wasAttending) this.dogLogic.discover('bark=attention', true);
    this.wasAttending = attending;
  }

  /** Napping: little z's over him and the edges of the screen dim softly. */
  private updateNapping(dt: number, playing: boolean): void {
    const napping = playing && this.rest.lying;
    this.ui.setNapping(napping);
    if (!napping) {
      this.zzzIn = 1.2;
      return;
    }
    this.zzzIn -= dt;
    if (this.zzzIn <= 0) {
      this.zzzIn = DOG_ACTIVITIES.perfectNap.zzzEvery;
      const words = ['z…', 'Zz…', 'zzz…'];
      this.showVoiceBubble(words[Math.floor(Math.random() * words.length)]!);
    }
  }

  private registerDebugSections(): void {
    const info = this.gfx.renderer.info;
    const deg = (rad: number) => `${((rad * 180) / Math.PI).toFixed(0)}°`;
    this.debug.addSection('Frame', () => {
      const { width, height } = this.gfx.drawingBufferSize;
      return {
        fps: this.frameStats.fps.toFixed(0),
        'avg / worst': `${this.frameStats.averageMs.toFixed(1)} / ${this.frameStats.worstMs.toFixed(1)} ms`,
        'draw calls': info.render.calls,
        triangles: info.render.triangles.toLocaleString(),
        quality: `${this.quality}${QUALITY[this.quality].adaptive ? ` (cap ${this.gfx.pixelRatioCap.toFixed(2)})` : ''}`,
        'pixel ratio': this.gfx.pixelRatio.toFixed(2),
        buffer: `${width}×${height}`,
      };
    });
    this.debug.addSection('Game', () => ({
      state: this.state,
      'pointer lock': this.input.pointerLockSupported ? (this.input.isPointerLocked ? 'locked' : 'free') : 'unsupported',
      'fixed step': `${(this.fixedStep.step * 1000).toFixed(2)} ms`,
      audio: `${this.audio.status}${this.audio.musicPlaying ? ` · music: ${this.audio.musicPlaying}` : ''}`,
      session: `${this.audio.session} · stopped ${this.audio.stops}× · restarted ${this.audio.restarts}×`,
      'audio log': this.audio.log,
      speech: this.announcer.available ? this.announcer.status : 'unavailable',
      barks: this.barkTimer.count,
    }));
    this.debug.addSection('Moke', (): DebugValues => {
      if (!this.moke) return { status: 'not spawned' };
      const c = this.moke.controller;
      const p = c.position;
      return {
        dog: `${this.dog.name} (Dog Logic: ${this.logicMemory.key})`,
        position: `${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)}`,
        speed: `${c.actualSpeed.toFixed(2)} m/s (aim ${c.locomotion.targetSpeed.toFixed(2)})`,
        gait: c.gait,
        heading: deg(c.heading),
        'turn rate': `${deg(c.locomotion.turnRate)}/s`,
        grounded: c.grounded,
        headroom: `${c.headroom.toFixed(2)} m (duck ${this.moke.animation.state.crouch.toFixed(2)})`,
        rest: `${this.rest.phase} (pose ${this.moke.animation.state.rest.toFixed(2)})`,
        trick: this.moke.animation.state.trick ?? '—',
        visual: this.visualChoice ? `${this.visualChoice.kind}${this.visualChoice.notes.length ? ` (${this.visualChoice.notes.length} note${this.visualChoice.notes.length > 1 ? 's' : ''}, see console)` : ''}` : '—',
        'looking at': this.attention.focus ? 'scent' : (this.attention.target?.id ?? '—'),
        'sit / stretch': `${this.moke.animation.state.sit.toFixed(2)} / ${this.moke.animation.state.stretch.toFixed(2)}`,
      };
    });
    this.debug.addSection('Interaction', (): DebugValues => {
      const current = this.interactions.current;
      const values: DebugValues = {
        registered: this.interactions.count,
        current: current ? `${current.type} "${current.label}"` : '—',
        carrying: this.pickup?.carried?.name ?? '—',
      };
      if (current && this.moke) {
        const p = this.moke.controller.position;
        values.distance = `${Math.hypot(current.position.x - p.x, current.position.z - p.z).toFixed(2)} m (id ${current.id})`;
      }
      return values;
    });
    this.debug.addSection('Scent', (): DebugValues => {
      const values: DebugValues = {
        sniff: this.scent.active ? `on (${this.scent.intensity.toFixed(2)})` : 'off',
        sources: this.scent.sourceCount,
      };
      this.scent.hits.forEach((hit, i) => {
        values[i === 0 ? 'nearby' : ' '.repeat(i)] = `${hit.source.label} (${hit.source.category}) ${hit.distance.toFixed(1)} m · ${hit.intensity.toFixed(2)}`;
      });
      return values;
    });
    this.debug.addSection('Physics', (): DebugValues => {
      if (!this.physics) return { status: 'loading' };
      return {
        status: `Rapier ${this.physics.version}`,
        colliders: this.physics.colliderCount,
        bodies: this.physics.bodyCount,
        props: this.props
          .map((p) => `${p.id} ${p.carried ? 'carried' : p.body.sleeping ? 'asleep' : `${p.body.speed.toFixed(1)} m/s`}`)
          .join(' · '),
      };
    });
    this.debug.addSection('Input', () => {
      const move = this.input.state.getMoveAxis(this.moveAxis);
      return {
        mode: this.input.mode,
        viewport: `${window.innerWidth}×${window.innerHeight} ${matchMedia('(orientation: portrait)').matches ? 'portrait' : 'landscape'} · DPR ${window.devicePixelRatio}`,
        held: this.input.state.heldActions().join(' ') || '—',
        move: `${move.x.toFixed(2)}, ${move.y.toFixed(2)}`,
        gamepad: this.input.gamepad.connected ? this.input.gamepad.name : '—',
        mapping: this.input.gamepad.mapping || '—',
        buttons: this.input.gamepad.connected ? this.input.gamepad.layout : '—',
      };
    });
    this.debug.addSection('Sock Heist', (): DebugValues => {
      const runtime = this.heist;
      if (!runtime) return { status: 'not set up' };
      const { heist, human } = runtime;
      const b = human.brain;
      const p = human.controller.position;
      return {
        phase: `${heist.phase} (${heist.elapsed.toFixed(0)} s)`,
        human: `${b.state} ${b.timeInState.toFixed(1)} s`,
        'sees Moke': b.seesMoke,
        frustration: `${b.frustration.toFixed(1)} / ${HUMAN.chase.giveUpAt}`,
        holding: [b.hasSock ? 'sock' : '', b.hasTreat ? 'treat' : ''].filter(Boolean).join(' + ') || '—',
        'human at': `${p.x.toFixed(2)}, ${p.z.toFixed(2)} · ${human.controller.speed.toFixed(2)} m/s`,
        treat: heist.treat.state,
        events: this.events.recent.join(' › ') || '—',
      };
    });
    this.debug.addSection('Dog activities', (): DebugValues => {
      const values: DebugValues = {};
      for (const a of this.director?.activities ?? []) values[a.name] = `${a.state} ${a.stateTime.toFixed(0)} s · ✓${a.successes}`;
      values.reaction = this.reactions.kind ?? '—';
      return values;
    });
    this.debug.addSection('Human routine', (): DebugValues => {
      const r = this.routine;
      const c = this.heist?.human.controller;
      return {
        doing: r.role ? `role: ${r.role.id}` : r.activity ? `${r.activity.name} (${r.phase})` : r.phase,
        animation: this.heist?.human.animation.animState ?? '—',
        place: r.place?.id ?? '—',
        target: this.heist?.human.brain.intent.goal ? `${this.heist.human.brain.intent.goal.x.toFixed(2)}, ${this.heist.human.brain.intent.goal.z.toFixed(2)}` : '—',
        'time left': r.phase === 'doing' ? `${r.stepLeft.toFixed(0)} s` : '—',
        'phase elapsed': `${r.phaseElapsed.toFixed(1)} s`,
        room: c ? this.room.roomAt(c.position.x, c.position.z).name : '—',
        seat: c ? `${c.seat ? 'on seat' : 'standing'} (${c.seatBlend.toFixed(2)})${c.stuckFor > 0 ? ` · stuck ${c.stuckFor.toFixed(1)} s` : ''}` : '—',
        attention: this.heist
          ? `${this.heist.human.brain.intent.lookAt ? 'on a target' : 'free'} · ${this.heist.human.animation.attention.toFixed(2)} · yaw ${Math.round((this.heist.human.animation.gazeYaw * 180) / Math.PI)}°`
          : '—',
        'with Moke': this.reactions.kind ?? '—',
        bowls: `food ${this.bowls.level('food').toFixed(2)} · water ${this.bowls.level('water').toFixed(2)}${this.bowlRefill?.busy ? ` · refilling (${this.bowlRefill.step})` : this.bowlRefill?.pending.length ? ' · refill due' : ''}`,
        previous: r.last ?? '—',
      };
    });
    this.debug.addSection('Camera', () => this.followCamera.debugInfo());
  }
}
