import { CONTROL_HINTS, FACE_BUTTON_LAYOUTS, GAMEPAD_CONTROL_HINTS, KEY_BINDINGS, TOUCH_CONTROL_HINTS, type Action, type FaceButtonLayout, type GamepadControlHint } from '../config/input';
import type { DogLogicEntry } from '../config/dogLogic';
import { DOGS, dogText, type DogProfile } from '../config/dogs';
import { swipeStep } from '../core/DogSelection';
import { DOG_SELECT } from '../config/dogSelect';
import type { InputMode } from '../core/InputMode';
import { keyLabel } from '../core/InputState';
import { MUSIC_CHOICES, MUSIC_VOLUME_RANGE, SENSITIVITY_RANGE, type MusicChoice, type PlayerSettings } from '../core/PlayerSettings';
import { CHRISTMAS_CHOICES, HALLOWEEN_CHOICES, type ChristmasChoice, type HalloweenChoice } from '../config/seasons';
import { actionGlyph, onboardingRows } from './ControlGlyphs';
import { FEEDBACK, SITE } from '../config/site';
import { FeedbackDialog } from './FeedbackDialog';
import { Fireworks } from './Fireworks';

export type Screen = 'loading' | 'menu' | 'select' | 'paused' | 'error';

export interface UIHandlers {
  onPlay(): void;
  onResume(): void;
  /** The FSD (Full Self Dog) button. */
  onFsd?(): void;
  /** A tap or click on the full-screen TV: stop watching. */
  onTvExit?(): void;
  /** Going for a ride: Head Home in the HUD or pause menu. */
  onRideHome?(): void;
  /** Going for a ride: the Change View button (on the road, in the FSD button's place). */
  onRideView?(): void;
}

/** Choose Your Dog: what the screen's buttons, taps and swipes ask for. */
export interface DogSelectHandlers {
  /** The arrows, or a swipe: −1 the previous dog, 1 the next. */
  onStep(step: -1 | 1): void;
  /** A dog's name chip (by index), or a tap or click on the stage at `ndcX` (−1..1 across the screen). */
  onPick(index: number): void;
  onTap(ndcX: number): void;
  onBegin(): void;
  /** Holidays only: the costume button (costumes on or off). */
  onCostume(): void;
}

/**
 * HTML/CSS overlays: loading, start menu, pause, controls, error, and the light in-game HUD.
 * The markup lives in index.html; this class only wires behaviour and swaps screens.
 * Created before the game, so it can still show an error if the game fails to start.
 */
export class UIManager {
  private readonly screens: Record<Screen, HTMLElement>;
  private readonly loadingFill: HTMLElement;
  private readonly loadingTrack: HTMLElement;
  private readonly loadingDetail: HTMLElement;
  private readonly controlsDialog: HTMLDialogElement;
  private readonly aboutDialog: HTMLDialogElement;
  private readonly feedbackDialog: FeedbackDialog;
  private readonly toast: HTMLElement;
  private readonly pointerHint: HTMLElement;
  private readonly errorDetail: HTMLElement;
  private readonly prompt: HTMLElement;
  private readonly promptKey: HTMLElement;
  private readonly promptLabel: HTMLElement;
  private promptText: string | null = null;
  private promptAction: Action | null = null;
  private promptLabelText: string | null = null;
  /** The on-screen touch controls (TouchInput listens on this). */
  readonly touchRoot: HTMLElement;
  private readonly touchActions: HTMLElement;
  private readonly touchInteractLabel: HTMLElement;
  private readonly onboarding: HTMLElement;
  private onboardingTimer: number | undefined;
  private inputMode: InputMode = 'keyboard';
  private speechTimer: number | undefined;
  private discoveryTimer: number | undefined;
  private napTimer = 0;
  private completeTimer = 0;
  private courseTimer = 0;
  private fireworks: Fireworks | null = null;
  private discoveryShowing: string | null = null;
  private readonly discoveryQueue: { first: boolean; durationMs: number; entry: DogLogicEntry }[] = [];
  private objective: string | null = null;
  private readonly sniffVignette: HTMLElement;
  private readonly barkBubble: HTMLElement;
  private sniffing = false;
  private readonly hud: HTMLElement;
  private resting = false;
  private handlers: UIHandlers | null = null;
  private selectHandlers: DogSelectHandlers | null = null;
  private settingsCurrent: PlayerSettings | null = null;
  private settingsChanged: ((settings: PlayerSettings) => void) | null = null;
  private toastTimer: number | undefined;
  private announceTimer: number | undefined;
  /** The dog being played: every line the game shows goes through `t`, so it says their name (see dogText). */
  private dog: DogProfile = DOGS[0]!;

  constructor(private readonly doc: Document = document) {
    this.screens = {
      loading: this.el('screen-loading'),
      menu: this.el('screen-menu'),
      select: this.el('screen-select'),
      paused: this.el('screen-pause'),
      error: this.el('screen-error'),
    };
    this.loadingFill = this.el('loading-fill');
    this.loadingTrack = this.el('loading-track');
    this.loadingDetail = this.el('loading-detail');
    this.controlsDialog = this.el<HTMLDialogElement>('controls-dialog');
    this.aboutDialog = this.el<HTMLDialogElement>('about-dialog');
    // On im-dog.com the site Worker takes feedback on the same origin; elsewhere only if a local test says where.
    const served = SITE.hosts.includes(doc.location?.hostname ?? '');
    this.feedbackDialog = new FeedbackDialog(doc, import.meta.env.VITE_FEEDBACK_ENDPOINT || (served ? FEEDBACK.endpoint : ''));
    this.toast = this.el('toast');
    this.pointerHint = this.el('pointer-hint');
    this.errorDetail = this.el('error-detail');
    this.prompt = this.el('interact-prompt');
    this.promptKey = this.el('interact-key');
    this.promptLabel = this.el('interact-label');
    this.sniffVignette = this.el('sniff-vignette');
    this.barkBubble = this.el('bark-bubble');
    this.hud = this.el('hud');
    this.touchRoot = this.el('touch-controls');
    this.touchActions = this.touchRoot.querySelector<HTMLElement>('.touch-actions') ?? this.touchRoot;
    this.touchInteractLabel = this.el('touch-interact-label');
    this.onboarding = this.el('onboarding');

    this.el('btn-play').addEventListener('click', () => this.handlers?.onPlay());
    this.el('btn-resume').addEventListener('click', () => this.handlers?.onResume());
    this.el('btn-ride-home').addEventListener('click', () => this.handlers?.onRideHome?.());
    this.el('btn-ride-home-now').addEventListener('click', (e) => {
      e.stopPropagation();
      this.handlers?.onRideHome?.();
      (e.currentTarget as HTMLElement).blur();
    });
    this.el('btn-ride-view').addEventListener('click', (e) => {
      this.handlers?.onRideView?.();
      (e.currentTarget as HTMLElement).blur();
    });
    this.el('btn-fsd').addEventListener('click', (e) => {
      this.handlers?.onFsd?.();
      // Back to the game: no lingering focus ring, and Space/Enter keep meaning jump/interact.
      (e.currentTarget as HTMLElement).blur();
    });
    this.el('tv-view').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.handlers?.onTvExit?.();
    });
    this.el('btn-retry').addEventListener('click', () => location.reload());
    this.el('btn-controls-close').addEventListener('click', () => this.controlsDialog.close());
    this.el('btn-about-close').addEventListener('click', () => this.aboutDialog.close());
    for (const button of doc.querySelectorAll('[data-open-controls]')) {
      button.addEventListener('click', () => this.openControls());
    }
    for (const button of doc.querySelectorAll('[data-open-about]')) {
      button.addEventListener('click', () => this.openAbout());
    }
    // Click on the dimmed backdrop closes the dialog.
    this.controlsDialog.addEventListener('click', (e) => {
      if (e.target === this.controlsDialog) this.controlsDialog.close();
    });
    this.aboutDialog.addEventListener('click', (e) => {
      if (e.target === this.aboutDialog) this.aboutDialog.close();
    });

    this.renderControls(this.el('controls-list'));
    this.setUpControlsTabs();
    this.setUpFullscreen();
    this.setUpDogSelect();
  }

  // ---- The dog being played

  /** A line for the player, with the chosen dog's name in it. */
  private t(text: string): string {
    return dogText(text, this.dog);
  }

  /**
   * The dog being played (Choose Your Dog): the HUD's lines say their name from now on, and so do the few fixed
   * texts that talk about the dog in play (marked `data-dog-text` / `data-dog-title` in index.html). The title
   * screen and the About page keep talking about the real Moke.
   */
  setDog(dog: DogProfile): void {
    this.dog = dog;
    for (const el of this.doc.querySelectorAll<HTMLElement>('[data-dog-text]')) {
      el.dataset.dogTextSource ??= el.textContent ?? '';
      el.textContent = dogText(el.dataset.dogTextSource, dog);
    }
    for (const el of this.doc.querySelectorAll<HTMLElement>('[data-dog-title]')) {
      el.dataset.dogTitleSource ??= el.title;
      el.title = dogText(el.dataset.dogTitleSource, dog);
    }
  }

  // ---- Choose Your Dog

  bindDogSelect(handlers: DogSelectHandlers): void {
    this.selectHandlers = handlers;
  }

  /** Fills the name chips (once per opening) and highlights `index`. */
  showDogSelect(dogs: readonly DogProfile[], index: number): void {
    const group = this.el('select-dogs');
    group.replaceChildren(
      ...dogs.map((dog, i) => {
        const chip = this.doc.createElement('button');
        chip.type = 'button';
        chip.className = 'select-chip';
        chip.setAttribute('role', 'radio');
        chip.textContent = dog.name;
        chip.dataset.dog = dog.id;
        chip.addEventListener('click', () => this.selectHandlers?.onPick(i));
        return chip;
      }),
    );
    this.setSelectedDog(dogs, index);
    this.el('select-title').textContent = DOG_SELECT.title;
    // Start on BEGIN, so Enter (or Space) begins straight away.
    this.el('btn-dog-begin').focus({ preventScroll: true });
  }

  /** The highlighted dog: its chip checked, its name and line on the card. */
  setSelectedDog(dogs: readonly DogProfile[], index: number): void {
    const dog = dogs[index];
    if (!dog) return;
    for (const [i, chip] of [...this.el('select-dogs').children].entries()) {
      const on = i === index;
      chip.setAttribute('aria-checked', String(on));
      (chip as HTMLElement).tabIndex = on ? 0 : -1;
    }
    this.el('select-name').textContent = dog.name;
    this.el('select-tagline').textContent = dog.tagline;
    this.screens.select.dataset.dog = dog.id;
  }

  /** The announcer's word over the start of play ("BEGIN!"), always on screen whether or not it was spoken. */
  showAnnouncement(text: string, durationMs: number): void {
    const el = this.el('announce');
    el.textContent = text;
    el.classList.remove('is-visible');
    void el.offsetWidth; // restart the animation
    el.classList.add('is-visible');
    window.clearTimeout(this.announceTimer);
    this.announceTimer = window.setTimeout(() => {
      el.classList.remove('is-visible');
      el.textContent = '';
    }, durationMs);
  }

  /** The arrows, BEGIN, and taps and swipes on the dogs themselves (mouse, pen or finger alike). */
  private setUpDogSelect(): void {
    this.el('btn-dog-prev').addEventListener('click', () => this.selectHandlers?.onStep(-1));
    this.el('btn-dog-next').addEventListener('click', () => this.selectHandlers?.onStep(1));
    this.el('btn-dog-begin').addEventListener('click', () => this.selectHandlers?.onBegin());
    this.el('btn-costume').addEventListener('click', () => this.selectHandlers?.onCostume());
    const stage = this.el('select-stage');
    let start: { id: number; x: number; y: number } | null = null;
    stage.addEventListener('pointerdown', (e) => {
      start = { id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    stage.addEventListener('pointerup', (e) => {
      if (!start || start.id !== e.pointerId) return;
      const step = swipeStep(e.clientX - start.x, e.clientY - start.y, DOG_SELECT.swipeMin);
      const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      start = null;
      if (step !== 0) this.selectHandlers?.onStep(step);
      else if (moved < 12) this.selectHandlers?.onTap((e.clientX / Math.max(1, this.doc.documentElement.clientWidth)) * 2 - 1);
    });
    stage.addEventListener('pointercancel', () => (start = null));
  }

  /**
   * FULLSCREEN (touch devices, menu and pause): offered only where the browser supports it (not iPhone
   * Safari) and when not already running as an installed app. It doesn't lock the orientation: portrait and
   * landscape both play well. Any refusal is simply ignored.
   */
  private setUpFullscreen(): void {
    const doc = this.doc as Document & { webkitFullscreenEnabled?: boolean };
    const supported = Boolean(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);
    const installed = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
    const buttons = [...doc.querySelectorAll<HTMLButtonElement>('[data-fullscreen]')];
    const label = () => {
      for (const button of buttons) button.textContent = doc.fullscreenElement ? 'EXIT FULLSCREEN' : 'FULLSCREEN';
    };
    for (const button of buttons) {
      button.hidden = !supported || installed;
      button.addEventListener('click', () => {
        if (doc.fullscreenElement) {
          void doc.exitFullscreen().catch(() => {});
          return;
        }
        const root = doc.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
        const request = root.requestFullscreen
          ? root.requestFullscreen({ navigationUI: 'hide' })
          : Promise.resolve(root.webkitRequestFullscreen?.());
        void request.catch(() => {});
      });
    }
    doc.addEventListener('fullscreenchange', label);
  }

  bind(handlers: UIHandlers): void {
    this.handlers = handlers;
  }

  /** Wires the pause-screen settings: shows `initial`, reports every change. */
  bindSettings(initial: PlayerSettings, onChange: (settings: PlayerSettings) => void): void {
    const slider = this.el<HTMLInputElement>('setting-sensitivity');
    const readout = this.el<HTMLOutputElement>('setting-sensitivity-value');
    const invert = this.el<HTMLInputElement>('setting-invert-y');
    const music = this.el<HTMLSelectElement>('setting-music');
    const volume = this.el<HTMLInputElement>('setting-music-volume');
    const volumeReadout = this.el<HTMLOutputElement>('setting-music-volume-value');
    const buttons = this.el<HTMLSelectElement>('setting-controller-buttons');
    const halloween = this.el<HTMLSelectElement>('setting-halloween');
    const christmas = this.el<HTMLSelectElement>('setting-christmas');
    const costumes = this.el<HTMLInputElement>('setting-costumes');
    const current = { ...initial };
    this.settingsCurrent = current;

    slider.min = String(SENSITIVITY_RANGE.min);
    slider.max = String(SENSITIVITY_RANGE.max);
    slider.step = String(SENSITIVITY_RANGE.step);
    slider.value = String(current.mouseSensitivity);
    invert.checked = current.invertY;
    music.value = current.music;
    buttons.value = current.controllerButtons;
    halloween.value = current.halloween;
    christmas.value = current.christmas;
    costumes.checked = current.costumes;
    volume.min = String(MUSIC_VOLUME_RANGE.min);
    volume.max = String(MUSIC_VOLUME_RANGE.max);
    volume.step = String(MUSIC_VOLUME_RANGE.step);
    volume.value = String(current.musicVolume);
    const showValue = () => (readout.textContent = `${current.mouseSensitivity.toFixed(2)}×`);
    const showVolume = () => (volumeReadout.textContent = `${Math.round(current.musicVolume * 100)}%`);
    showValue();
    showVolume();

    slider.addEventListener('input', () => {
      current.mouseSensitivity = Number(slider.value);
      showValue();
      onChange({ ...current });
    });
    invert.addEventListener('change', () => {
      current.invertY = invert.checked;
      onChange({ ...current });
    });
    music.addEventListener('change', () => {
      if ((MUSIC_CHOICES as readonly string[]).includes(music.value)) current.music = music.value as MusicChoice;
      onChange({ ...current });
    });
    volume.addEventListener('input', () => {
      current.musicVolume = Number(volume.value);
      showVolume();
      onChange({ ...current });
    });
    buttons.addEventListener('change', () => {
      if ((FACE_BUTTON_LAYOUTS as readonly string[]).includes(buttons.value)) current.controllerButtons = buttons.value as FaceButtonLayout;
      onChange({ ...current });
    });
    halloween.addEventListener('change', () => {
      if ((HALLOWEEN_CHOICES as readonly string[]).includes(halloween.value)) current.halloween = halloween.value as HalloweenChoice;
      onChange({ ...current });
    });
    christmas.addEventListener('change', () => {
      if ((CHRISTMAS_CHOICES as readonly string[]).includes(christmas.value)) current.christmas = christmas.value as ChristmasChoice;
      onChange({ ...current });
    });
    costumes.addEventListener('change', () => {
      current.costumes = costumes.checked;
      onChange({ ...current });
    });
    this.settingsChanged = onChange;
  }

  /** Going for a ride: HEAD HOME on the pause screen while out on the road. */
  setRideHome(show: boolean): void {
    this.el<HTMLButtonElement>('btn-ride-home').hidden = !show;
  }

  /**
   * Going for a ride: the FSD button gives way (`riding`), and on the road (`view`: the current view's name) the Change
   * View button takes its place.
   */
  setRideView(riding: boolean, view: string | null, returning = false): void {
    const button = this.el<HTMLButtonElement>('btn-ride-view');
    if (button.hidden !== (view === null)) button.hidden = view === null;
    if (view !== null && this.el('ride-view-name').textContent !== view) this.el('ride-view-name').textContent = view;
    const home = this.el<HTMLButtonElement>('btn-ride-home-now');
    home.hidden = view === null;
    home.disabled = returning;
    const label = returning ? 'Heading Home…' : 'Head Home';
    if (home.textContent !== label) home.textContent = label;
    // No walking on a ride: the move stick gives way (a drag anywhere looks around).
    document.documentElement.toggleAttribute('data-riding', riding);
    const fsd = this.el<HTMLButtonElement>('btn-fsd');
    if (fsd.hidden !== riding) {
      fsd.hidden = riding;
      this.el('fsd-status').hidden = riding;
    }
  }

  /** Going for a ride: black over the game (0..1), between the Garage and the road. */
  setFade(alpha: number): void {
    this.el('ride-fade').style.opacity = String(Math.min(1, Math.max(0, alpha)));
  }

  /** The costume setting changed elsewhere (the Choose Your Dog button): keep the pause screen in step and save it. */
  setCostumes(on: boolean): void {
    if (!this.settingsCurrent) return;
    this.settingsCurrent.costumes = on;
    this.el<HTMLInputElement>('setting-costumes').checked = on;
    this.settingsChanged?.({ ...this.settingsCurrent });
  }

  /** A holiday on or off (Halloween D30, Christmas D38): the costume button on Choose Your Dog shows only then. */
  setHoliday(on: boolean, costumes: boolean): void {
    const button = this.el<HTMLButtonElement>('btn-costume');
    button.hidden = !on;
    button.textContent = costumes ? 'COSTUME: ON' : 'COSTUME: OFF';
    button.setAttribute('aria-pressed', String(costumes));
  }

  /** Shows one full-screen overlay, or none (null) during play. */
  showScreen(screen: Screen | null): void {
    if (screen !== 'menu' && screen !== 'paused') this.closeControls();
    // Move focus before making the departing screen inert, including during its visual fade.
    for (const [name, element] of Object.entries(this.screens)) {
      if (name !== screen && element.contains(this.doc.activeElement)) {
        this.doc.querySelector<HTMLElement>('#viewport canvas')?.focus({ preventScroll: true });
      }
    }
    for (const [name, element] of Object.entries(this.screens)) {
      const active = name === screen;
      element.classList.toggle('is-active', active);
      element.inert = !active;
      element.setAttribute('aria-hidden', String(!active));
    }
    this.hud.setAttribute('aria-hidden', String(screen !== null));
    if (screen) this.screens[screen].querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
    if (screen !== null) {
      this.setPointerHint(false);
      this.setPrompt(null, null);
      this.setSniffing(false);
      this.setResting(false);
    }
  }

  setLoadingProgress(fraction: number, detail?: string): void {
    const clamped = Math.min(1, Math.max(0, fraction));
    this.loadingFill.style.transform = `scaleX(${clamped})`;
    this.loadingTrack.setAttribute('aria-valuenow', String(Math.round(clamped * 100)));
    if (detail !== undefined) this.loadingDetail.textContent = detail;
  }

  showToast(text: string, durationMs = 4000): void {
    this.toast.textContent = this.t(text);
    this.toast.classList.add('is-visible');
    this.toast.setAttribute('aria-hidden', 'false');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toast.classList.remove('is-visible');
      this.toast.setAttribute('aria-hidden', 'true');
    }, durationMs);
  }

  /** "Click to look around" — shown when play is running but the mouse isn't captured. */
  setPointerHint(visible: boolean): void {
    this.pointerHint.classList.toggle('is-visible', visible);
    this.pointerHint.setAttribute('aria-hidden', String(!visible));
  }

  /**
   * The active input method: keyboard + mouse, touch or controller. Prompts, hints and the on-screen touch
   * controls follow it (CSS reads `html[data-input]`).
   */
  setInputMode(mode: InputMode): void {
    this.inputMode = mode;
    this.doc.documentElement.dataset.input = mode;
    this.promptText = null; // re-render the prompt with the new glyph
    this.setPrompt(this.promptAction, this.promptLabelText);
  }

  /** FSD (Full Self Dog) on or off: the button lights up; off, the status line clears. */
  setFsd(on: boolean): void {
    const button = this.el('btn-fsd');
    if (button.getAttribute('aria-pressed') !== String(on)) button.setAttribute('aria-pressed', String(on));
    // "Engage FSD" to switch it on; "FSD Engaged!" while it drives.
    this.el('fsd-mark').textContent = on ? 'FSD Engaged!' : 'Engage FSD';
    if (!on) this.setFsdStatus('');
  }

  /** Watch TV: the show's name and channel, and how to stop, over the close-up (or off). */
  showTv(title: string | null): void {
    const view = this.el('tv-view');
    view.classList.toggle('is-visible', title !== null);
    view.setAttribute('aria-hidden', String(title === null));
    if (title !== null) {
      this.el('tv-title').textContent = title;
      // Restart the hint's fade.
      const hint = view.querySelector<HTMLElement>('.tv-hint');
      if (hint) {
        hint.style.animation = 'none';
        void hint.offsetWidth;
        hint.style.animation = '';
      }
    }
  }

  /** What Moke's up to while FSD drives ("Answering the door!"). Cheap to call every frame. */
  setFsdStatus(text: string): void {
    const status = this.el('fsd-status');
    const line = this.t(text);
    if (status.textContent !== line) status.textContent = line;
  }

  /** Whether play is running (the touch controls only show then). */
  setPlaying(playing: boolean): void {
    this.doc.documentElement.toggleAttribute('data-playing', playing);
    if (!playing) this.hideOnboarding();
  }

  /**
   * The contextual prompt: "E — Pick Up Sock" with a keyboard, "A — …" with a controller, and on touch the
   * big interact button lights up with the label beside it. Null hides it. Cheap to call every frame: the
   * DOM is only touched when something changes.
   */
  setPrompt(action: Action | null, label: string | null): void {
    const text = action && label ? `${this.inputMode}:${action}:${label}` : null;
    if (text === this.promptText) return;
    this.promptText = text;
    this.promptAction = action;
    this.promptLabelText = label;
    const glyph = action ? actionGlyph(action, this.inputMode) : null;
    if (action && label) {
      this.promptKey.textContent = glyph ?? keyLabel(KEY_BINDINGS[action][0] ?? '?');
      this.promptLabel.textContent = this.t(label);
      this.touchInteractLabel.textContent = this.t(label);
    }
    this.prompt.classList.toggle('is-visible', text !== null);
    this.prompt.setAttribute('aria-hidden', String(text === null || this.inputMode === 'touch'));
    this.touchActions.classList.toggle('has-target', text !== null && action === 'interact');
  }

  /**
   * A few seconds of "how to play" on the first play: key/button rows on a keyboard or controller; on touch,
   * labels on the stick and the look area (the buttons label themselves).
   */
  showOnboarding(mode: InputMode, durationMs = 7000): void {
    window.clearTimeout(this.onboardingTimer);
    if (mode === 'touch') {
      this.doc.documentElement.toggleAttribute('data-onboarding', true);
    } else {
      const list = this.el('onboarding-list');
      list.replaceChildren(
        ...onboardingRows(mode).map(([key, label]) => {
          const row = this.doc.createElement('li');
          const kbd = this.doc.createElement('kbd');
          kbd.textContent = key;
          row.append(kbd, label);
          return row;
        }),
      );
      this.onboarding.classList.add('is-visible');
      this.onboarding.setAttribute('aria-hidden', 'false');
    }
    this.onboardingTimer = window.setTimeout(() => this.hideOnboarding(), durationMs);
  }

  hideOnboarding(): void {
    window.clearTimeout(this.onboardingTimer);
    this.doc.documentElement.toggleAttribute('data-onboarding', false);
    this.onboarding.classList.remove('is-visible');
    this.onboarding.setAttribute('aria-hidden', 'true');
  }

  /** The soft warm haze at the edges of the view during sniff mode. */
  setSniffing(active: boolean): void {
    if (active === this.sniffing) return;
    this.sniffing = active;
    this.sniffVignette.classList.toggle('is-visible', active);
  }

  /** Lying in his bed: a quieter HUD with a soft "Resting…" note. */
  setResting(active: boolean): void {
    if (active === this.resting) return;
    this.resting = active;
    this.hud.classList.toggle('is-resting', active);
    this.el('rest-note').setAttribute('aria-hidden', String(!active));
  }

  /** Pops a comic bark ("Arf!") at a screen position (CSS pixels), e.g. above Moke's head. */
  showBark(x: number, y: number, text: string): void {
    const bubble = this.barkBubble;
    bubble.textContent = this.t(text);
    bubble.style.left = `${x}px`;
    bubble.style.top = `${y}px`;
    bubble.classList.remove('is-popping');
    void bubble.offsetWidth; // restart the animation
    bubble.classList.add('is-popping');
  }

  // ---- Sock Heist

  /** The human says something: a speech bubble for a moment (the game places it over their head each frame). */
  say(text: string, mood: string): void {
    // The human's line matters more than a controls reminder; they'd overlap near the top.
    window.clearTimeout(this.toastTimer);
    this.toast.classList.remove('is-visible');
    this.toast.setAttribute('aria-hidden', 'true');
    const bubble = this.el('speech-bubble');
    bubble.textContent = this.t(text);
    bubble.dataset.mood = mood;
    bubble.classList.add('is-visible');
    bubble.setAttribute('aria-hidden', 'false');
    window.clearTimeout(this.speechTimer);
    this.speechTimer = window.setTimeout(() => this.hideSpeech(), 1700 + text.length * 45);
  }

  get speaking(): boolean {
    return this.el('speech-bubble').classList.contains('is-visible');
  }

  /** Puts the bubble's tip at (x, y) CSS pixels, kept inside the screen. */
  placeSpeech(x: number, y: number): void {
    const bubble = this.el('speech-bubble');
    const half = bubble.offsetWidth / 2 + 12;
    const width = this.doc.documentElement.clientWidth;
    const height = this.doc.documentElement.clientHeight;
    const cx = Math.min(Math.max(x, half), width - half);
    // Pinned to the top, it sits below the objective line and the pause button.
    const cy = Math.min(Math.max(y, bubble.offsetHeight + 72), height - 120);
    bubble.style.left = `${cx}px`;
    bubble.style.top = `${cy}px`;
  }

  hideSpeech(): void {
    window.clearTimeout(this.speechTimer);
    const bubble = this.el('speech-bubble');
    bubble.classList.remove('is-visible');
    bubble.setAttribute('aria-hidden', 'true');
  }

  /** A short "what's going on" line (e.g. "Keep away!"), or null. Cheap to call every frame. */
  setObjective(text: string | null): void {
    if (text === this.objective) return;
    this.objective = text;
    const chip = this.el('heist-chip');
    if (text) chip.textContent = this.t(text);
    chip.classList.toggle('is-visible', text !== null);
    chip.setAttribute('aria-hidden', String(text === null));
  }

  /**
   * A Dog Logic moment ("SOCK = TREAT") for a few seconds. `first`: a brand-new discovery (or one he already knew).
   * Given an entry, the equation is drawn from it; several at once take turns.
   */
  showDiscovery(first: boolean, durationMs: number, entry?: DogLogicEntry): void {
    const card = this.el('discovery');
    if (entry && card.classList.contains('is-visible') && this.discoveryShowing !== entry.id) {
      this.discoveryQueue.push({ first, durationMs, entry });
      return;
    }
    if (entry) {
      this.discoveryShowing = entry.id;
      this.renderEquation(entry);
    }
    this.el('discovery-note').textContent = this.t(first ? 'Moke has learned something very important.' : 'Still true. Moke checked.');
    card.classList.remove('is-leaving');
    card.classList.add('is-visible');
    card.setAttribute('aria-hidden', 'false');
    window.clearTimeout(this.discoveryTimer);
    this.discoveryTimer = window.setTimeout(() => this.hideDiscovery(), durationMs);
  }

  hideDiscovery(): void {
    window.clearTimeout(this.discoveryTimer);
    const card = this.el('discovery');
    if (card.classList.contains('is-visible')) card.classList.add('is-leaving');
    card.classList.remove('is-visible');
    card.setAttribute('aria-hidden', 'true');
    this.discoveryShowing = null;
    const next = this.discoveryQueue.shift();
    if (next) window.setTimeout(() => this.showDiscovery(next.first, next.durationMs, next.entry), 450);
  }

  /**
   * Builds "ICON WORD + ICON WORD = WORD ICON" into the card, in pieces that stay whole (each term with the sign before
   * it), so a long one wraps between them on a narrow screen instead of running off it.
   */
  private renderEquation(entry: DogLogicEntry): void {
    const equation = this.el('discovery-equation');
    equation.replaceChildren();
    const icon = (name: string) => {
      const svg = this.doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'discovery-icon');
      svg.setAttribute('aria-hidden', 'true');
      const use = this.doc.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', `#icon-${name}`);
      svg.append(use);
      return svg;
    };
    const word = (text: string, className?: string) => {
      const span = this.doc.createElement('span');
      span.textContent = text;
      if (className) span.className = className;
      return span;
    };
    const piece = (...parts: Element[]) => {
      const span = this.doc.createElement('span');
      span.className = 'discovery-term';
      span.append(...parts);
      equation.append(span);
    };
    entry.left.forEach((term, i) => {
      if (i > 0) piece(word('+', 'discovery-equals'), icon(term.icon), word(term.word));
      else piece(icon(term.icon), word(term.word));
    });
    piece(word('=', 'discovery-equals'), word(entry.right.word), icon(entry.right.icon));
    equation.classList.toggle('is-long', entry.left.length > 1 || entry.right.word.length > 6);
  }

  /** How a nap felt: a row of five little signs (lit when true) and a few words. */
  showNap(kicker: string, signs: readonly { icon: string; lit: boolean; label: string }[], caption: string, durationMs = 5200): void {
    const card = this.el('nap-card');
    this.el('nap-kicker').textContent = this.t(kicker);
    card.classList.toggle('is-perfect', kicker !== 'Nap');
    const row = this.el('nap-icons');
    row.replaceChildren();
    for (const sign of signs) {
      const svg = this.doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', `nap-icon${sign.lit ? ' is-lit' : ''}`);
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', this.t(`${sign.label}: ${sign.lit ? 'yes' : 'no'}`));
      const use = this.doc.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', `#icon-${sign.icon}`);
      svg.append(use);
      row.append(svg);
    }
    this.el('nap-caption').textContent = this.t(caption);
    card.classList.add('is-visible');
    card.setAttribute('aria-hidden', 'false');
    window.clearTimeout(this.napTimer);
    this.napTimer = window.setTimeout(() => {
      card.classList.remove('is-visible');
      card.setAttribute('aria-hidden', 'true');
    }, durationMs);
  }

  /** Napping: the edges of the screen soften and dim a little. */
  setNapping(on: boolean): void {
    this.el('nap-vignette').classList.toggle('is-visible', on);
  }

  /** "Sock Heist Complete", with how long it took: over the game for `durationMs`, then it fades. No buttons. */
  showComplete(seconds: number, durationMs: number): void {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    this.el('complete-detail').textContent = `Sock returned. Treat eaten. Took ${m}:${String(s).padStart(2, '0')}.`;
    const card = this.el('complete-card');
    card.classList.add('is-visible');
    card.setAttribute('aria-hidden', 'false');
    window.clearTimeout(this.completeTimer);
    this.completeTimer = window.setTimeout(() => this.hideComplete(), durationMs);
  }

  /** Liam's Obstacle Course done: fireworks and "Moke is tired!" over the game for `durationMs`, then it fades. */
  showCourseComplete(detail: string, durationMs: number): void {
    this.el('course-detail').textContent = this.t(detail);
    const card = this.el('course-card');
    card.classList.add('is-visible');
    card.setAttribute('aria-hidden', 'false');
    this.fireworks ??= new Fireworks(this.el('fireworks') as HTMLCanvasElement);
    this.fireworks.start(Math.max(1, durationMs / 1000 - 1.5));
    window.clearTimeout(this.courseTimer);
    this.courseTimer = window.setTimeout(() => this.hideCourseComplete(), durationMs);
  }

  hideCourseComplete(): void {
    window.clearTimeout(this.courseTimer);
    const card = this.el('course-card');
    card.classList.remove('is-visible');
    card.setAttribute('aria-hidden', 'true');
    // Let the card fade before the last sparks go.
    window.setTimeout(() => {
      if (!card.classList.contains('is-visible')) this.fireworks?.stop();
    }, 600);
  }

  hideComplete(): void {
    window.clearTimeout(this.completeTimer);
    const card = this.el('complete-card');
    card.classList.remove('is-visible');
    card.setAttribute('aria-hidden', 'true');
  }

  openControls(): void {
    if (this.aboutDialog.open) this.aboutDialog.close();
    this.feedbackDialog.close();
    if (this.controlsDialog.open) return;
    this.showControlsGroup(this.inputMode);
    this.controlsDialog.showModal();
  }

  openAbout(): void {
    if (this.controlsDialog.open) this.controlsDialog.close();
    this.feedbackDialog.close();
    if (!this.aboutDialog.open) this.aboutDialog.showModal();
  }

  get controlsOpen(): boolean {
    return this.controlsDialog.open || this.aboutDialog.open || this.feedbackDialog.openNow;
  }

  closeControls(): void {
    if (this.controlsDialog.open) this.controlsDialog.close();
    if (this.aboutDialog.open) this.aboutDialog.close();
    this.feedbackDialog.close();
  }

  showFatalError(message: string): void {
    this.errorDetail.textContent = message;
    this.showScreen('error');
  }

  /** The Controls window's rows, one group per input (keyboard, gamepad, touch); the tabs show one group at a time. */
  private renderControls(list: HTMLElement): void {
    for (const hint of CONTROL_HINTS) {
      const row = this.doc.createElement('li');
      row.className = 'control-row';
      row.dataset.controlsGroup = 'keyboard';
      row.classList.toggle('is-soon', !hint.ready);

      const keys = this.doc.createElement('span');
      keys.className = 'control-keys';
      const labels =
        typeof hint.input === 'string' ? [hint.input] : hint.input.map((a) => keyLabel(KEY_BINDINGS[a][0] ?? '?'));
      for (const label of labels) {
        const kbd = this.doc.createElement('kbd');
        kbd.textContent = label;
        keys.appendChild(kbd);
      }

      const label = this.doc.createElement('span');
      label.className = 'control-label';
      label.textContent = hint.label;
      // Lines about the dog follow the one being played (setDog).
      if (hint.label.includes('Moke')) label.dataset.dogText = '';
      row.append(keys, label);

      if (!hint.ready) {
        const soon = this.doc.createElement('span');
        soon.className = 'soon';
        soon.textContent = 'soon';
        row.appendChild(soon);
      }
      list.appendChild(row);
    }

    this.renderHintGroup(list, GAMEPAD_CONTROL_HINTS, 'gamepad');
    this.renderHintGroup(list, TOUCH_CONTROL_HINTS, 'touch');
  }

  private renderHintGroup(list: HTMLElement, hints: readonly GamepadControlHint[], group: InputMode): void {
    for (const hint of hints) {
      const row = this.doc.createElement('li');
      row.className = `control-row controls-${group}`;
      row.dataset.controlsGroup = group;
      const keys = this.doc.createElement('span');
      keys.className = 'control-keys';
      const kbd = this.doc.createElement('kbd');
      kbd.textContent = hint.input;
      keys.appendChild(kbd);
      const label = this.doc.createElement('span');
      label.className = 'control-label';
      label.textContent = hint.label;
      if (hint.label.includes('Moke')) label.dataset.dogText = '';
      row.append(keys, label);
      list.appendChild(row);
    }
  }

  /** Tabs: click, or the arrow keys, Home and End between them (the usual tab pattern). */
  private setUpControlsTabs(): void {
    const tabs = [...this.controlsDialog.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => this.showControlsGroup(tab.dataset.controlsGroup as InputMode));
      tab.addEventListener('keydown', (event) => {
        const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        const target = tabs[(next + tabs.length) % tabs.length];
        this.showControlsGroup(target.dataset.controlsGroup as InputMode);
        target.focus();
      });
    });
  }

  /** Shows one input's controls (its rows and notes) and selects its tab. */
  private showControlsGroup(group: InputMode): void {
    const panel = this.el('controls-panel');
    for (const tab of this.controlsDialog.querySelectorAll<HTMLButtonElement>('[role="tab"]')) {
      const selected = tab.dataset.controlsGroup === group;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected) panel.setAttribute('aria-labelledby', tab.id);
    }
    panel.dataset.group = group; // the touch rows lay out differently (CSS)
    for (const item of panel.querySelectorAll<HTMLElement>('[data-controls-group]')) {
      item.hidden = item.dataset.controlsGroup !== group;
    }
  }

  private el<T extends HTMLElement = HTMLElement>(id: string): T {
    const element = this.doc.getElementById(id);
    if (!element) throw new Error(`UI element #${id} is missing from index.html`);
    return element as T;
  }
}
