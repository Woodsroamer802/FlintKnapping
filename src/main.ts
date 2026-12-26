import './style.css'
import {
  noiseMuted,
  noiseVolume,
  playMiss,
  playPlace,
  playShatter,
  playStrike,
  setNoiseMuted,
  setNoiseVolume,
  unlockAudio,
} from './audio.ts'
import {
  STONES,
  TOOLS,
  stoneById,
  toolById,
  type StoneDef,
  type StoneId,
  type ToolDef,
  type ToolId,
} from './data.ts'
import {
  STONE_PRICES,
  clearSigned,
  heatTreat,
  clamshellIcon,
  loadShells,
  priceLabel,
  readSigned,
  saleValue,
  saveShells,
  writeSigned,
  type Difficulty,
} from './market.ts'
import { POINTS, fluteSpec, pointPreviewPath, type PointId } from './points.ts'
import {
  SAMPLE_COUNT,
  angleAt,
  angleDelta,
  applyFluteStrike,
  applyStrike,
  barBands,
  fluteBarBands,
  hitZoneScale,
  clamp,
  createPiece,
  createSpall,
  gradePiece,
  indexAt,
  isFluteTool,
  massOutside,
  nearestEdge,
  progressOf,
  stepNear,
  setActivePoint,
  setFreestyle,
  isFreestyle,
  targetRadius,
  type Flaw,
  type FluteScar,
  type Scar,
  type StonePiece,
  type StrikeResult,
  type StrikeSpot,
} from './stone.ts'

type Screen = 'stone' | 'point' | 'blank' | 'tool' | 'diff' | 'play' | 'result'
type BlankId = 'cobble' | 'spall'

const TUTORIAL_KEY = 'flintknapping-tutorial-seen'
const SAVE_KEY = 'flintknapping-progress'
const PLAY_MS_KEY = 'flintknapping-play-ms'
const AD_DUE_KEY = 'flintknapping-ad-due'
type Phase = 'place' | 'accuracy' | 'power' | 'length' | 'resolve'

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  size: number
  color: string
}

const appElement = document.querySelector<HTMLDivElement>('#app')
if (!appElement) throw new Error('Missing #app')
const app: HTMLDivElement = appElement

const SAMPLE_DRAW = 128

const state = {
  screen: 'stone' as Screen,
  stoneId: null as StoneId | null,
  pointId: null as PointId | 'freestyle' | null,
  blank: 'cobble' as BlankId,
  heated: false,
  difficulty: 'easy' as Difficulty,
  difficultyPicked: false,
  toolId: null as ToolId | null,
  shells: loadShells(),
  sold: false,
  paid: 0,
  piece: null as StonePiece | null,
  startMass: 1,
  seed: 1,
  phase: 'place' as Phase,
  spot: null as StrikeSpot | null,
  accuracy: 0,
  power: 0,
  length: 0.5,
  travel: 0,
  result: null as StrikeResult | null,
  grade: null as ReturnType<typeof gradePiece> | null,
  lockUntil: 0,
  tutorial: false,
  resumePlay: false,
  settingsOpen: false,
  breakSaved: false,
  ad: null as null | 'interstitial' | 'double' | 'save',
  adNote: '',
  saveWarn: false,
  pointInfo: false,
  stoneInfo: false,
  prepInfo: null as null | 'heat' | 'spall',
  toolInfo: false,
  blankPicked: false,
  heatPicked: false,
  activeHint: null as ToolHint | null,
  pouchHintTools: [] as ToolId[],
}

const motion = {
  arrow: 0,
  arrowDir: 1,
  ball: 0,
  ballDir: 1,
  slider: 0,
  sliderDir: 1,
  circleR: 64,
  aimR: 64,
  targetR: 7,
  dotR: 8,
}

let playMs = readNumber(PLAY_MS_KEY, 0)
let adDueMs = readNumber(AD_DUE_KEY, 0) || nextAdDue()
let playTick = 0

let canvas: HTMLCanvasElement | null = null
let ctx: CanvasRenderingContext2D | null = null
let particles: Particle[] = []
let raf = 0
let lastTime = 0
let layout = { cx: 0, cy: 0, scale: 1, width: 0, height: 0 }

function stone(): StoneDef {
  if (!state.stoneId) throw new Error('No stone selected')
  const base = stoneById(state.stoneId)
  return state.heated ? heatTreat(base) : base
}

function purse(): string {
  return `<p class="purse" aria-label="${state.shells} shells"><span>${state.shells}</span>${clamshellIcon()}</p>`
}

function settingsButton(): string {
  return `<button class="settings-btn" data-action="open-settings" type="button" aria-label="Settings">Settings</button>`
}

function topEnd(): string {
  return `<div class="top-end">${purse()}</div>`
}

function readNumber(key: string, fallback: number): number {
  try {
    const raw = localStorage.getItem(key)
    const value = raw === null ? fallback : Number(raw)
    return Number.isFinite(value) ? value : fallback
  } catch {
    return fallback
  }
}

function writeNumber(key: string, value: number): void {
  try {
    localStorage.setItem(key, String(Math.max(0, Math.round(value))))
  } catch {
    // The clock still runs for this sitting.
  }
}

function nextAdDue(): number {
  return 180000 + Math.floor(Math.random() * 120000)
}

function flushPlayClock(): void {
  // playTick is only set while the bench is visible, so the elapsed slice is knapping time
  // even if this flush runs just after leaving the bench or hiding the page.
  if (playTick) playMs += Math.max(0, Date.now() - playTick)
  playTick = state.screen === 'play' && document.visibilityState === 'visible' ? Date.now() : 0
  writeNumber(PLAY_MS_KEY, playMs)
  writeNumber(AD_DUE_KEY, adDueMs)
}

function queueEndAd(): void {
  flushPlayClock()
  if (playMs >= adDueMs) state.ad = 'interstitial'
}

function pointWorth(): number {
  if (!state.pointId || !state.grade) return 0
  const base = saleValue(
    state.pointId,
    state.grade.score,
    state.difficulty,
    state.stoneId ?? 'quartzite',
    state.grade.payBase,
  )
  if (state.breakSaved && state.difficulty === 'expert') return Math.max(1, Math.round(base * 0.75))
  return base
}

type NativeAds = { postMessage: (message: unknown) => void }

let nativeAdPending = false
let privacyOptionsAvailable = false

function nativeAds(): NativeAds | null {
  const host = window as Window & { webkit?: { messageHandlers?: { flintAds?: NativeAds } } }
  return host.webkit?.messageHandlers?.flintAds ?? null
}

function syncNativeAds(): void {
  const ads = nativeAds()
  if (!ads) return
  document.body.classList.add('native-ads')
  ads.postMessage({ banner: state.screen !== 'play' })
  if (state.ad && !state.saveWarn && !nativeAdPending) {
    nativeAdPending = true
    ads.postMessage({ show: state.ad })
  }
}

function clearInterstitialClock(): void {
  playMs = 0
  adDueMs = nextAdDue()
  writeNumber(PLAY_MS_KEY, playMs)
  writeNumber(AD_DUE_KEY, adDueMs)
}

function pageChrome(): string {
  const banner =
    state.screen === 'play' || nativeAds()
      ? ''
      : `<aside class="ad-banner" aria-label="Test ad"><span>Test ad</span></aside>`
  const extAttrs = nativeAds() ? 'rel="noopener"' : 'target="_blank" rel="noopener noreferrer"'
  const settings = state.settingsOpen
    ? `<div class="settings-panel" role="dialog" aria-label="Settings">
        <p class="settings-title">Noise</p>
        <label class="settings-volume">Volume
          <input id="noise-volume" type="range" min="0" max="100" value="${Math.round(noiseVolume() * 100)}" />
        </label>
        <button class="secondary bark" data-action="toggle-noise" type="button">${noiseMuted() ? 'Turn noise on' : 'Turn noise off'}</button>
        ${privacyOptionsAvailable ? `<button class="secondary bark" data-action="privacy-options" type="button">Privacy options</button>` : ''}
        <div class="settings-links">
          <a class="settings-link" href="https://woodsroamer802.github.io/FlintKnapping/public/support/" ${extAttrs}>Support &amp; Tutorial</a>
          <a class="settings-link" href="https://woodsroamer802.github.io/FlintKnapping/public/support/#privacy" ${extAttrs}>Privacy Policy</a>
        </div>
        <button class="primary bark" data-action="close-settings" type="button">Close</button>
      </div>`
    : ''
  const warn = state.saveWarn
    ? `<div class="ad-overlay" role="dialog" aria-label="Expert save warning">
        <div class="test-ad">
          <p class="ad-kicker">Expert penalty</p>
          <p>Saving this broken point on Expert cuts its sale price by 25%.</p>
          <div class="tutorial-actions">
            <button class="secondary bark" data-action="cancel-save" type="button">Cancel</button>
            <button class="primary bark" data-action="confirm-save" type="button">Watch test ad</button>
          </div>
        </div>
      </div>`
    : ''
  const note = state.adNote ? `<p class="ad-note">${state.adNote}</p>` : ''
  const ad = state.ad && !nativeAds()
    ? `<div class="ad-overlay" role="dialog" aria-label="Test ad">
        <div class="test-ad">
          <p class="ad-kicker">Test ad</p>
          <p>${
            state.ad === 'interstitial'
              ? 'A full-screen ad will play here after the game is finished.'
              : state.ad === 'double'
                ? 'Finish this test ad to sell the point for double shells.'
                : 'Finish this test ad to save the broken point.'
          }</p>
          <div class="tutorial-actions">
            ${
              state.ad === 'interstitial'
                ? `<button class="primary bark" data-action="close-ad" type="button">Close</button>`
                : `<button class="secondary bark" data-action="cancel-ad" type="button">Cancel</button>
                   <button class="primary bark" data-action="finish-ad" type="button">Finish test ad</button>`
            }
          </div>
        </div>
      </div>`
    : ''
  return `${banner}${settings}${warn}${ad}${note}`
}

function tripCost(): number {
  if (!state.stoneId) return 0
  const price = STONE_PRICES[state.stoneId]
  let total = price.stone
  if (state.blank === 'spall') total += price.spall
  if (state.heated && price.heat !== null) total += price.heat
  return total
}

function tool(): ToolDef {
  if (!state.toolId) throw new Error('No tool selected')
  return toolById(state.toolId)
}

function piece(): StonePiece {
  if (!state.piece) throw new Error('No piece')
  return state.piece
}

function progress(): number {
  if (!state.piece) return 0
  return progressOf(state.piece, state.startMass)
}

function pace(): number {
  return state.difficulty === 'moderate' ? 1.15 : 1
}

function ballPace(): number {
  return state.difficulty === 'expert' ? pace() : pace() * 0.75
}

function barPace(): number {
  return state.difficulty === 'expert' ? pace() : pace() * 1.15
}

function dotSpeed(): number {
  const speed = (150 + progress() * 340) * 0.8 * ballPace()
  return pressureFlaking() ? speed * 0.7 : speed
}

type ToolHint = {
  id: 'bopper' | 'flaker' | 'notcher' | 'flute'
  tools: ToolId[]
  label: string
}

function fluteReady(): boolean {
  if (!state.piece || state.piece.broken || state.piece.flute) return false
  if (!fluteSpec(state.pointId)) return false
  const prog = progress()
  return prog >= 0.78 || (prog >= 0.7 && massOutside(state.piece) <= state.startMass * 0.16)
}

function flutingAttempt(): boolean {
  return (
    fluteReady() &&
    isFluteTool(state.toolId) &&
    state.spot !== null &&
    angleDelta(state.spot.angle, Math.PI / 2) <= 0.24
  )
}

function finishReady(): boolean {
  if (fluteSpec(state.pointId) && !state.piece?.flute) return false
  return progress() >= (state.pointId === 'freestyle' ? 0.4 : 0.62)
}

function nextToolHint(): ToolHint | null {
  if (state.difficulty !== 'easy' || !state.piece || !state.toolId || state.piece.broken) return null
  const shown = new Set(state.piece.hintsShown ?? [])
  const used = new Set(state.piece.toolsUsed ?? [])
  const hasBopper = used.has('billet') || used.has('bopper')
  const prog = progress()

  if (fluteReady()) {
    if (!isFluteTool(state.toolId) && !shown.has('flute')) {
      return { id: 'flute', tools: ['hammerstone', 'billet', 'bopper'], label: 'Good time to switch to hammerstone or bopper to flute' }
    }
    return null
  }
  if (prog >= 0.42 && !hasBopper && state.toolId === 'hammerstone' && !shown.has('bopper')) {
    return { id: 'bopper', tools: ['billet', 'bopper'], label: 'Good time to switch to a bopper' }
  }
  if (prog >= 0.72 && !used.has('flaker') && isFluteTool(state.toolId) && !shown.has('flaker')) {
    return { id: 'flaker', tools: ['flaker'], label: 'Good time for the antler tine' }
  }
  if (
    state.pointId === 'cahokia' &&
    prog >= 0.82 &&
    used.has('flaker') &&
    !used.has('notcher') &&
    state.toolId !== 'notcher' &&
    !shown.has('notcher')
  ) {
    return { id: 'notcher', tools: ['notcher'], label: 'Good time for the notching tool' }
  }
  return null
}

function maybeShowToolHint(): void {
  if (!state.piece) return
  const hint = nextToolHint()
  if (!hint) return
  if (!state.piece.hintsShown) state.piece.hintsShown = []
  if (!state.piece.hintsShown.includes(hint.id)) state.piece.hintsShown.push(hint.id)
  state.activeHint = hint
}

function arrowSpeed(): number {
  const speed = (1.15 + progress() * 1.7) * 0.8 * pace()
  return pressureFlaking() ? speed * 0.7 : speed
}

function aimTargetR(): number {
  if (!state.spot || !state.piece) return motion.targetR
  return motion.targetR * hitZoneScale(state.piece, state.spot.angle)
}

function pressureFlaking(): boolean {
  return state.toolId === 'flaker' || state.toolId === 'notcher'
}

function render(): void {
  flushPlayClock()
  stopLoop()
  canvas = null
  ctx = null

  if (state.screen === 'stone') app.innerHTML = stoneView()
  else if (state.screen === 'point') app.innerHTML = pointView()
  else if (state.screen === 'blank') app.innerHTML = blankView()
  else if (state.screen === 'tool') app.innerHTML = toolView()
  else if (state.screen === 'diff') app.innerHTML = difficultyView()
  else if (state.screen === 'result') app.innerHTML = resultView()
  else app.innerHTML = playView()

  app.insertAdjacentHTML('beforeend', pageChrome())
  bind()
  document.body.dataset.screen = state.screen
  document.body.dataset.ad = state.screen === 'play' ? 'off' : 'banner'
  syncNativeAds()
  if (state.screen === 'play' || state.screen === 'result') mountCanvas()
  window.scrollTo(0, 0)
  saveProgress()
}

function tutorialSeen(): boolean {
  try {
    return localStorage.getItem(TUTORIAL_KEY) === '1'
  } catch {
    return false
  }
}

function markTutorialSeen(): void {
  try {
    localStorage.setItem(TUTORIAL_KEY, '1')
  } catch {
    // The tutorial can still be dismissed for this sitting.
  }
}

function isToolId(value: unknown): value is ToolId {
  return value === 'hammerstone' || value === 'billet' || value === 'bopper' || value === 'flaker' || value === 'notcher'
}

function sanitizeRadii(raw: unknown): number[] | null {
  if (!Array.isArray(raw) || raw.length !== SAMPLE_COUNT) return null
  const out: number[] = new Array(SAMPLE_COUNT)
  for (let i = 0; i < SAMPLE_COUNT; i += 1) {
    const n = Number(raw[i])
    if (!Number.isFinite(n)) return null
    out[i] = clamp(n, 0.05, 2.5)
  }
  return out
}

function sanitizePiece(raw: unknown): StonePiece | null {
  if (!raw || typeof raw !== 'object') return null
  const p = raw as Record<string, unknown>
  const radii = sanitizeRadii(p.radii)
  const original = sanitizeRadii(p.original)
  if (!radii || !original) return null
  const thickness = Number(p.thickness)
  if (!Number.isFinite(thickness)) return null

  const scars: Scar[] = []
  if (Array.isArray(p.scars)) {
    for (const item of p.scars.slice(0, 800)) {
      if (!item || typeof item !== 'object') continue
      const s = item as Record<string, unknown>
      if (
        typeof s.angle === 'number' && Number.isFinite(s.angle) &&
        typeof s.travel === 'number' && Number.isFinite(s.travel) &&
        typeof s.depth === 'number' && Number.isFinite(s.depth) &&
        typeof s.width === 'number' && Number.isFinite(s.width) &&
        typeof s.quality === 'number' && Number.isFinite(s.quality) &&
        isToolId(s.tool)
      ) {
        const scar: Scar = {
          angle: s.angle,
          travel: s.travel,
          depth: clamp(s.depth, 0, 2),
          width: clamp(s.width, 0.005, 2),
          quality: clamp(s.quality, 0, 1),
          tool: s.tool,
        }
        if (typeof s.length === 'number' && Number.isFinite(s.length)) scar.length = clamp(s.length, 0, 2)
        if (typeof s.reachScale === 'number' && Number.isFinite(s.reachScale)) scar.reachScale = clamp(s.reachScale, 0.1, 3)
        scars.push(scar)
      }
    }
  }

  const flaws: Flaw[] = []
  if (Array.isArray(p.flaws)) {
    for (const item of p.flaws.slice(0, 400)) {
      if (!item || typeof item !== 'object') continue
      const f = item as Record<string, unknown>
      if (
        typeof f.angle === 'number' && Number.isFinite(f.angle) &&
        (f.kind === 'step' || f.kind === 'hinge' || f.kind === 'nick' || f.kind === 'zone')
      ) {
        flaws.push({ angle: f.angle, kind: f.kind })
      }
    }
  }

  const toolsUsed = Array.isArray(p.toolsUsed)
    ? Array.from(new Set(p.toolsUsed.filter(isToolId)))
    : []

  const strikes = typeof p.strikes === 'number' && Number.isFinite(p.strikes) ? clamp(Math.floor(p.strikes), 0, 10000) : 0
  const cleanFlakes = typeof p.cleanFlakes === 'number' && Number.isFinite(p.cleanFlakes) ? clamp(Math.floor(p.cleanFlakes), 0, strikes) : 0

  const piece: StonePiece = {
    radii,
    original,
    thickness: clamp(thickness, 0.1, 2.5),
    scars,
    flaws,
    strikes,
    cleanFlakes,
    broken: p.broken === true,
    breakAngle: typeof p.breakAngle === 'number' && Number.isFinite(p.breakAngle) ? p.breakAngle : 0,
    toolsUsed,
  }

  if (Array.isArray(p.notches) && p.notches.length === SAMPLE_COUNT) {
    piece.notches = p.notches.map((flag) => flag === true)
  }

  if (p.flute && typeof p.flute === 'object') {
    const fl = p.flute as Record<string, unknown>
    if (
      typeof fl.ratio === 'number' && Number.isFinite(fl.ratio) &&
      typeof fl.quality === 'number' && Number.isFinite(fl.quality) &&
      typeof fl.travel === 'number' && Number.isFinite(fl.travel) &&
      typeof fl.angle === 'number' && Number.isFinite(fl.angle) &&
      isToolId(fl.tool)
    ) {
      const flute: FluteScar = {
        ratio: clamp(fl.ratio, 0, 1.2),
        quality: clamp(fl.quality, 0, 1),
        travel: fl.travel,
        angle: fl.angle,
        tool: fl.tool,
      }
      if (fl.stepped === true) flute.stepped = true
      piece.flute = flute
    }
  }

  if (Array.isArray(p.hintsShown)) {
    piece.hintsShown = Array.from(
      new Set(
        p.hintsShown.filter(
          (id): id is string => id === 'bopper' || id === 'flaker' || id === 'notcher' || id === 'flute',
        ),
      ),
    )
  }

  return piece
}

function clearProgress(): void {
  clearSigned(SAVE_KEY)
}

function saveProgress(): void {
  if (state.screen === 'stone' || (!state.piece && state.screen !== 'point' && state.screen !== 'blank' && state.screen !== 'tool' && state.screen !== 'diff')) {
    if (state.screen === 'stone') clearProgress()
    return
  }
  const phase = state.screen === 'play' && state.phase !== 'place' ? 'place' : state.phase
  writeSigned(
    SAVE_KEY,
    JSON.stringify({
      screen: state.piece?.broken ? 'result' : state.screen,
      stoneId: state.stoneId,
      pointId: state.pointId,
      blank: state.blank,
      heated: state.heated,
      difficulty: state.difficulty,
      difficultyPicked: state.difficultyPicked,
      toolId: state.toolId,
      sold: state.sold,
      breakSaved: state.breakSaved,
      paid: state.paid,
      piece: state.piece,
      startMass: state.startMass,
      seed: state.seed,
      phase,
      tutorial: state.tutorial,
      resumePlay: state.resumePlay,
      pointInfo: state.pointInfo,
      toolInfo: state.toolInfo,
      blankPicked: state.blankPicked,
      heatPicked: state.heatPicked,
    }),
  )
}

function restoreProgress(): void {
  try {
    const raw = readSigned(SAVE_KEY)
    if (!raw) return
    const saved = JSON.parse(raw) as Record<string, unknown>
    if (!saved || typeof saved !== 'object') return
    const screen = saved.screen
    if (screen !== 'point' && screen !== 'blank' && screen !== 'tool' && screen !== 'diff' && screen !== 'play' && screen !== 'result') return
    const stoneId = saved.stoneId
    if (stoneId !== 'obsidian' && stoneId !== 'flint' && stoneId !== 'ridge' && stoneId !== 'chert' && stoneId !== 'jasper' && stoneId !== 'quartzite') return
    const pointId = saved.pointId
    const knownPoint = pointId === 'freestyle' || POINTS.some((item) => item.id === pointId)
    if (screen !== 'point' && screen !== 'blank' && !knownPoint) return
    const toolId = saved.toolId
    const knownTool = isToolId(toolId)
    if (screen === 'diff' && !knownTool) return
    const piece = sanitizePiece(saved.piece)
    if ((screen === 'play' || screen === 'result') && (!piece || !knownTool)) return

    state.screen = screen
    state.stoneId = stoneId
    state.pointId = knownPoint ? (pointId as PointId | 'freestyle') : null
    state.blank = saved.blank === 'spall' ? 'spall' : 'cobble'
    state.heated = saved.heated === true && stoneId !== 'obsidian'
    state.difficulty = saved.difficulty === 'moderate' || saved.difficulty === 'expert' ? saved.difficulty : 'easy'
    state.difficultyPicked = screen === 'play' || screen === 'result' || saved.difficultyPicked === true
    state.toolId = knownTool ? toolId : null
    state.shells = loadShells()
    state.sold = saved.sold === true
    state.breakSaved = saved.breakSaved === true
    const maxPaid = tripCost()
    state.paid = typeof saved.paid === 'number' && Number.isFinite(saved.paid) ? clamp(Math.floor(saved.paid), 0, maxPaid) : 0
    state.piece = piece
    state.startMass = typeof saved.startMass === 'number' && Number.isFinite(saved.startMass) ? clamp(saved.startMass, 0.01, 5) : 1
    state.seed = typeof saved.seed === 'number' && Number.isFinite(saved.seed) ? Math.floor(saved.seed) : 1
    state.phase = 'place'
    state.spot = null
    state.grade = null
    state.tutorial = saved.tutorial === true && screen === 'play'
    state.resumePlay = saved.resumePlay === true && screen === 'tool'
    state.pointInfo = saved.pointInfo === true && screen === 'point' && knownPoint
    state.toolInfo = saved.toolInfo === true && screen === 'tool' && knownTool
    state.blankPicked = saved.blankPicked === true || screen !== 'blank'
    state.heatPicked = saved.heatPicked === true || screen !== 'blank'
    if (state.pointId === 'freestyle') setFreestyle(true)
    else if (state.pointId) setActivePoint(state.pointId)
    if (state.piece?.broken) state.screen = 'result'
    if (state.screen === 'result' && state.piece && !state.piece.broken) {
      state.grade = gradePiece(state.piece, state.startMass, state.difficulty, hammerRequired())
    }
  } catch {
    clearProgress()
  }
}

function quarryScene(): string {
  const pebbles = [
    [3, 8, 42, 26, '#8d8478'], [12, 22, 28, 18, '#6f675e'], [22, 6, 36, 22, '#a3988a'],
    [34, 18, 48, 28, '#7c7368'], [48, 4, 30, 18, '#b0a496'], [58, 20, 40, 24, '#746b62'],
    [70, 10, 34, 20, '#958b7e'], [82, 24, 46, 26, '#857c70'], [92, 8, 32, 20, '#6a6259'],
    [6, 40, 38, 22, '#918678'], [18, 52, 52, 30, '#6f675e'], [32, 38, 26, 16, '#b5aa9c'],
    [44, 54, 42, 24, '#80766c'], [56, 42, 34, 20, '#6a625a'], [68, 56, 50, 28, '#9c9184'],
    [80, 40, 30, 18, '#aea394'], [90, 54, 40, 24, '#655e56'], [4, 68, 44, 24, '#7e756b'],
    [16, 76, 32, 18, '#a3988a'], [28, 70, 48, 26, '#6d655c'], [42, 78, 36, 20, '#958b7e'],
    [54, 68, 54, 28, '#81786e'], [68, 76, 30, 18, '#6a6259'], [80, 70, 42, 22, '#8e8478'],
    [91, 78, 34, 18, '#746b62'], [10, 88, 28, 16, '#cfc3b2'], [38, 90, 36, 18, '#d5cabb'],
    [62, 88, 32, 16, '#c8bbaa'], [86, 90, 30, 16, '#d2c6b4'],
    [1, 14, 58, 34, '#7a7168'], [15, 30, 46, 28, '#9a9082'], [27, 2, 40, 24, '#6a6259'],
    [40, 28, 56, 32, '#8b8174'], [52, 12, 38, 22, '#b3a898'], [64, 32, 50, 28, '#756c62'],
    [76, 2, 44, 26, '#a3988a'], [88, 36, 54, 30, '#6f675e'], [9, 60, 48, 28, '#857c70'],
    [24, 46, 36, 22, '#c0b4a4'], [36, 64, 52, 30, '#6d655c'], [49, 48, 42, 24, '#948a7c'],
    [61, 62, 46, 26, '#7e756a'], [73, 46, 40, 22, '#aea394'], [85, 64, 50, 28, '#655e56'],
    [2, 82, 42, 24, '#8a8074'], [20, 84, 38, 20, '#b7ab9a'], [33, 92, 46, 24, '#746b62'],
    [47, 82, 40, 22, '#9c9184'], [58, 94, 48, 22, '#6a6259'], [71, 84, 36, 20, '#a89d90'],
    [83, 94, 44, 22, '#7c7368'], [94, 84, 32, 18, '#958b7e'],
  ]
    .map(
      ([x, y, w, h, fill]) =>
        `<i class="q-pebble" style="left:${x}%;top:${y}%;width:${w}px;height:${h}px;background:${fill}"></i>`,
    )
    .join('')

  return `
    <div class="quarry-ground" aria-hidden="true">
      <div class="q-beach">${pebbles}</div>
      <div class="q-sea"></div>
    </div>
    <div class="quarry-cliff" aria-hidden="true">
      <div class="q-sky"></div>
      <div class="q-cliff">
        <div class="q-grass"></div>
        <i class="q-flint" style="left:22%;top:36%"></i>
        <i class="q-flint" style="left:58%;top:48%"></i>
        <i class="q-flint" style="left:78%;top:34%"></i>
        <div class="q-talus"></div>
      </div>
    </div>
  `
}

function hideSkin(): string {
  return `
    <svg class="hide-shape" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M7 8 C16 2 28 6 40 3 C54 0 66 5 78 3 C90 1 97 8 98 18 C100 34 96 50 99 66 C101 80 94 94 80 97 C64 100 46 96 30 99 C14 101 4 92 3 78 C1 60 4 44 2 28 C1 16 3 12 7 8 Z" fill="#c4a078"/>
      <path d="M9 10 C18 5 30 8 42 5 C55 2 67 7 79 5 C89 3 95 10 96 19 C98 34 94 50 97 65 C98 78 92 91 79 94 C64 97 46 93 31 96 C16 98 7 89 6 76 C4 59 7 44 5 29 C4 18 6 14 9 10 Z" fill="#8a5534"/>
      <path d="M18 16 C32 12 48 18 64 14 C78 11 88 18 90 28 C86 24 74 22 62 26 C46 30 32 24 20 28 Z" fill="#a56a42" opacity="0.45"/>
      <path d="M50 8 C49 30 52 52 48 74 C46 86 50 94 49 96" fill="none" stroke="#5c3422" stroke-width="1.4" opacity="0.35"/>
      <path d="M14 22 C22 40 16 62 22 82 M86 20 C78 42 84 64 78 84" fill="none" stroke="#6a3e28" stroke-width="0.8" opacity="0.28"/>
    </svg>
  `
}

function stoneRock(id: StoneId): string {
  if (id === 'obsidian') {
    return `<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M24 82 L14 50 L36 18 L74 10 L108 34 L112 72 L88 108 L42 110 Z" fill="#0e1014"/>
      <path d="M36 18 L74 10 L66 46 L30 50 Z" fill="#4a5160"/>
      <path d="M66 46 L108 34 L100 74 L62 70 Z" fill="#242830"/>
      <path d="M30 50 L66 46 L62 70 L28 84 Z" fill="#1a1d24"/>
      <path d="M62 70 L100 74 L88 108 L54 100 Z" fill="#15181e"/>
      <path d="M44 28 L60 22" stroke="#d5dee8" stroke-width="2.4" opacity="0.7"/>
      <path d="M78 40 L94 36" stroke="#9aa6b4" stroke-width="1.6" opacity="0.45"/>
    </svg>`
  }
  if (id === 'flint') {
    return `<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M16 70 L22 38 L40 18 L68 12 L98 22 L112 46 L108 78 L90 104 L54 110 L26 94 Z" fill="#3e4652"/>
      <path d="M40 18 L68 12 L78 40 L48 48 L28 36 Z" fill="#5c6572"/>
      <path d="M16 70 L22 38 L40 18 L48 34 L36 58 L34 86 L26 94 Z" fill="#ead8b4"/>
      <path d="M28 42 L40 28" stroke="#fff6e4" stroke-width="3" opacity="0.75"/>
      <path d="M70 78 L96 70 L90 96" fill="none" stroke="#2a3038" stroke-width="3" opacity="0.4"/>
    </svg>`
  }
  if (id === 'ridge') {
    return `<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M18 72 L16 40 L34 16 L66 10 L98 18 L114 44 L108 76 L86 104 L48 110 L24 92 Z" fill="#4d5662"/>
      <path d="M34 16 L66 10 L98 18 L88 44 L52 48 L24 34 Z" fill="#8d97a4"/>
      <path d="M24 34 L52 48 L46 78 L20 68 Z" fill="#6d7886"/>
      <path d="M52 48 L88 44 L94 74 L56 84 Z" fill="#5c6774"/>
      <path d="M18 72 L16 40 L34 16 L40 36 L30 62 L28 88 L24 92 Z" fill="#e4d3b4"/>
      <path d="M46 26 L72 20" stroke="#e7eef4" stroke-width="2.6" opacity="0.7"/>
    </svg>`
  }
  if (id === 'chert') {
    return `<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M14 68 L20 36 L38 16 L66 12 L96 20 L112 42 L110 74 L92 102 L58 112 L28 98 Z" fill="#8a7456"/>
      <path d="M38 16 L66 12 L96 20 L88 46 L54 50 L26 38 Z" fill="#d2bc94"/>
      <path d="M26 38 L54 50 L48 78 L22 70 Z" fill="#c4ae86"/>
      <path d="M54 50 L88 46 L92 76 L58 86 Z" fill="#b79c74"/>
      <path d="M44 28 L70 22" stroke="#f3e6c8" stroke-width="3" opacity="0.7"/>
    </svg>`
  }
  if (id === 'jasper') {
    return `<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M18 74 L16 42 L34 18 L64 10 L96 16 L114 40 L110 74 L88 104 L50 110 L26 94 Z" fill="#5a381c"/>
      <path d="M34 18 L64 10 L96 16 L86 44 L52 48 L24 36 Z" fill="#b88958"/>
      <path d="M24 36 L52 48 L46 78 L20 68 Z" fill="#8a5a34"/>
      <path d="M52 48 L86 44 L92 74 L56 84 Z" fill="#7a4c2a"/>
      <path d="M48 24 L72 18" stroke="#f0d2b4" stroke-width="2.4" opacity="0.45"/>
    </svg>`
  }
  return `<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
    <path d="M12 66 L18 34 L36 14 L68 10 L100 18 L114 42 L110 76 L90 104 L52 112 L24 96 Z" fill="#8f877a"/>
    <path d="M36 14 L68 10 L100 18 L90 44 L54 48 L24 36 Z" fill="#e4dccb"/>
    <path d="M24 36 L54 48 L48 78 L20 68 Z" fill="#cfc6b6"/>
    <path d="M54 48 L90 44 L94 74 L58 84 Z" fill="#bfb6a6"/>
    <circle cx="44" cy="62" r="2" fill="#6f675c"/>
    <circle cx="62" cy="72" r="1.6" fill="#655e54"/>
    <circle cx="76" cy="58" r="1.8" fill="#7a7266"/>
    <circle cx="70" cy="86" r="1.4" fill="#6a6258"/>
    <circle cx="52" cy="84" r="1.3" fill="#746c60"/>
  </svg>`
}

function toolPicture(id: ToolId): string {
  if (id === 'hammerstone') {
    return `<svg class="tool-picture" viewBox="0 0 140 140" aria-hidden="true">
      <ellipse cx="72" cy="118" rx="46" ry="8" fill="rgba(20,12,8,0.3)"/>
      <path d="M16 84 L14 50 L32 24 L62 12 L98 14 L124 34 L130 66 L118 98 L86 118 L46 116 L22 100 Z" fill="#5c564e"/>
      <path d="M32 24 L62 12 L98 14 L90 42 L56 48 L28 36 Z" fill="#9a9186"/>
      <path d="M28 36 L56 48 L50 78 L22 68 Z" fill="#7d756c"/>
      <path d="M56 48 L90 42 L98 72 L60 82 Z" fill="#6e675f"/>
      <path d="M112 62 L128 58 L124 84 L108 88 Z" fill="#3f3b36"/>
      <circle cx="58" cy="62" r="3.4" fill="#4a453f"/>
      <circle cx="76" cy="74" r="2.6" fill="#454039"/>
      <circle cx="64" cy="88" r="3" fill="#4e4943"/>
      <path d="M40 100 C62 116 96 110 114 86" fill="none" stroke="#2e2b27" stroke-width="4" opacity="0.35"/>
    </svg>`
  }
  if (id === 'billet') {
    return `<svg class="tool-picture" viewBox="0 0 140 140" aria-hidden="true">
      <ellipse cx="70" cy="108" rx="54" ry="6" fill="rgba(20,12,8,0.26)"/>
      <path d="M12 78 C14 62 32 52 56 50 C82 48 102 54 114 62 L126 54 C136 50 142 62 134 70 L116 78 C98 88 72 94 46 92 C26 90 12 86 12 78 Z" fill="#a67d4e"/>
      <path d="M26 68 C46 60 74 58 102 64" fill="none" stroke="#d7b57a" stroke-width="4"/>
      <path d="M28 82 C52 90 82 86 106 76" fill="none" stroke="#7d5a34" stroke-width="1.8"/>
      <path d="M40 64 C44 74 42 84 36 88 M58 60 C62 72 60 84 54 90 M78 60 C82 72 80 84 74 90 M96 62 C100 74 98 84 92 88" fill="none" stroke="#8a643c" stroke-width="1.2"/>
      <ellipse cx="18" cy="76" rx="8" ry="14" fill="#efe0c4" transform="rotate(-10 18 76)"/>
      <circle cx="15" cy="72" r="1.3" fill="#c4a06a"/>
      <circle cx="20" cy="78" r="1.2" fill="#b08958"/>
      <circle cx="16" cy="82" r="1.1" fill="#c4a06a"/>
      <path d="M116 56 C128 46 138 54 134 64 C126 60 120 62 116 68 Z" fill="#c4a06a"/>
      <ellipse cx="128" cy="62" rx="5.5" ry="7" fill="#8a6840"/>
    </svg>`
  }
  if (id === 'bopper') {
    return `<svg class="tool-picture" viewBox="0 0 140 140" aria-hidden="true">
      <ellipse cx="74" cy="120" rx="52" ry="7" fill="rgba(20,12,8,0.3)"/>
      <path d="M10 80 C8 64 18 54 34 54 L78 48 C90 46 96 56 92 68 L86 86 C82 98 70 102 58 98 L28 96 C14 96 10 90 10 80 Z" fill="#7a4e2c"/>
      <path d="M22 66 C38 60 60 60 80 62" fill="none" stroke="#c49262" stroke-width="4"/>
      <path d="M78 52 L90 44 L106 48 L110 68 L102 84 L86 80 Z" fill="#5c3a22"/>
      <path d="M96 44 L118 38 C130 36 136 48 134 60 L130 78 C126 90 114 96 102 90 L90 82 C84 68 86 52 96 44 Z" fill="#c46230"/>
      <path d="M106 48 L124 44 C130 48 132 58 130 66" fill="none" stroke="#f2b684" stroke-width="4"/>
      <ellipse cx="130" cy="66" rx="7" ry="14" fill="#e89258"/>
      <path d="M102 80 C112 88 124 86 130 74" fill="none" stroke="#8a3e20" stroke-width="3"/>
      <path d="M88 56 L100 52 M88 76 L100 80" stroke="#e0c09a" stroke-width="2.5"/>
    </svg>`
  }
  if (id === 'notcher') {
    return `<svg class="tool-picture" viewBox="0 0 140 140" aria-hidden="true">
      <ellipse cx="70" cy="122" rx="48" ry="6" fill="rgba(20,12,8,0.28)"/>
      <path d="M28 108 C34 78 48 52 72 34 C90 20 108 16 122 24 L112 36 C100 30 88 36 76 48 C58 66 46 88 40 114 C34 120 24 116 28 108 Z" fill="#8a5a32"/>
      <path d="M40 100 C48 76 60 56 80 40 C94 30 106 28 116 32" fill="none" stroke="#d7b48a" stroke-width="3"/>
      <path d="M108 28 L124 18 L132 28 L118 40 Z" fill="#6d6258"/>
      <path d="M118 22 L128 16" stroke="#c8c2b8" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M124 14 C128 10 134 12 134 18 C134 24 128 26 124 22 Z" fill="#9aa0a6"/>
      <path d="M126 15 C129 13 132 15 131 18" fill="none" stroke="#e6eaee" stroke-width="1.2"/>
      <circle cx="112" cy="34" r="2.2" fill="#3a3028"/>
    </svg>`
  }
  return `<svg class="tool-picture" viewBox="0 0 140 140" aria-hidden="true">
    <ellipse cx="68" cy="122" rx="42" ry="6" fill="rgba(20,12,8,0.28)"/>
    <path d="M22 112 C32 84 46 60 68 36 C86 18 110 8 128 16 C116 26 104 38 92 56 C74 82 58 104 42 120 C32 126 20 122 22 112 Z" fill="#cbb48c"/>
    <path d="M36 100 C48 76 64 54 84 34 C98 22 114 16 124 20 C112 30 100 42 90 58 C74 80 60 100 46 114 Z" fill="#ead7b4"/>
    <path d="M92 36 C108 20 122 16 128 20" fill="none" stroke="#fff6e4" stroke-width="3.5"/>
    <path d="M48 96 C62 78 76 60 94 42" fill="none" stroke="#a88860" stroke-width="2.4"/>
    <path d="M24 104 C38 96 50 100 56 112 C42 118 28 118 24 104 Z" fill="#f4e8d0"/>
    <path d="M28 106 H54 M30 111 H52" stroke="#8a6844" stroke-width="1.8"/>
    <ellipse cx="122" cy="22" rx="6" ry="4.5" fill="#fffaf0"/>
  </svg>`
}

function stonePopup(): string {
  if (!state.stoneInfo || !state.stoneId) return ''
  const item = stoneById(state.stoneId)
  const price = STONE_PRICES[item.id]
  const affordable = state.shells >= price.stone
  return `
    <div class="point-pop stone-pop" role="dialog" aria-modal="true" aria-labelledby="stone-pop-title">
      ${stoneRock(item.id)}
      <p class="choice-kicker">${item.origin} · ${priceLabel(price.stone)}</p>
      <h2 id="stone-pop-title">${item.name}</h2>
      <p>${item.blurb}</p>
      <div class="point-pop-actions">
        <button class="arrow-btn" data-action="close-stone" type="button" aria-label="Close">${leftArrowhead()}</button>
        <button class="arrow-btn" data-action="use-stone" type="button" aria-label="Use ${item.name}" ${affordable ? '' : 'disabled'}>${rightArrowhead()}</button>
      </div>
    </div>
  `
}

function stoneView(): string {
  const rocks = STONES.map(
    (item) => `
      <button class="stone-example ${state.stoneId === item.id ? 'selected' : ''}" data-stone="${item.id}" type="button" aria-label="${item.name}">
        ${stoneRock(item.id)}
      </button>
    `,
  ).join('')

  return `
    <main class="shell quarry-shell">
      ${quarryScene()}
      <header class="topbar">
        <span></span>
        ${settingsButton()}
        ${topEnd()}
      </header>
      <div class="hide">
        ${hideSkin()}
        <div class="stone-grid">${rocks}</div>
      </div>
      ${stonePopup()}
    </main>
  `
}

function sheepSkin(): string {
  return `
    <svg class="sheep-shape" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M8 10 C16 3 28 7 40 4 C54 1 66 6 78 4 C90 2 97 9 98 20 C100 36 96 52 99 68 C100 82 93 95 79 97 C63 100 46 96 30 98 C14 100 4 91 3 76 C1 58 5 42 3 26 C2 16 4 13 8 10 Z" fill="#f7f1e6"/>
      <path d="M11 13 C20 7 32 10 44 7 C57 4 68 9 80 7 C90 5 95 12 96 22 C97 37 94 52 96 66 C97 79 91 91 78 94 C63 96 47 93 32 95 C17 97 8 88 7 75 C5 58 8 43 6 28 C5 18 7 16 11 13 Z" fill="#efe4d2"/>
      <path d="M14 18 C28 10 46 20 64 14 C78 10 90 18 94 28" fill="none" stroke="#d9c7ad" stroke-width="1.6"/>
      <path d="M12 34 C28 26 48 36 66 30 C80 26 92 34 96 44" fill="none" stroke="#e0d0b8" stroke-width="1.5"/>
      <path d="M10 52 C28 44 50 54 70 48 C84 44 94 52 96 62" fill="none" stroke="#d9c7ad" stroke-width="1.6"/>
      <path d="M12 70 C30 64 52 74 72 68 C86 64 94 72 96 80" fill="none" stroke="#e0d0b8" stroke-width="1.5"/>
      <path d="M16 86 C34 80 54 88 74 82 C86 78 92 84 94 90" fill="none" stroke="#d9c7ad" stroke-width="1.4"/>
    </svg>
  `
}

function stoneArrowhead(direction: 'left' | 'right'): string {
  const flip = direction === 'left' ? 'translate(48 0) scale(-1 1)' : ''
  return `<svg class="arrowhead stone-arrow" viewBox="0 0 48 32" aria-hidden="true">
    <g transform="${flip}">
      <path d="M46 16 C36 13.5 30 7.5 23 4.5 C20.5 8.5 17 10 13 8.5 L4 5.5 L8.5 16 L4 26.5 L13 23.5 C17 22 20.5 23.5 23 27.5 C30 24.5 36 18.5 46 16 Z" fill="#cbb48d" stroke="#5c4630" stroke-width="1.15" stroke-linejoin="round"/>
      <path d="M42 16 C34 13.5 29 9.5 24 7.2 L22 16 L24 24.8 C29 22.5 34 18.5 42 16 Z" fill="#e7d3b0"/>
      <path d="M22 16 L40 16" stroke="#8d7354" stroke-width="1"/>
      <path d="M24 8.5 L20 16 L24 23.5" fill="none" stroke="#9a7d5c" stroke-width="0.9"/>
      <path d="M13 10.5 L18 16 L13 21.5" fill="none" stroke="#7a6248" stroke-width="0.8"/>
    </g>
  </svg>`
}

function leftArrowhead(): string {
  return stoneArrowhead('left')
}

function rightArrowhead(): string {
  return stoneArrowhead('right')
}

function pointExample(id: PointId | 'freestyle', label: string): string {
  const path =
    id === 'freestyle'
      ? 'M0 -40 C18 -28 28 -8 26 14 C24 34 12 46 0 48 C-14 46 -28 30 -26 8 C-24 -16 -14 -32 0 -40 Z'
      : pointPreviewPath(id)
  return `
    <button class="point-example ${state.pointId === id ? 'selected' : ''}" data-point="${id}" type="button" aria-label="${label}">
      <svg viewBox="-48 -52 96 104" aria-hidden="true"><path d="${path}"></path></svg>
    </button>
  `
}

function pointPopup(): string {
  if (!state.pointInfo || !state.pointId) return ''
  const named = state.pointId === 'freestyle' ? null : POINTS.find((item) => item.id === state.pointId)
  const name = named?.name ?? 'Freestyle'
  const place = named?.place ?? 'No set outline'
  const blurb = named?.blurb ?? 'Shape the stone however you want. A finished outline can be read as a teardrop, leaf, crescent, fish, bird, turtle, or bear.'
  const path =
    state.pointId === 'freestyle'
      ? 'M0 -40 C18 -28 28 -8 26 14 C24 34 12 46 0 48 C-14 46 -28 30 -26 8 C-24 -16 -14 -32 0 -40 Z'
      : pointPreviewPath(state.pointId)
  return `
    <div class="point-pop" role="dialog" aria-modal="true" aria-labelledby="point-pop-title">
      <svg class="point-pop-art" viewBox="-48 -52 96 104" aria-hidden="true"><path d="${path}"></path></svg>
      <p class="choice-kicker">${place}</p>
      <h2 id="point-pop-title">${name}</h2>
      <p>${blurb}</p>
      <div class="point-pop-actions">
        <button class="arrow-btn" data-action="close-point" type="button" aria-label="Close">${leftArrowhead()}</button>
        <button class="arrow-btn" data-action="use-point" type="button" aria-label="Use ${name}">${rightArrowhead()}</button>
      </div>
    </div>
  `
}

function pointView(): string {
  const examples = [pointExample('freestyle', 'Freestyle'), ...POINTS.map((item) => pointExample(item.id, item.name))].join('')

  return `
    <main class="shell point-shell">
      <header class="topbar">
        <button class="arrow-btn" data-action="blank" type="button" aria-label="Back">${leftArrowhead()}</button>
        ${topEnd()}
      </header>
      <div class="sheep">
        ${sheepSkin()}
        <div class="point-grid">${examples}</div>
      </div>
      ${pointPopup()}
    </main>
  `
}

function woodlandScene(): string {
  return `
    <div class="woodland" aria-hidden="true">
      <div class="wood-sky"></div>
      <div class="wood-ridge"></div>
      <svg class="wood-grove wood-grove-left" viewBox="0 0 220 420">
        <ellipse cx="48" cy="150" rx="62" ry="92" fill="#2c4a2a"/>
        <ellipse cx="118" cy="118" rx="70" ry="108" fill="#345832"/>
        <ellipse cx="168" cy="168" rx="52" ry="78" fill="#2a4628"/>
        <ellipse cx="108" cy="96" rx="40" ry="62" fill="#3f6a3c"/>
        <rect x="40" y="220" width="18" height="170" rx="6" fill="#5a3b24"/>
        <rect x="112" y="210" width="20" height="186" rx="6" fill="#4e3320"/>
        <rect x="164" y="230" width="14" height="150" rx="5" fill="#5c3d26"/>
      </svg>
      <svg class="wood-grove wood-grove-right" viewBox="0 0 220 420">
        <ellipse cx="168" cy="146" rx="64" ry="96" fill="#2c4a2a"/>
        <ellipse cx="96" cy="112" rx="72" ry="112" fill="#345832"/>
        <ellipse cx="42" cy="170" rx="50" ry="74" fill="#2a4628"/>
        <ellipse cx="108" cy="90" rx="42" ry="64" fill="#3f6a3c"/>
        <rect x="158" y="220" width="18" height="172" rx="6" fill="#5a3b24"/>
        <rect x="88" y="206" width="20" height="190" rx="6" fill="#4e3320"/>
        <rect x="36" y="232" width="14" height="148" rx="5" fill="#5c3d26"/>
      </svg>
      <div class="wood-floor"></div>
      <div class="wood-clearing"></div>
    </div>
  `
}

function prepLook(): StoneDef | null {
  return state.stoneId ? stone() : null
}

function prepFinish(def: StoneDef | null): string {
  if (!def) return ''
  if (def.finish === 'grain') {
    return `<g opacity="0.55">${Array.from({ length: 18 }, (_, i) => {
      const x = 48 + ((i * 17) % 48)
      const y = 46 + ((i * 13) % 46)
      return `<circle cx="${x}" cy="${y}" r="${1.1 + (i % 3) * 0.4}" fill="${i % 2 ? '#fff8ec' : def.bodyDark}"/>`
    }).join('')}</g>`
  }
  if (def.finish === 'chalk') {
    return `<g opacity="0.45">${Array.from({ length: 12 }, (_, i) => {
      const x = 50 + ((i * 19) % 46)
      const y = 48 + ((i * 11) % 44)
      return `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="1.4" fill="#f3ecdc"/>`
    }).join('')}</g>`
  }
  if (def.gloss) {
    return `<ellipse cx="60" cy="56" rx="14" ry="8" fill="#fff" opacity="${def.finish === 'glass' || def.finish === 'porcelain' ? 0.55 : 0.34}"/>`
  }
  return ''
}

function prepCobble(): string {
  const look = prepLook()
  const body = look?.body ?? '#8a8074'
  const dark = look?.bodyDark ?? '#4e4840'
  const cortex = look?.cortex ?? '#cbb892'
  return `<svg class="prep-stone" viewBox="0 0 140 140" aria-hidden="true">
    <ellipse cx="72" cy="116" rx="40" ry="8" fill="rgba(20,16,10,0.32)"/>
    <circle cx="72" cy="72" r="46" fill="${dark}"/>
    <circle cx="72" cy="70" r="38" fill="${body}"/>
    <path d="M42 52 C52 34 78 28 96 40 C82 34 62 38 52 52 Z" fill="${cortex}"/>
    ${prepFinish(look)}
    <path d="M48 78 C60 68 82 70 94 82" fill="none" stroke="${dark}" stroke-width="2.2" opacity="0.4"/>
    <path d="M58 58 C66 52 78 54 84 62" fill="none" stroke="${cortex}" stroke-width="3" opacity="0.7"/>
  </svg>`
}

function prepSpall(): string {
  const look = prepLook()
  const body = look?.body ?? '#8a8074'
  const dark = look?.bodyDark ?? '#4e4840'
  const cortex = look?.cortex ?? '#cbb892'
  return `<svg class="prep-stone spall-stone" viewBox="0 0 140 140" aria-hidden="true">
    <ellipse cx="72" cy="108" rx="50" ry="7" fill="rgba(20,16,10,0.28)"/>
    <path d="M16 86 L28 58 L52 40 L86 34 L112 46 L124 68 L108 92 L72 104 L34 98 Z" fill="${dark}"/>
    <path d="M30 82 L40 60 L60 46 L88 42 L108 52 L114 68 L100 86 L70 94 L40 90 Z" fill="${body}"/>
    <path d="M58 44 L92 40 L104 50 L70 54 Z" fill="${cortex}"/>
    ${prepFinish(look)}
    <path d="M46 70 C62 60 86 62 102 74" fill="none" stroke="${dark}" stroke-width="1.8" opacity="0.45"/>
    <path d="M36 78 L52 88" stroke="#efe4cc" stroke-width="1.4" opacity="0.55"/>
  </svg>`
}

function campfireChoice(lit = state.heated): string {
  const flame = lit
    ? `<path d="M80 108 C58 78 66 52 80 22 C96 52 112 72 100 104 C116 86 128 98 114 122 C98 140 60 138 50 118 C42 100 60 92 80 108 Z" fill="#ef8a2c"/>
       <path d="M80 104 C68 82 74 60 80 38 C88 60 100 76 92 100 C102 86 110 94 102 110 C92 122 68 120 66 106 Z" fill="#ffd56a"/>
       <path d="M80 96 C74 82 76 68 80 54 C86 68 92 80 88 94 C94 86 96 92 92 100 C86 106 74 104 72 96 Z" fill="#fff4c8"/>`
    : `<ellipse cx="80" cy="124" rx="16" ry="6" fill="#3a2a1c" opacity="0.7"/>`
  return `<svg class="campfire ${lit ? 'lit' : ''}" viewBox="0 0 160 180" aria-hidden="true">
    <ellipse cx="80" cy="158" rx="58" ry="12" fill="rgba(20,12,8,0.28)"/>
    <ellipse cx="80" cy="136" rx="54" ry="18" fill="none" stroke="#8d8478" stroke-width="8"/>
    <circle cx="34" cy="136" r="9" fill="#9a9186"/>
    <circle cx="54" cy="148" r="8" fill="#7d756c"/>
    <circle cx="80" cy="152" r="9" fill="#b0a496"/>
    <circle cx="108" cy="148" r="8" fill="#857c70"/>
    <circle cx="126" cy="134" r="9" fill="#948a7c"/>
    <path d="M40 132 L88 110 L102 134 Z" fill="#6a4328"/>
    <path d="M58 138 L124 108 L132 134 Z" fill="#8a5a34"/>
    <path d="M46 142 L116 132" stroke="#4a2c18" stroke-width="6" stroke-linecap="round"/>
    ${flame}
  </svg>`
}

function prepPopup(): string {
  if (!state.prepInfo || !state.stoneId) return ''
  const item = stoneById(state.stoneId)
  const price = STONE_PRICES[state.stoneId]
  const heatExtra = state.heated && price.heat ? price.heat : 0

  if (state.prepInfo === 'heat') {
    if (price.heat === null) {
      return `
        <div class="point-pop stone-pop prep-pop" role="dialog" aria-modal="true" aria-labelledby="prep-pop-title">
          ${campfireChoice()}
          <p class="choice-kicker">${item.name} · Not available</p>
          <h2 id="prep-pop-title">Heat Treat</h2>
          <p>Obsidian is volcanic glass and cannot be heat treated.</p>
          <div class="point-pop-actions">
            <button class="arrow-btn" data-action="close-prep" type="button" aria-label="Close">${leftArrowhead()}</button>
            <button class="arrow-btn" data-action="use-heat" type="button" aria-label="Heat treat unavailable" disabled>${rightArrowhead()}</button>
          </div>
        </div>
      `
    }
    const totalWithHeat = price.stone + price.heat
    const affordable = state.heated || state.shells >= totalWithHeat
    const kicker = state.heated ? `Active · ${priceLabel(price.heat)}` : `Extra cost · ${priceLabel(price.heat)}`
    const totalNote = !state.heated && price.stone > 0 ? ` Total with ${item.name}: ${priceLabel(totalWithHeat)}.` : ''
    const copy = state.heated
      ? `Heat treat is on for this ${item.name}. Tap right to turn it off, or left to keep it.`
      : `Bake the ${item.name} in the fire for a glossier, easier-flaking stone.${totalNote}${affordable ? '' : ' Not enough shells.'}`
    return `
      <div class="point-pop stone-pop prep-pop" role="dialog" aria-modal="true" aria-labelledby="prep-pop-title">
        ${campfireChoice(true)}
        <p class="choice-kicker">${kicker}</p>
        <h2 id="prep-pop-title">Heat Treat</h2>
        <p>${copy}</p>
        <div class="point-pop-actions">
          <button class="arrow-btn" data-action="close-prep" type="button" aria-label="Close">${leftArrowhead()}</button>
          <button class="arrow-btn" data-action="use-heat" type="button" aria-label="${state.heated ? 'Turn off heat treat' : 'Use heat treat'}" ${affordable ? '' : 'disabled'}>${rightArrowhead()}</button>
        </div>
      </div>
    `
  }

  const totalWithSpall = price.stone + price.spall + heatExtra
  const affordable = state.shells >= totalWithSpall
  const totalNote =
    totalWithSpall !== price.spall
      ? ` Total with ${item.name}${state.heated ? ' & heat treat' : ''}: ${priceLabel(totalWithSpall)}.`
      : ''
  return `
    <div class="point-pop stone-pop prep-pop" role="dialog" aria-modal="true" aria-labelledby="prep-pop-title">
      ${prepSpall()}
      <p class="choice-kicker">Extra cost · ${priceLabel(price.spall)}</p>
      <h2 id="prep-pop-title">Spall</h2>
      <p>Start from a thinner flake so you skip heavy cobble work.${totalNote}${affordable ? '' : ' Not enough shells.'}</p>
      <div class="point-pop-actions">
        <button class="arrow-btn" data-action="close-prep" type="button" aria-label="Close">${leftArrowhead()}</button>
        <button class="arrow-btn" data-action="use-spall" type="button" aria-label="Use spall" ${affordable ? '' : 'disabled'}>${rightArrowhead()}</button>
      </div>
    </div>
  `
}

function blankView(): string {
  const price = state.stoneId ? STONE_PRICES[state.stoneId] : null
  const spallCost = price?.spall ?? 0
  const stoneCost = price?.stone ?? 0
  const heatCost = price?.heat ?? 0
  const heatExtra = state.heated && price?.heat ? price.heat : 0
  const canCobble = state.shells >= stoneCost + heatExtra
  const canSpall = state.shells >= stoneCost + spallCost + heatExtra
  const canHeat = price?.heat !== null && (state.heated || state.shells >= stoneCost + heatCost)
  return `
    <main class="shell prep-shell">
      ${woodlandScene()}
      <header class="topbar">
        <button class="arrow-btn" data-action="stone" type="button" aria-label="Back">${leftArrowhead()}</button>
        ${topEnd()}
      </header>
      <div class="prep-stage">
        <button class="prep-pick ${state.blankPicked && state.blank === 'cobble' ? 'selected' : ''}" data-blank="cobble" type="button" aria-label="Cobble" ${canCobble ? '' : 'disabled'}>
          ${prepCobble()}
        </button>
        <button class="prep-pick fire-pick ${state.heated ? 'selected' : ''} ${canHeat ? '' : 'unaffordable'}" data-heat="info" type="button" aria-label="Heat treat">
          ${campfireChoice()}
        </button>
        <button class="prep-pick ${state.blankPicked && state.blank === 'spall' ? 'selected' : ''} ${canSpall ? '' : 'unaffordable'}" data-blank="spall" type="button" aria-label="Spall">
          ${prepSpall()}
        </button>
      </div>
      ${prepPopup()}
    </main>
  `
}

function toolPopup(): string {
  if (!state.toolInfo || !state.toolId) return ''
  const item = toolById(state.toolId)
  return `
    <div class="point-pop" role="dialog" aria-modal="true" aria-labelledby="tool-pop-title">
      ${toolPicture(item.id)}
      <p class="choice-kicker">${item.kind}</p>
      <h2 id="tool-pop-title">${item.name}</h2>
      <p>${item.blurb}</p>
      <div class="point-pop-actions">
        <button class="arrow-btn" data-action="close-tool" type="button" aria-label="Close">${leftArrowhead()}</button>
        <button class="arrow-btn" data-action="use-tool" type="button" aria-label="Use ${item.name}">${rightArrowhead()}</button>
      </div>
    </div>
  `
}

function deerHide(): string {
  return `
    <svg class="deer-hide" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <path d="M100 12 C110 12 114 22 112 32 C128 36 150 28 170 22 C184 18 194 28 186 40 C176 50 164 50 154 58 C168 74 176 100 178 128 C182 156 188 174 196 190 C200 200 192 210 182 204 C170 196 164 184 160 174 C160 200 166 226 172 248 C176 262 168 274 156 268 C146 264 142 248 140 232 C128 248 114 258 100 262 C86 258 72 248 60 232 C58 248 54 264 44 268 C32 274 24 262 28 248 C34 226 40 200 40 174 C36 184 30 196 18 204 C8 210 0 200 4 190 C12 174 18 156 22 128 C24 100 32 74 46 58 C36 50 24 50 14 40 C6 28 16 18 30 22 C50 28 72 36 88 32 C86 22 90 12 100 12 Z" fill="#d8b48a"/>
      <path d="M100 20 C107 20 110 28 108 36 C122 40 142 34 160 28 C170 26 178 34 172 42 C164 50 154 50 146 58 C158 72 164 96 166 122 C170 148 174 164 180 178 C176 186 168 180 162 172 C160 196 164 220 168 240 C170 250 164 258 156 254 C148 250 146 236 144 222 C132 236 116 246 100 248 C84 246 68 236 56 222 C54 236 52 250 44 254 C36 258 30 250 32 240 C36 220 40 196 38 172 C32 180 24 186 20 178 C26 164 30 148 34 122 C36 96 42 72 54 58 C46 50 36 50 28 42 C22 34 30 26 40 28 C58 34 78 40 92 36 C90 28 93 20 100 20 Z" fill="#b78450"/>
      <path d="M70 78 C88 68 114 68 132 80 C120 86 104 82 90 88 C78 92 70 86 70 78 Z" fill="#c99662" opacity="0.5"/>
      <path d="M100 34 C98 90 104 150 98 206 C96 228 102 246 100 254" fill="none" stroke="#7a4a2c" stroke-width="1.8" opacity="0.4"/>
      <path d="M68 96 C62 140 66 184 60 222 M132 96 C140 140 134 186 140 224" fill="none" stroke="#8d5834" stroke-width="1.1" opacity="0.28"/>
      <path d="M96 16 C100 14 104 14 108 18" fill="none" stroke="#f0e0c4" stroke-width="1.6" opacity="0.55"/>
      <path d="M100 262 C98 272 102 280 100 286" fill="none" stroke="#8a5534" stroke-width="3" stroke-linecap="round"/>
    </svg>
  `
}

function rabbitHide(variant: number): string {
  const tilt = variant === 1 ? -3 : variant === 2 ? 2.5 : -1
  const hairs = Array.from({ length: 34 }, (_, i) => {
    const x = 46 + ((i * 9 + variant * 4) % 88)
    const y = 34 + ((i * 6 + variant * 5) % 36)
    return `<path d="M${x} ${y} q${i % 2 ? 3.5 : -3.5} 1.2 ${i % 2 ? 1.4 : -1.4} 4.2" fill="none" stroke="#f1e9dd" stroke-width="1" stroke-linecap="round"/>`
  }).join('')
  return `
    <svg class="rabbit-hide" viewBox="0 0 180 112" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <g transform="rotate(${tilt} 90 56)">
        <path d="M78 14 C84 6 98 6 104 14 L112 24 L138 16 L154 26 L140 36 L150 50 L158 66 L150 74 L134 66 L132 82 L140 98 L128 104 L118 88 L90 96 L62 88 L52 104 L40 98 L48 82 L46 66 L30 74 L22 66 L30 50 L40 36 L26 26 L42 16 L68 24 Z" fill="#fffdf8" stroke="#fffdf8" stroke-width="5" stroke-linejoin="round"/>
        <path d="M80 20 C85 14 96 14 100 20 L108 28 L132 22 L144 30 L134 38 L142 50 L148 64 L142 70 L130 64 L128 78 L134 92 L126 96 L118 84 L90 90 L62 84 L54 96 L46 92 L52 78 L50 64 L38 70 L32 64 L38 50 L46 38 L36 30 L48 22 L72 28 Z" fill="#f8f3eb"/>
        ${hairs}
        <path d="M78 14 C84 6 98 6 104 14 L112 24 L138 16 L154 26 L140 36 L150 50 L158 66 L150 74 L134 66 L132 82 L140 98 L128 104 L118 88 L90 96 L62 88 L52 104 L40 98 L48 82 L46 66 L30 74 L22 66 L30 50 L40 36 L26 26 L42 16 L68 24 Z" fill="none" stroke="#f4eee4" stroke-width="1.4" stroke-dasharray="1.2 2.4" stroke-linecap="round"/>
        <path d="M90 22 C88 44 92 66 89 86" fill="none" stroke="#ebe3d6" stroke-width="1.2" opacity="0.8"/>
        <path d="M58 40 C74 34 108 34 124 42" fill="none" stroke="#f3ece2" stroke-width="1.4"/>
        <path d="M54 58 C76 52 110 52 128 60" fill="none" stroke="#f3ece2" stroke-width="1.3"/>
      </g>
    </svg>
  `
}

function difficultyView(): string {
  const tiers: Array<[Difficulty, string, string]> = [
    ['easy', 'Easy', 'Smaller green, slower ball'],
    ['moderate', 'Moderate', 'Faster, tighter green'],
    ['expert', 'Expert', 'No marked aim'],
  ]
  return `
    <main class="shell diff-shell">
      <header class="topbar">
        <button class="arrow-btn" data-action="tool-back" type="button" aria-label="Back">${leftArrowhead()}</button>
        ${topEnd()}
      </header>
      <div class="diff-hide">
        ${deerHide()}
        <div class="choice-grid diff-grid">
          ${tiers
            .map(
              ([id, name, blurb], index) => `
            <button class="choice diff-choice" data-diff="${id}" type="button">
              ${rabbitHide(index)}
              <span class="choice-copy">
                <strong>${name}</strong>
                <span>${blurb}</span>
              </span>
            </button>`,
            )
            .join('')}
        </div>
      </div>
    </main>
  `
}

function toolView(): string {
  const rec = state.resumePlay ? state.pouchHintTools : []
  const examples = TOOLS.map(
    (item) => `
      <button class="tool-example ${state.toolId === item.id ? 'selected' : ''} ${rec.includes(item.id) ? 'recommended' : ''}" data-tool="${item.id}" type="button" aria-label="${item.name}">
        ${toolPicture(item.id)}
      </button>
    `,
  ).join('')
  const backAction = state.resumePlay ? 'resume' : 'point'
  return `
    <main class="shell pouch-shell">
      <div class="pouch">
      <div class="pouch-mouth" aria-hidden="true">
        <svg viewBox="0 0 400 54" preserveAspectRatio="none">
          <path d="M18 28 C70 8 140 40 200 22 C260 6 330 36 382 20" fill="none" stroke="#d7b48a" stroke-width="4"/>
          <path d="M18 28 C70 8 140 40 200 22 C260 6 330 36 382 20" fill="none" stroke="#6a4228" stroke-width="1.5"/>
          <circle cx="48" cy="24" r="3.2" fill="#2a160e"/>
          <circle cx="96" cy="30" r="3.2" fill="#2a160e"/>
          <circle cx="148" cy="26" r="3.2" fill="#2a160e"/>
          <circle cx="200" cy="22" r="3.2" fill="#2a160e"/>
          <circle cx="252" cy="24" r="3.2" fill="#2a160e"/>
          <circle cx="304" cy="30" r="3.2" fill="#2a160e"/>
          <circle cx="352" cy="24" r="3.2" fill="#2a160e"/>
          <path d="M196 24 C190 40 176 50 168 52" fill="none" stroke="#c4a070" stroke-width="3"/>
          <path d="M206 24 C214 40 232 50 242 52" fill="none" stroke="#c4a070" stroke-width="3"/>
        </svg>
      </div>
      <header class="topbar">
        <button class="arrow-btn" data-action="${backAction}" type="button" aria-label="Back">${leftArrowhead()}</button>
        ${topEnd()}
      </header>
      <div class="tool-grid">${examples}</div>
      </div>
      ${toolPopup()}
    </main>
  `
}

function playView(): string {
  const hint = !state.tutorial && state.phase === 'place' ? state.activeHint : null
  return `
    <main class="play-shell">
      <canvas id="bench" aria-label="Knapping bench"></canvas>
      <section class="power-panel ${state.phase === 'power' || state.phase === 'length' ? 'live' : ''}" id="power-panel">
        <div class="power-bar" id="power-bar">
          <i class="power-zone ${state.phase === 'length' ? 'length-zone' : ''}" id="power-zone"></i>
          <b class="power-slider" id="power-slider"></b>
        </div>
      </section>
      <div class="play-icons">
        <button class="icon-btn" data-action="leave" type="button" aria-label="Leave">${leftArrowhead()}</button>
        <button class="icon-btn pouch-btn ${hint ? 'suggest' : ''}" data-action="change-tool" type="button" aria-label="Change tool">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <path d="M18 22 C16 14 24 8 32 8 C40 8 48 14 46 22 L52 50 C53 56 46 60 32 60 C18 60 11 56 12 50 Z" fill="#8a5534" stroke="#3a2216" stroke-width="2"/>
            <path d="M20 24 C28 20 36 20 44 24" fill="none" stroke="#d7b48a" stroke-width="2.4"/>
            <path d="M24 18 C28 12 36 12 40 18" fill="none" stroke="#c4a070" stroke-width="2"/>
            <circle cx="26" cy="23" r="1.3" fill="#2a160e"/>
            <circle cx="32" cy="22" r="1.3" fill="#2a160e"/>
            <circle cx="38" cy="23" r="1.3" fill="#2a160e"/>
          </svg>
        </button>
        <button class="icon-btn" data-action="finish" type="button" aria-label="Set the point down" ${finishReady() ? '' : 'disabled'}>
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="M6 17 L13 25" stroke="#c4a070" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M13 25 L27 8" stroke="#a67c4e" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M8 16 L14 23" stroke="#efe0c4" stroke-width="1" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
      <button class="tool-hint" id="tool-hint" data-action="change-tool" type="button" ${hint ? '' : 'hidden'}>${hint?.label ?? ''}</button>
      ${state.tutorial ? tutorialView() : ''}
    </main>
  `
}

function tutorialView(): string {
  return `
    <div class="coach tutorial">
      <p>${
        state.difficulty === 'expert'
          ? 'Tap the edge to set the circle. The arrow sets the flake direction. Tap again to start. The center mark is gone, so judge when the ball is in the middle. The bar is tapered, weak on the left and strong on the right, with no marked place to aim.'
          : 'Tap the edge to set the circle. The arrow swings in from outside the stone and sets the flake direction. Tap the circle again to start. Tap when the ball covers the center. Then tap the bar: green is clean, yellow leaves a step, and red can break the point. The antler tine adds a second bar for flake length. The notching tool uses that same second bar for how much the nail cuts out.'
      }</p>
      <div class="tutorial-actions">
        <button class="secondary" data-action="dismiss-coach" type="button">Skip</button>
        <button class="primary" data-action="dismiss-coach" type="button">Start</button>
      </div>
    </div>
  `
}

function resultView(): string {
  const broken = piece().broken
  const grade = state.grade
  const worth = pointWorth()
  const canDouble = !broken && !!grade && !state.sold && !state.breakSaved
  return `
    <main class="shell result-shell">
      <p class="eyebrow">${stone().name}</p>
      <h1>${broken ? 'Broken on the bench' : (grade?.title ?? 'Set down')}</h1>
      <p class="lede">${
        broken
          ? 'The piece split. Watch a test ad to save it, or start a new stone.'
          : (grade?.detail ?? '')
      }</p>
      ${broken ? '' : `<p class="score">${grade?.score ?? 0}<span> / 100</span></p>`}
      ${
        !broken && state.breakSaved && state.difficulty === 'expert'
          ? '<p class="hint">This point was saved on Expert, so it sells for 25% less.</p>'
          : ''
      }
      <div class="stage-wrap result-stage">
        <canvas id="bench" aria-label="Finished stone"></canvas>
      </div>
      <p class="hint">${piece().strikes} strikes · ${piece().cleanFlakes} clean flakes · ${piece().flaws.length} ${piece().flaws.length === 1 ? 'flaw' : 'flaws'}</p>
      ${topEnd()}
      <div class="footer-actions">
        ${
          broken
            ? `<button class="primary bark" data-action="offer-save" type="button">Watch test ad to save the point</button>`
            : !grade
              ? ''
              : state.sold
                ? `<button class="secondary bark" type="button" disabled>Sold</button>`
                : `<button class="primary point-btn" data-action="sell" type="button">Sell for ${priceLabel(worth)}</button>
                   ${
                     canDouble
                       ? `<button class="secondary bark" data-action="offer-double" type="button">Watch test ad to sell for ${priceLabel(worth * 2)}</button>`
                       : ''
                   }`
        }
        <button class="${!broken && (state.sold || !grade) ? 'primary' : 'secondary'} bark" data-action="stone" type="button">Back to the quarry</button>
      </div>
    </main>
  `
}

function bind(): void {
  app.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((button) => {
    button.addEventListener('click', () => onAction(button.dataset.action ?? ''))
  })
  app.querySelector<HTMLInputElement>('#noise-volume')?.addEventListener('input', (event) => {
    const input = event.currentTarget
    if (!(input instanceof HTMLInputElement)) return
    setNoiseVolume(Number(input.value) / 100)
    if (noiseMuted() && Number(input.value) > 0) {
      setNoiseMuted(false)
      const toggle = app.querySelector<HTMLButtonElement>('[data-action="toggle-noise"]')
      if (toggle) toggle.textContent = 'Turn noise off'
    }
  })
  app.querySelectorAll<HTMLButtonElement>('[data-stone]').forEach((button) => {
    button.addEventListener('click', () => {
      state.stoneId = button.dataset.stone as StoneId
      state.stoneInfo = true
      render()
    })
  })
  app.querySelectorAll<HTMLButtonElement>('[data-blank]').forEach((button) => {
    button.addEventListener('click', () => {
      const picked = button.dataset.blank as BlankId
      if (picked === 'spall') {
        state.prepInfo = 'spall'
        render()
        return
      }
      state.prepInfo = null
      state.blank = picked
      state.blankPicked = true
      advanceFromPrep()
    })
  })
  app.querySelectorAll<HTMLButtonElement>('[data-heat]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!state.stoneId) return
      state.prepInfo = 'heat'
      render()
    })
  })
  app.querySelectorAll<HTMLButtonElement>('[data-point]').forEach((button) => {
    button.addEventListener('click', () => {
      state.pointId = button.dataset.point as PointId | 'freestyle'
      state.pointInfo = true
      render()
    })
  })
  app.querySelectorAll<HTMLButtonElement>('[data-diff]').forEach((button) => {
    button.addEventListener('click', () => {
      const next = button.dataset.diff
      if (next !== 'easy' && next !== 'moderate' && next !== 'expert') return
      state.difficulty = next
      state.difficultyPicked = true
      beginPiece()
    })
  })
  app.querySelectorAll<HTMLButtonElement>('[data-tool]').forEach((button) => {
    button.addEventListener('click', () => {
      state.toolId = button.dataset.tool as ToolId
      state.toolInfo = true
      render()
    })
  })
}

function advanceFromPrep(): void {
  if (!state.stoneId || !state.blankPicked) {
    render()
    return
  }
  if (STONE_PRICES[state.stoneId].heat === null) state.heated = false
  state.heatPicked = true
  state.screen = 'point'
  render()
}

function onAction(action: string): void {
  unlockAudio()
  if (action === 'start' || action === 'stone') {
    clearProgress()
    state.resumePlay = false
    state.difficultyPicked = false
    state.screen = 'stone'
    state.piece = null
    state.pointId = null
    state.toolId = null
    state.stoneInfo = false
    state.prepInfo = null
    state.activeHint = null
    state.pouchHintTools = []
    render()
    return
  }
  if (action === 'close-stone') {
    state.stoneInfo = false
    render()
    return
  }
  if (action === 'use-stone' && state.stoneId && state.shells >= STONE_PRICES[state.stoneId].stone) {
    state.stoneInfo = false
    state.prepInfo = null
    state.blank = 'cobble'
    state.heated = false
    state.pointId = null
    state.toolId = null
    state.pointInfo = false
    state.blankPicked = false
    state.heatPicked = false
    state.toolInfo = false
    state.screen = 'blank'
    render()
    return
  }
  if (action === 'close-prep') {
    state.prepInfo = null
    render()
    return
  }
  if (action === 'use-heat' && state.stoneId) {
    const price = STONE_PRICES[state.stoneId]
    if (price.heat !== null && (state.heated || state.shells >= price.stone + price.heat)) {
      state.heated = !state.heated
      state.heatPicked = true
      state.prepInfo = null
      render()
    }
    return
  }
  if (action === 'use-spall' && state.stoneId) {
    const price = STONE_PRICES[state.stoneId]
    const heatExtra = state.heated && price.heat ? price.heat : 0
    if (state.shells >= price.stone + price.spall + heatExtra) {
      state.prepInfo = null
      state.blank = 'spall'
      state.blankPicked = true
      advanceFromPrep()
    }
    return
  }
  if (action === 'point' && state.stoneId) {
    state.pointInfo = false
    state.prepInfo = null
    state.screen = 'point'
    render()
    return
  }
  if (action === 'close-point') {
    state.pointInfo = false
    render()
    return
  }
  if (action === 'use-point' && state.pointId) {
    state.pointInfo = false
    if (state.pointId === 'freestyle') state.blank = 'cobble'
    state.toolInfo = false
    state.screen = 'tool'
    render()
    return
  }
  if (action === 'blank' && state.stoneId) {
    state.pointInfo = false
    state.prepInfo = null
    state.screen = 'blank'
    render()
    return
  }
  if (action === 'tool-back') {
    state.screen = 'tool'
    render()
    return
  }
  if (action === 'close-tool') {
    state.toolInfo = false
    render()
    return
  }
  if (action === 'use-tool' && state.toolId) {
    state.toolInfo = false
    state.pouchHintTools = []
    if (state.resumePlay && state.piece) {
      state.screen = 'play'
      state.phase = 'place'
      state.spot = null
      state.resumePlay = false
      render()
      return
    }
    state.difficultyPicked = false
    state.screen = 'diff'
    render()
    return
  }
  if (action === 'resume' && state.piece) {
    state.pouchHintTools = []
    state.screen = 'play'
    state.phase = 'place'
    state.resumePlay = false
    render()
    return
  }
  if (action === 'sell' && state.piece && state.grade && !state.piece.broken && !state.sold && state.pointId) {
    state.shells += pointWorth()
    state.sold = true
    saveShells(state.shells)
    render()
    return
  }
  if (action === 'open-settings') {
    state.settingsOpen = true
    render()
    return
  }
  if (action === 'close-settings') {
    state.settingsOpen = false
    render()
    return
  }
  if (action === 'toggle-noise') {
    setNoiseMuted(!noiseMuted())
    render()
    return
  }
  if (action === 'privacy-options') {
    nativeAds()?.postMessage({ privacyOptions: true })
    return
  }
  if (action === 'offer-double' && state.piece && state.grade && !state.piece.broken && !state.sold && !state.breakSaved) {
    state.ad = 'double'
    state.adNote = ''
    render()
    return
  }
  if (action === 'offer-save' && state.piece?.broken) {
    if (state.difficulty === 'expert') {
      state.saveWarn = true
      render()
      return
    }
    state.ad = 'save'
    state.adNote = ''
    render()
    return
  }
  if (action === 'confirm-save' && state.piece?.broken) {
    state.saveWarn = false
    state.ad = 'save'
    state.adNote = ''
    render()
    return
  }
  if (action === 'cancel-save') {
    state.saveWarn = false
    render()
    return
  }
  if (action === 'cancel-ad') {
    state.ad = null
    render()
    return
  }
  if (action === 'close-ad' && state.ad === 'interstitial') {
    state.ad = null
    clearInterstitialClock()
    render()
    return
  }
  if (action === 'finish-ad' && state.ad === 'double' && state.piece && state.grade && !state.sold && !state.breakSaved && state.pointId) {
    state.shells += pointWorth() * 2
    state.sold = true
    state.ad = null
    saveShells(state.shells)
    render()
    return
  }
  if (action === 'finish-ad' && state.ad === 'save' && state.piece?.broken) {
    state.piece.broken = false
    state.breakSaved = true
    state.ad = null
    state.screen = 'play'
    state.phase = 'place'
    state.spot = null
    render()
    return
  }
  if (action === 'dismiss-coach') {
    state.tutorial = false
    markTutorialSeen()
    render()
    return
  }
  if (action === 'change-tool') {
    state.pouchHintTools = state.activeHint ? [...state.activeHint.tools] : []
    state.activeHint = null
    state.resumePlay = true
    state.screen = 'tool'
    render()
    return
  }
  if (action === 'finish') {
    finishPiece()
    return
  }
  if (action === 'leave') {
    clearProgress()
    state.screen = 'stone'
    state.piece = null
    state.pointId = null
    state.toolId = null
    state.resumePlay = false
    state.difficultyPicked = false
    state.activeHint = null
    state.pouchHintTools = []
    render()
  }
}

function beginPiece(): void {
  if (!state.pointId) return
  if (!state.difficultyPicked) {
    state.screen = 'diff'
    render()
    return
  }
  if (state.pointId === 'freestyle') setFreestyle(true)
  else setActivePoint(state.pointId)
  const cost = tripCost()
  if (state.shells < cost) return
  state.shells -= cost
  state.paid = cost
  state.sold = false
  state.breakSaved = false
  saveShells(state.shells)
  state.seed = Math.floor(Math.random() * 1000) + 1
  state.piece = state.blank === 'spall' && state.pointId !== 'freestyle' ? createSpall(state.seed) : createPiece(state.seed)
  state.startMass = massOutside(state.piece)
  state.screen = 'play'
  state.phase = 'place'
  state.spot = null
  state.result = null
  state.grade = null
  state.tutorial = !tutorialSeen()
  state.resumePlay = false
  state.activeHint = null
  state.pouchHintTools = []
  particles = []
  render()
}

function hammerRequired(): boolean {
  return !(state.blank === 'spall' && state.pointId !== 'freestyle')
}

function finishPiece(): void {
  if (!state.piece || !finishReady()) return
  state.grade = gradePiece(state.piece, state.startMass, state.difficulty, hammerRequired())
  state.screen = 'result'
  queueEndAd()
  render()
}

function mountCanvas(): void {
  canvas = document.querySelector<HTMLCanvasElement>('#bench')
  if (!canvas) return
  ctx = canvas.getContext('2d')
  resizeCanvas()
  canvas.addEventListener('pointerdown', onCanvasPointer, { passive: false })
  startLoop()
  paintPower()
}

function resizeCanvas(): void {
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.max(1, Math.floor(rect.width * dpr))
  canvas.height = Math.max(1, Math.floor(rect.height * dpr))
  layout.width = rect.width
  layout.height = rect.height
  layout.cx = rect.width / 2
  layout.cy = rect.height * 0.46
  const shortSide = Math.min(rect.width, rect.height)
  motion.circleR = clamp(shortSide * 0.1, 36, 64)
  const margin = motion.circleR + 10
  const fitted = Math.min((rect.width / 2 - margin) / 1.32, (rect.height / 2 - margin) / 1.32)
  const room = shortSide / 2 - 8
  const previous = Math.min(fitted * 1.25, room / 1.3)
  const stoneFit = Math.min((rect.width / 2 - 10) / 1.58, (rect.height * 0.4) / 1.32)
  layout.scale = Math.max(36, Math.min(previous * 1.25 * 1.3, stoneFit))
  motion.aimR = motion.circleR
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function fitAimCircle(): void {
  if (!state.spot || !state.piece) {
    motion.aimR = motion.circleR
    return
  }
  const radius = state.piece.radii[state.spot.index] ?? 1
  const x = layout.cx + Math.cos(state.spot.angle) * radius * layout.scale
  const y = layout.cy + Math.sin(state.spot.angle) * radius * layout.scale
  const room = Math.min(x, y, layout.width - x, layout.height - y) - 4
  motion.aimR = Math.max(18, Math.min(motion.circleR, room))
}

function onCanvasPointer(event: PointerEvent): void {
  if (!canvas || state.screen !== 'play') return
  event.preventDefault()
  unlockAudio()
  if (state.phase !== 'place' || state.tutorial) return
  if (performance.now() < state.lockUntil) return

  const rect = canvas.getBoundingClientRect()
  if (state.spot) {
    const spotR = piece().radii[state.spot.index] ?? 1
    const spotX = rect.left + layout.cx + Math.cos(state.spot.angle) * spotR * layout.scale
    const spotY = rect.top + layout.cy + Math.sin(state.spot.angle) * spotR * layout.scale
    if (Math.hypot(event.clientX - spotX, event.clientY - spotY) <= motion.aimR + 8) {
      startAccuracy()
      return
    }
  }

  const x = (event.clientX - rect.left - layout.cx) / layout.scale
  const y = (event.clientY - rect.top - layout.cy) / layout.scale
  const edge = nearestEdge(piece(), x, y)
  if (edge.distance > 0.28 && edge.radius > piece().radii[edge.index] + 0.05) return
  if (edge.radius < piece().radii[edge.index] * 0.42) return

  const tappedAngle = angleAt(edge.index)
  if (
    fluteReady() &&
    isFluteTool(state.toolId) &&
    state.difficulty !== 'expert' &&
    angleDelta(tappedAngle, Math.PI / 2) <= 0.24
  ) {
    const baseIndex = indexAt(Math.PI / 2)
    state.spot = { index: baseIndex, angle: Math.PI / 2 }
  } else {
    state.spot = { index: edge.index, angle: tappedAngle }
  }
  state.activeHint = null
  state.travel = state.spot.angle + Math.PI
  motion.arrow = state.spot.angle
  motion.arrowDir = 1
  fitAimCircle()
  playPlace()
  updatePlayChrome()
}

function startAccuracy(): void {
  if (state.phase !== 'place' || !state.spot || state.tutorial) return
  state.phase = 'accuracy'
  state.lockUntil = performance.now() + 280
  state.travel = motion.arrow + Math.PI
  fitAimCircle()
  motion.ball = -(motion.aimR + 10)
  motion.ballDir = 1
  updatePlayChrome()
}

function resolveTap(): void {
  if (performance.now() < state.lockUntil) return
  if (state.phase === 'accuracy') {
    const dist = Math.abs(motion.ball)
    const cover = motion.dotR + aimTargetR() + 4
    const accuracy = clamp(1 - Math.max(0, dist - cover) / (motion.aimR * 0.92), 0, 1)
    state.accuracy = accuracy
    if (accuracy < 0.28) playMiss()
    state.phase = 'power'
    state.lockUntil = performance.now() + 260
    motion.slider = Math.random() < 0.5 ? 0 : 1
    motion.sliderDir = motion.slider === 0 ? 1 : -1
    updatePlayChrome()
    return
  }
  if (state.phase === 'power') {
    state.power = motion.slider
    if (pressureFlaking()) {
      startLength()
      return
    }
    settleStrike()
    return
  }
  if (state.phase === 'length') {
    state.length = motion.slider
    settleStrike()
  }
}

function startLength(): void {
  state.phase = 'length'
  state.lockUntil = performance.now() + 260
  motion.slider = Math.random() < 0.5 ? 0 : 1
  motion.sliderDir = motion.slider === 0 ? 1 : -1
  updatePlayChrome()
}

function settleStrike(): void {
  if (!state.spot) return
  const spec = fluteSpec(state.pointId)
  const result =
    spec && flutingAttempt()
      ? applyFluteStrike(
          piece(),
          stone(),
          tool(),
          state.spot,
          state.accuracy,
          state.power,
          state.travel,
          spec,
          state.difficulty,
        )
      : applyStrike(
          piece(),
          stone(),
          tool(),
          state.spot,
          state.accuracy,
          state.power,
          state.travel,
          pressureFlaking() ? state.length : undefined,
          state.difficulty,
          progress(),
        )
  state.result = result
  state.phase = 'resolve'
  state.lockUntil = performance.now() + 700
  spawnFlake(result)
  if (result.kind === 'shatter') playShatter()
  else playStrike(tool().id, result.kind === 'clean')
  updatePlayChrome()
  saveProgress()

  window.setTimeout(() => {
    if (!state.piece || state.screen !== 'play') return
    if (piece().broken) {
      state.screen = 'result'
      queueEndAd()
      render()
      return
    }
    if (result.fluted && piece().flute) {
      finishPiece()
      return
    }
    if (finishReady() && progress() >= 0.97 && massOutside(piece()) < state.startMass * 0.06) {
      finishPiece()
      return
    }
    state.phase = 'place'
    state.spot = null
    maybeShowToolHint()
    updatePlayChrome()
    saveProgress()
  }, result.fluted ? 1050 : 900)
}

function spawnFlake(result: StrikeResult): void {
  if (!state.spot || !state.piece) return
  const edgeR = piece().radii[state.spot.index] ?? 1
  const x = layout.cx + Math.cos(state.spot.angle) * edgeR * layout.scale
  const y = layout.cy + Math.sin(state.spot.angle) * edgeR * layout.scale
  const count = result.kind === 'clean' ? 16 : 8
  for (let i = 0; i < count; i += 1) {
    const spread = state.spot.angle + (Math.random() - 0.5) * 0.9
    const speed = 40 + Math.random() * 120
    particles.push({
      x,
      y,
      vx: Math.cos(spread) * speed,
      vy: Math.sin(spread) * speed - 20,
      life: 0.45 + Math.random() * 0.35,
      size: 2 + Math.random() * 3.5,
      color: result.kind === 'shatter' ? '#d7c2a4' : stone().scar,
    })
  }
}

function startLoop(): void {
  stopLoop()
  lastTime = performance.now()
  const tick = (now: number) => {
    const dt = Math.min(0.033, (now - lastTime) / 1000)
    lastTime = now
    update(dt)
    draw()
    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
}

function stopLoop(): void {
  if (raf) cancelAnimationFrame(raf)
  raf = 0
}

function update(dt: number): void {
  if (state.screen === 'play' && state.phase === 'place' && state.spot) {
    const swing = 1.05
    motion.arrow += motion.arrowDir * arrowSpeed() * dt
    const offset = angleDelta(motion.arrow, state.spot.angle)
    if (offset > swing) {
      const side = Math.sign(Math.sin(motion.arrow - state.spot.angle)) || 1
      motion.arrow = state.spot.angle + side * swing
      motion.arrowDir *= -1
    }
  }

  if (state.screen === 'play' && state.phase === 'accuracy') {
    const reach = motion.aimR + 16
    motion.ball += motion.ballDir * dotSpeed() * dt
    if (motion.ball >= reach) {
      motion.ball = reach
      motion.ballDir = -1
    } else if (motion.ball <= -reach) {
      motion.ball = -reach
      motion.ballDir = 1
    }
  }

  if (state.screen === 'play' && (state.phase === 'power' || state.phase === 'length')) {
    motion.slider += motion.sliderDir * (state.phase === 'length' ? 0.58 : 0.72) * barPace() * dt
    if (motion.slider >= 1) {
      motion.slider = 1
      motion.sliderDir = -1
    } else if (motion.slider <= 0) {
      motion.slider = 0
      motion.sliderDir = 1
    }
    paintPower()
  }

  particles = particles.filter((particle) => {
    particle.life -= dt
    particle.x += particle.vx * dt
    particle.y += particle.vy * dt
    particle.vy += 180 * dt
    return particle.life > 0
  })
}

function draw(): void {
  if (!ctx || !canvas || !state.piece) return
  const w = layout.width
  const h = layout.height
  ctx.clearRect(0, 0, w, h)
  drawBench(ctx, w, h)
  drawPiece(ctx, state.piece, stone(), state.screen === 'result')
  if (state.screen === 'play' && state.pointId !== 'freestyle') drawGhost(ctx)
  if (state.screen === 'play' && state.phase === 'place' && fluteReady() && state.difficulty !== 'expert') drawFluteSpot(ctx)
  if (state.screen === 'play' && state.spot && state.phase !== 'resolve') drawAim(ctx)
  if (state.screen === 'play' && state.phase === 'resolve' && state.spot) drawImpact(ctx)
  drawParticles(ctx)
}

function drawBench(c: CanvasRenderingContext2D, w: number, h: number): void {
  const sky = c.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#070b14')
  sky.addColorStop(0.38, '#152033')
  sky.addColorStop(0.62, '#3a281c')
  sky.addColorStop(1, '#1a100c')
  c.fillStyle = sky
  c.fillRect(0, 0, w, h)

  c.fillStyle = 'rgba(255, 236, 210, 0.7)'
  for (const star of [[0.12, 0.08], [0.28, 0.14], [0.46, 0.06], [0.63, 0.12], [0.81, 0.07], [0.9, 0.16], [0.2, 0.2]]) {
    c.beginPath()
    c.arc(w * star[0], h * star[1], 1.2, 0, Math.PI * 2)
    c.fill()
  }

  const glow = c.createRadialGradient(w * 0.16, h * 0.34, 8, w * 0.16, h * 0.4, w * 0.42)
  glow.addColorStop(0, 'rgba(255, 168, 64, 0.55)')
  glow.addColorStop(0.45, 'rgba(196, 78, 28, 0.18)')
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
  c.fillStyle = glow
  c.fillRect(0, 0, w, h)

  const portrait = h > w * 1.15
  drawFire(c, w * (portrait ? 0.2 : 0.14), h * (portrait ? 0.16 : 0.34), Math.min(w, h) * (portrait ? 0.13 : 0.16))
  drawThigh(c, w, h)
  drawMoccasin(c, w * (portrait ? 0.62 : 0.8), h * (portrait ? 0.8 : 0.7), Math.min(w, h) * (portrait ? 0.22 : 0.2))
  drawLeather(c)
}

function drawFire(c: CanvasRenderingContext2D, x: number, y: number, size: number): void {
  const flicker = 0.86 + Math.sin(performance.now() / 90) * 0.08
  c.fillStyle = '#3a342c'
  for (const rock of [[-0.7, 0.35], [-0.25, 0.48], [0.28, 0.46], [0.68, 0.32], [0.05, 0.55]]) {
    c.beginPath()
    c.ellipse(x + rock[0] * size, y + rock[1] * size, size * 0.16, size * 0.1, 0.2, 0, Math.PI * 2)
    c.fill()
  }
  c.strokeStyle = '#5a3a22'
  c.lineWidth = size * 0.12
  c.lineCap = 'round'
  c.beginPath()
  c.moveTo(x - size * 0.55, y + size * 0.28)
  c.lineTo(x + size * 0.5, y + size * 0.08)
  c.moveTo(x - size * 0.42, y + size * 0.05)
  c.lineTo(x + size * 0.48, y + size * 0.32)
  c.stroke()

  const flame = (dx: number, height: number, color: string) => {
    c.fillStyle = color
    c.beginPath()
    c.moveTo(x + dx - size * 0.16, y + size * 0.12)
    c.quadraticCurveTo(x + dx - size * 0.2, y - height * 0.35, x + dx, y - height)
    c.quadraticCurveTo(x + dx + size * 0.2, y - height * 0.3, x + dx + size * 0.16, y + size * 0.12)
    c.closePath()
    c.fill()
  }
  flame(-size * 0.12, size * 0.72 * flicker, '#d4531d')
  flame(size * 0.1, size * 0.9 * flicker, '#f08a2a')
  flame(0, size * 0.55 * flicker, '#ffd27a')
}

function drawMoccasin(c: CanvasRenderingContext2D, x: number, y: number, size: number): void {
  c.save()
  c.translate(x, y)
  c.rotate(-0.55)
  c.globalAlpha = 0.92
  c.fillStyle = '#5a3826'
  c.beginPath()
  c.moveTo(-size * 0.08, -size * 0.62)
  c.lineTo(size * 0.16, -size * 0.58)
  c.quadraticCurveTo(size * 0.22, -size * 0.18, size * 0.18, size * 0.02)
  c.quadraticCurveTo(size * 0.62, size * 0.02, size * 0.78, size * 0.22)
  c.quadraticCurveTo(size * 0.7, size * 0.46, size * 0.28, size * 0.42)
  c.quadraticCurveTo(-size * 0.16, size * 0.4, -size * 0.28, size * 0.12)
  c.quadraticCurveTo(-size * 0.34, -size * 0.22, -size * 0.08, -size * 0.62)
  c.closePath()
  c.fill()
  c.fillStyle = '#8a5636'
  c.beginPath()
  c.moveTo(-size * 0.02, -size * 0.5)
  c.lineTo(size * 0.1, -size * 0.48)
  c.quadraticCurveTo(size * 0.12, -size * 0.08, size * 0.08, size * 0.08)
  c.quadraticCurveTo(size * 0.42, size * 0.1, size * 0.58, size * 0.22)
  c.quadraticCurveTo(size * 0.4, size * 0.32, size * 0.12, size * 0.28)
  c.quadraticCurveTo(-size * 0.12, size * 0.24, -size * 0.16, size * 0.02)
  c.closePath()
  c.fill()
  c.strokeStyle = 'rgba(36, 20, 12, 0.8)'
  c.lineWidth = 1.6
  c.beginPath()
  c.moveTo(size * 0.08, size * 0.02)
  c.quadraticCurveTo(size * 0.28, size * 0.16, size * 0.5, size * 0.18)
  c.stroke()
  c.beginPath()
  c.moveTo(-size * 0.12, -size * 0.28)
  c.lineTo(size * 0.12, -size * 0.24)
  c.stroke()
  c.globalAlpha = 1
  c.restore()
}

function drawThigh(c: CanvasRenderingContext2D, w: number, h: number): void {
  c.save()
  c.fillStyle = '#7a4c34'
  c.beginPath()
  c.moveTo(-w * 0.05, h * 0.62)
  c.quadraticCurveTo(w * 0.28, h * 0.5, w * 0.7, h * 0.58)
  c.quadraticCurveTo(w * 1.08, h * 0.66, w * 1.05, h * 0.92)
  c.quadraticCurveTo(w * 0.7, h * 1.08, w * 0.2, h * 1.02)
  c.quadraticCurveTo(-w * 0.08, h * 0.92, -w * 0.05, h * 0.62)
  c.closePath()
  c.fill()
  c.fillStyle = '#9a6244'
  c.beginPath()
  c.ellipse(w * 0.42, h * 0.7, w * 0.38, h * 0.12, -0.08, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = 'rgba(255, 176, 96, 0.14)'
  c.beginPath()
  c.ellipse(w * 0.34, h * 0.64, w * 0.22, h * 0.06, -0.12, 0, Math.PI * 2)
  c.fill()
  c.restore()
}

function drawLeather(c: CanvasRenderingContext2D): void {
  c.save()
  c.translate(layout.cx, layout.cy + layout.scale * 0.08)
  c.rotate(-0.04)
  c.fillStyle = '#c4a06a'
  c.beginPath()
  c.ellipse(0, 0, layout.scale * 1.55, layout.scale * 1.28, 0, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#b08a56'
  c.beginPath()
  c.ellipse(0, layout.scale * 0.04, layout.scale * 1.38, layout.scale * 1.12, 0, 0, Math.PI * 2)
  c.fill()
  c.strokeStyle = 'rgba(74, 46, 24, 0.45)'
  c.lineWidth = 1.5
  c.setLineDash([4, 5])
  c.beginPath()
  c.ellipse(0, 0, layout.scale * 1.46, layout.scale * 1.2, 0, 0, Math.PI * 2)
  c.stroke()
  c.setLineDash([])
  c.restore()
}

function drawGhost(c: CanvasRenderingContext2D): void {
  c.save()
  c.translate(layout.cx, layout.cy)
  c.scale(layout.scale, layout.scale)
  c.beginPath()
  for (let i = 0; i <= SAMPLE_DRAW; i += 1) {
    const angle = angleAt(i % SAMPLE_DRAW)
    const r = targetRadius(angle)
    const x = Math.cos(angle) * r
    const y = Math.sin(angle) * r
    if (i === 0) c.moveTo(x, y)
    else c.lineTo(x, y)
  }
  c.closePath()
  c.setLineDash([0.04, 0.028])
  c.strokeStyle = 'rgba(255, 236, 204, 0.88)'
  c.lineWidth = 0.018
  c.stroke()
  c.restore()
}

function drawPiece(
  c: CanvasRenderingContext2D,
  current: StonePiece,
  def: StoneDef,
  still: boolean,
): void {
  c.save()
  c.translate(layout.cx, layout.cy)
  c.scale(layout.scale, layout.scale)

  c.beginPath()
  traceOutline(c, current)
  c.closePath()
  const fill = c.createRadialGradient(-0.15, -0.2, 0.1, 0, 0, 1.3)
  fill.addColorStop(0, def.body)
  fill.addColorStop(1, def.bodyDark)
  c.fillStyle = fill
  c.fill()

  c.save()
  c.clip()
  drawCortex(c, current, def)
  drawScars(c, current, def)
  if (current.flute) drawFlute(c, current, def)
  drawSheen(c, def)
  if (def.finish === 'grain') drawGrain(c)
  if (def.finish === 'chalk') drawChalk(c)
  c.restore()

  c.lineWidth = 0.018
  c.strokeStyle = 'rgba(20, 14, 10, 0.55)'
  c.stroke()

  if (current.broken) {
    c.strokeStyle = '#f0d7b0'
    c.lineWidth = 0.02
    c.beginPath()
    c.moveTo(Math.cos(current.breakAngle) * 0.1, Math.sin(current.breakAngle) * 0.1)
    c.lineTo(Math.cos(current.breakAngle) * 1.3, Math.sin(current.breakAngle) * 1.3)
    c.stroke()
  }

  if (!still) {
    for (const flaw of current.flaws.slice(-8)) {
      const r = radiusAt(current, flaw.angle)
      c.fillStyle = flaw.kind === 'nick' ? 'rgba(40, 24, 16, 0.55)' : 'rgba(90, 40, 24, 0.45)'
      c.beginPath()
      c.arc(Math.cos(flaw.angle) * r * 0.92, Math.sin(flaw.angle) * r * 0.92, 0.035, 0, Math.PI * 2)
      c.fill()
    }
  }
  c.restore()
}

function traceOutline(c: CanvasRenderingContext2D, current: StonePiece): void {
  for (let i = 0; i < SAMPLE_DRAW; i += 1) {
    const angle = angleAt(i)
    const r = current.radii[i]
    const x = Math.cos(angle) * r
    const y = Math.sin(angle) * r
    if (i === 0) c.moveTo(x, y)
    else c.lineTo(x, y)
  }
}

function drawCortex(c: CanvasRenderingContext2D, current: StonePiece, def: StoneDef): void {
  c.beginPath()
  traceOutline(c, current)
  c.closePath()
  c.lineWidth = 0.08
  c.strokeStyle = def.cortex
  let remaining = 0
  for (let i = 0; i < SAMPLE_DRAW; i += 1) {
    const limit = isFreestyle() ? current.original[i] * 0.62 : targetRadius(angleAt(i))
    remaining += Math.max(0, current.radii[i] - limit)
  }
  c.globalAlpha = clamp(remaining / 18, 0.08, 0.85)
  c.stroke()
  c.globalAlpha = 1
}

function scarReach(scar: Scar): number {
  const scale = scar.reachScale ?? 1
  if (scar.length !== undefined) return scar.length
  if (scar.tool === 'hammerstone') return Math.max(0.14, scar.depth * 1.7 + 0.1) * scale
  if (scar.tool === 'billet') return Math.max(0.22, scar.depth * 3.5 + 0.16) * scale
  if (scar.tool === 'bopper') return Math.max(0.18, scar.depth * 2.7 + 0.13) * scale
  return Math.max(0.16, scar.depth * 2.4 + 0.12) * scale
}

function drawScars(c: CanvasRenderingContext2D, current: StonePiece, def: StoneDef): void {
  c.save()
  c.beginPath()
  traceOutline(c, current)
  c.closePath()
  c.clip()
  for (const scar of current.scars) {
    const r = radiusAt(current, scar.angle)
    const reach = scarReach(scar)
    const pressure = scar.tool === 'flaker' || scar.tool === 'notcher' || scar.length !== undefined
    const overhang = scar.tool === 'hammerstone' ? 1.22 : 1.34
    const inset = pressure ? 0.42 : overhang - 0.18
    const travel = scar.travel ?? scar.angle + Math.PI
    const cx = Math.cos(scar.angle) * r + Math.cos(travel) * reach * inset
    const cy = Math.sin(scar.angle) * r + Math.sin(travel) * reach * inset

    c.save()
    c.translate(cx, cy)
    c.rotate(pressure ? travel - Math.PI : travel)
    if (scar.tool === 'hammerstone') drawHammerScar(c, scar, def, reach)
    else if (scar.tool === 'billet' || scar.tool === 'bopper') drawBilletScar(c, scar, def, reach)
    else drawPressureScar(c, scar, def, reach)
    c.restore()
  }
  c.restore()
  c.globalAlpha = 1
}

function drawPressureScar(
  c: CanvasRenderingContext2D,
  scar: Scar,
  def: StoneDef,
  reach: number,
): void {
  const wide = scar.width * 0.72
  const long = reach

  c.fillStyle = def.scar
  c.globalAlpha = 0.72 + scar.quality * 0.22
  c.beginPath()
  c.ellipse(0, 0, long, wide, 0, 0, Math.PI * 2)
  c.fill()

  c.strokeStyle = 'rgba(255, 244, 220, 0.55)'
  c.lineWidth = Math.min(0.012, Math.max(0.004, wide * 0.45))
  c.globalAlpha = 0.9
  c.beginPath()
  c.ellipse(0, 0, long, wide, 0, 0, Math.PI * 2)
  c.stroke()

  c.strokeStyle = 'rgba(30, 20, 14, 0.45)'
  c.lineWidth = 0.008
  for (const ring of [0.38, 0.62, 0.84]) {
    c.beginPath()
    c.ellipse(long * 0.08, 0, long * ring, wide * ring, 0, Math.PI * 0.15, Math.PI * 1.15)
    c.stroke()
  }
}

function drawHammerScar(
  c: CanvasRenderingContext2D,
  scar: Scar,
  def: StoneDef,
  reach: number,
): void {
  const wide = scar.width * 0.95
  const long = reach

  c.fillStyle = def.scar
  c.globalAlpha = 0.78 + scar.quality * 0.18
  c.beginPath()
  c.moveTo(-long * 1.08, wide * 0.78)
  c.bezierCurveTo(-long * 0.4, wide * 1.02, long * 0.22, wide * 0.92, long * 0.52, wide * 0.62)
  c.quadraticCurveTo(long * 1.02, 0, long * 0.52, -wide * 0.62)
  c.bezierCurveTo(long * 0.22, -wide * 0.92, -long * 0.4, -wide * 1.02, -long * 1.08, -wide * 0.78)
  c.quadraticCurveTo(-long * 1.22, 0, -long * 1.08, wide * 0.78)
  c.closePath()
  c.fill()

  c.strokeStyle = 'rgba(255, 236, 210, 0.7)'
  c.lineWidth = 0.012
  c.globalAlpha = 0.95
  c.stroke()

  c.fillStyle = 'rgba(20, 12, 8, 0.28)'
  c.globalAlpha = 0.85
  c.beginPath()
  c.ellipse(-long * 0.42, 0, long * 0.26, wide * 0.4, 0, 0, Math.PI * 2)
  c.fill()

  c.strokeStyle = 'rgba(40, 24, 16, 0.55)'
  c.lineWidth = 0.01
  for (const ring of [0.34, 0.58]) {
    c.beginPath()
    c.ellipse(-long * 0.08, 0, long * ring, wide * ring * 0.78, 0, Math.PI * 0.2, Math.PI * 1.8)
    c.stroke()
  }
}

function drawBilletScar(
  c: CanvasRenderingContext2D,
  scar: Scar,
  def: StoneDef,
  reach: number,
): void {
  const copper = scar.tool === 'bopper'
  const wide = scar.width * (copper ? 0.62 : 0.78)
  const long = reach

  c.fillStyle = def.scar
  c.globalAlpha = 0.64 + scar.quality * 0.24
  c.beginPath()
  c.moveTo(-long * 1.2, wide * 0.68)
  c.bezierCurveTo(-long * 0.35, wide * 0.98, long * 0.28, wide * 0.82, long * 0.58, wide * 0.52)
  c.quadraticCurveTo(long * 1.05, 0, long * 0.58, -wide * 0.52)
  c.bezierCurveTo(long * 0.28, -wide * 0.82, -long * 0.35, -wide * 0.98, -long * 1.2, -wide * 0.68)
  c.quadraticCurveTo(-long * 1.34, 0, -long * 1.2, wide * 0.68)
  c.closePath()
  c.fill()

  c.strokeStyle = copper ? 'rgba(255, 244, 220, 0.42)' : 'rgba(255, 244, 220, 0.5)'
  c.lineWidth = copper ? 0.007 : 0.009
  c.globalAlpha = 0.85
  c.stroke()

  c.strokeStyle = copper ? 'rgba(30, 20, 14, 0.32)' : 'rgba(30, 20, 14, 0.4)'
  c.lineWidth = copper ? 0.005 : 0.006
  const ripples = copper ? [0.22, 0.4, 0.58, 0.74] : [0.18, 0.32, 0.46, 0.6, 0.74, 0.88]
  for (const along of ripples) {
    const x = long * 0.62 - long * 1.45 * along
    const spread = wide * (0.42 + Math.sin(along * Math.PI) * 0.42)
    c.beginPath()
    c.moveTo(x, -spread)
    c.quadraticCurveTo(x + long * 0.05, 0, x, spread)
    c.stroke()
  }
}

function drawFlute(c: CanvasRenderingContext2D, current: StonePiece, def: StoneDef): void {
  const flute = current.flute
  if (!flute) return
  const baseR = radiusAt(current, Math.PI / 2)
  const tipR = radiusAt(current, -Math.PI / 2)
  const faceLen = Math.max(0.4, baseR + tipR)
  const len = clamp(flute.ratio, 0.06, 1) * faceLen
  const halfW = clamp(0.115 + (1 - current.thickness) * 0.015, 0.095, 0.135)
  const endW = halfW * (flute.stepped ? 0.86 : 0.68)

  c.save()
  c.translate(0, baseR)
  c.rotate(flute.travel)

  const channel = c.createLinearGradient(0, -halfW, 0, halfW)
  channel.addColorStop(0, def.bodyDark)
  channel.addColorStop(0.35, def.scar)
  channel.addColorStop(0.7, def.scar)
  channel.addColorStop(1, def.bodyDark)

  c.beginPath()
  c.moveTo(-0.08, -halfW)
  c.bezierCurveTo(len * 0.35, -halfW * 0.98, len * 0.72, -endW * 1.04, len * 0.92, -endW)
  if (flute.stepped) {
    c.lineTo(len, -endW * 0.88)
    c.lineTo(len, endW * 0.88)
    c.lineTo(len * 0.92, endW)
  } else {
    c.quadraticCurveTo(len * 1.04, 0, len * 0.92, endW)
  }
  c.bezierCurveTo(len * 0.72, endW * 1.04, len * 0.35, halfW * 0.98, -0.08, halfW)
  c.closePath()
  c.fillStyle = channel
  c.globalAlpha = 0.84
  c.fill()

  c.fillStyle = 'rgba(12, 8, 6, 0.2)'
  c.globalAlpha = 0.75
  c.fill()

  // Stroke only the lateral margins and feathered termination (open at the basal platform)
  c.beginPath()
  c.moveTo(-0.08, -halfW)
  c.bezierCurveTo(len * 0.35, -halfW * 0.98, len * 0.72, -endW * 1.04, len * 0.92, -endW)
  if (flute.stepped) {
    c.lineTo(len, -endW * 0.88)
    c.lineTo(len, endW * 0.88)
    c.lineTo(len * 0.92, endW)
  } else {
    c.quadraticCurveTo(len * 1.04, 0, len * 0.92, endW)
  }
  c.bezierCurveTo(len * 0.72, endW * 1.04, len * 0.35, halfW * 0.98, -0.08, halfW)
  c.strokeStyle = 'rgba(255, 246, 224, 0.72)'
  c.lineWidth = 0.01
  c.globalAlpha = 0.88
  c.stroke()

  c.strokeStyle = 'rgba(24, 16, 10, 0.28)'
  c.lineWidth = 0.006
  c.globalAlpha = 0.7
  const steps = Math.max(3, Math.round(len * 7))
  for (let i = 1; i < steps; i += 1) {
    const along = (i / steps) * len * 0.88
    const spread = (halfW + (endW - halfW) * (i / steps)) * 0.74
    c.beginPath()
    c.moveTo(along, -spread)
    c.quadraticCurveTo(along + 0.032, 0, along, spread)
    c.stroke()
  }

  if (flute.stepped) {
    c.strokeStyle = 'rgba(20, 12, 8, 0.72)'
    c.lineWidth = 0.014
    c.beginPath()
    c.moveTo(len, -endW * 0.92)
    c.lineTo(len, endW * 0.92)
    c.stroke()
  }

  c.globalAlpha = 1
  c.restore()
}

function drawFluteSpot(c: CanvasRenderingContext2D): void {
  if (!state.piece) return
  const baseIdx = indexAt(Math.PI / 2)
  const r = state.piece.radii[baseIdx] ?? 0.36
  const x = layout.cx + Math.cos(Math.PI / 2) * r * layout.scale
  const y = layout.cy + Math.sin(Math.PI / 2) * r * layout.scale

  c.save()
  c.fillStyle = '#0e0d0c'
  c.strokeStyle = 'rgba(246, 238, 222, 0.88)'
  c.lineWidth = 1.6
  c.beginPath()
  c.arc(x, y, 5.5, 0, Math.PI * 2)
  c.fill()
  c.stroke()
  c.restore()
}

function drawSheen(c: CanvasRenderingContext2D, def: StoneDef): void {
  const sheen = c.createRadialGradient(-0.28, -0.34, 0.05, -0.1, -0.1, 0.9)
  sheen.addColorStop(0, def.sheen)
  sheen.addColorStop(1, 'rgba(255,255,255,0)')
  c.fillStyle = sheen
  c.fillRect(-1.4, -1.4, 2.8, 2.8)
  if (!def.gloss) return
  const sharp = def.finish === 'glass' || def.finish === 'porcelain'
  const gloss = c.createRadialGradient(-0.34, -0.4, 0.01, -0.28, -0.32, sharp ? 0.34 : 0.5)
  gloss.addColorStop(0, sharp ? 'rgba(255, 255, 255, 0.86)' : 'rgba(255, 255, 255, 0.58)')
  gloss.addColorStop(0.45, 'rgba(255, 248, 236, 0.22)')
  gloss.addColorStop(1, 'rgba(255,255,255,0)')
  c.fillStyle = gloss
  c.fillRect(-1.4, -1.4, 2.8, 2.8)
}

function drawChalk(c: CanvasRenderingContext2D): void {
  c.fillStyle = 'rgba(244, 238, 226, 0.28)'
  for (let i = 0; i < 46; i += 1) {
    const x = Math.sin(i * 9.4) * 0.78
    const y = Math.cos(i * 6.1) * 0.82
    c.beginPath()
    c.ellipse(x, y, 0.028 + (i % 3) * 0.008, 0.016, i, 0, Math.PI * 2)
    c.fill()
  }
}

function drawGrain(c: CanvasRenderingContext2D): void {
  for (let i = 0; i < 90; i += 1) {
    const x = Math.sin(i * 12.2) * 0.82
    const y = Math.cos(i * 7.7) * 0.86
    c.fillStyle = i % 2 ? 'rgba(255, 248, 236, 0.28)' : 'rgba(90, 70, 52, 0.22)'
    c.beginPath()
    c.arc(x, y, 0.012 + (i % 4) * 0.005, 0, Math.PI * 2)
    c.fill()
  }
}

function radiusAt(current: StonePiece, angle: number): number {
  const wrapped = ((angle + Math.PI) / (Math.PI * 2)) * SAMPLE_DRAW
  const index = Math.round(wrapped) % SAMPLE_DRAW
  return current.radii[(index + SAMPLE_DRAW) % SAMPLE_DRAW]
}

function drawAim(c: CanvasRenderingContext2D): void {
  if (!state.spot || !state.piece) return
  const r = state.piece.radii[state.spot.index]
  const x = layout.cx + Math.cos(state.spot.angle) * r * layout.scale
  const y = layout.cy + Math.sin(state.spot.angle) * r * layout.scale

  c.save()
  c.strokeStyle = 'rgba(244, 232, 210, 0.9)'
  c.lineWidth = 2
  c.beginPath()
  c.arc(x, y, motion.aimR, 0, Math.PI * 2)
  c.stroke()

  if (state.difficulty !== 'expert') {
    c.fillStyle = '#f4e8d2'
    c.beginPath()
    c.arc(x, y, aimTargetR(), 0, Math.PI * 2)
    c.fill()
    c.strokeStyle = '#2a2118'
    c.lineWidth = 1.5
    c.stroke()
  }

  const aimAngle = state.phase === 'accuracy' ? state.travel - Math.PI : motion.arrow
  const tailX = x + Math.cos(aimAngle) * (motion.aimR + 18)
  const tailY = y + Math.sin(aimAngle) * (motion.aimR + 18)
  const headX = x - Math.cos(aimAngle) * (motion.aimR * 0.55)
  const headY = y - Math.sin(aimAngle) * (motion.aimR * 0.55)
  c.strokeStyle = 'rgba(92, 68, 44, 0.9)'
  c.lineWidth = 3
  c.beginPath()
  c.moveTo(tailX, tailY)
  c.lineTo(headX, headY)
  c.stroke()
  const heading = Math.atan2(headY - tailY, headX - tailX)
  c.save()
  c.translate(headX, headY)
  c.rotate(heading)
  c.fillStyle = '#d8c4a4'
  c.strokeStyle = '#5c4632'
  c.lineWidth = 1.4
  c.beginPath()
  c.moveTo(18, 0)
  c.lineTo(6, -9)
  c.lineTo(3, -4)
  c.lineTo(-8, -7)
  c.lineTo(-4, 0)
  c.lineTo(-8, 7)
  c.lineTo(3, 4)
  c.lineTo(6, 9)
  c.closePath()
  c.fill()
  c.stroke()
  c.beginPath()
  c.moveTo(14, 0)
  c.lineTo(-1, 0)
  c.stroke()
  c.restore()

  if (state.phase === 'accuracy') {
    const ballX = x + Math.cos(aimAngle) * motion.ball
    const ballY = y + Math.sin(aimAngle) * motion.ball
    const overlapping = state.difficulty !== 'expert' && Math.abs(motion.ball) <= motion.dotR + aimTargetR()
    c.fillStyle = overlapping ? '#ffd0c8' : '#e23b32'
    c.beginPath()
    c.arc(ballX, ballY, motion.dotR, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}

function drawImpact(c: CanvasRenderingContext2D): void {
  if (!state.spot || !state.piece) return
  const r = state.piece.radii[state.spot.index]
  const x = layout.cx + Math.cos(state.spot.angle) * r * layout.scale
  const y = layout.cy + Math.sin(state.spot.angle) * r * layout.scale
  c.strokeStyle = state.result?.kind === 'clean' ? 'rgba(244, 228, 196, 0.9)' : 'rgba(226, 59, 50, 0.8)'
  c.lineWidth = 2
  c.beginPath()
  c.arc(x, y, 16, 0, Math.PI * 2)
  c.stroke()
}

function drawParticles(c: CanvasRenderingContext2D): void {
  for (const particle of particles) {
    c.globalAlpha = clamp(particle.life * 2, 0, 1)
    c.fillStyle = particle.color
    c.beginPath()
    c.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
    c.fill()
  }
  c.globalAlpha = 1
}

function paintPower(): void {
  const bar = document.querySelector<HTMLElement>('#power-bar')
  const zone = document.querySelector<HTMLElement>('#power-zone')
  const slider = document.querySelector<HTMLElement>('#power-slider')
  if (!bar || !zone || !slider) return
  const stepped = state.spot ? stepNear(piece(), state.spot.angle) : false
  const zoneScale = state.spot && state.piece ? hitZoneScale(state.piece, state.spot.angle) : 1
  bar.classList.toggle('tapered', state.difficulty === 'expert')
  if (state.difficulty === 'expert') {
    bar.style.background = 'linear-gradient(90deg, #8d7358, #d7c2a0)'
    zone.style.opacity = '0'
    slider.style.left = `${motion.slider * 100}%`
    return
  }
  const spec = flutingAttempt() ? fluteSpec(state.pointId) : null
  const bands = spec ? fluteBarBands(spec, state.difficulty, zoneScale) : barBands(stepped, state.difficulty, zoneScale)
  const pct = (value: number) => `${(value * 100).toFixed(2)}%`
  bar.style.background = `linear-gradient(90deg,
    #c4332a 0%,
    #c4332a ${pct(Math.max(0, bands.yellow0 - 0.04))},
    #e0b03a ${pct(bands.yellow0)},
    #e0b03a ${pct(bands.green0)},
    #3faf62 ${pct(bands.green0)},
    #3faf62 ${pct(bands.green1)},
    #e0b03a ${pct(bands.green1)},
    #e0b03a ${pct(bands.yellow1)},
    #c4332a ${pct(Math.min(1, bands.yellow1 + 0.04))},
    #c4332a 100%)`
  zone.style.opacity = '0'
  slider.style.left = `${motion.slider * 100}%`
}

function updatePlayChrome(): void {
  if (state.screen !== 'play') return
  const panel = document.querySelector('#power-panel')
  const zone = document.querySelector('#power-zone')
  panel?.classList.toggle('live', state.phase === 'power' || state.phase === 'length')
  zone?.classList.toggle('length-zone', state.phase === 'length')
  const finish = app.querySelector<HTMLButtonElement>('[data-action="finish"]')
  if (finish) finish.disabled = !finishReady()
  const hint = !state.tutorial && state.phase === 'place' ? state.activeHint : null
  const pouch = app.querySelector<HTMLButtonElement>('.pouch-btn')
  pouch?.classList.toggle('suggest', hint !== null)
  const hintEl = app.querySelector<HTMLButtonElement>('#tool-hint')
  if (hintEl) {
    hintEl.textContent = hint?.label ?? ''
    hintEl.hidden = hint === null
  }
  paintPower()
}

function syncAppHeight(): void {
  const height = window.visualViewport?.height ?? window.innerHeight
  document.documentElement.style.setProperty('--app-height', `${Math.round(height)}px`)
  if (canvas) resizeCanvas()
}

syncAppHeight()
window.addEventListener('resize', syncAppHeight)
window.visualViewport?.addEventListener('resize', syncAppHeight)
window.visualViewport?.addEventListener('scroll', syncAppHeight)

window.addEventListener('pointerdown', () => unlockAudio(), { passive: true })

document.addEventListener('gesturestart', (event) => {
  event.preventDefault()
})

window.addEventListener('keydown', (event) => {
  if (event.code !== 'Space' && event.code !== 'Enter') return
  if (state.screen !== 'play') return
  event.preventDefault()
  if (state.phase === 'place' && state.spot && !state.tutorial) startAccuracy()
  else if (state.phase === 'accuracy' || state.phase === 'power' || state.phase === 'length') resolveTap()
})

window.addEventListener(
  'pointerdown',
  (event) => {
    if (state.screen !== 'play') return
    if (state.phase !== 'accuracy' && state.phase !== 'power' && state.phase !== 'length') return
    const target = event.target
    if (target instanceof Element && target.closest('button')) return
    event.preventDefault()
    unlockAudio()
    resolveTap()
  },
  { passive: false },
)

if (import.meta.env.PROD && location.protocol.startsWith('http') && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('./sw.js')
  })
}

window.addEventListener('pagehide', () => {
  flushPlayClock()
  saveProgress()
})
document.addEventListener('visibilitychange', () => {
  flushPlayClock()
  if (document.visibilityState === 'hidden') saveProgress()
})

window.flintBannerHeight = (height: number) => {
  const slot = Math.max(0, Math.round(height))
  document.documentElement.style.setProperty('--ad-banner', `${slot}px`)
}

window.flintPrivacyOptions = (available: boolean) => {
  privacyOptionsAvailable = available === true
  if (state.settingsOpen) render()
}

window.flintAdEvent = (event: string, kind: string) => {
  if (!nativeAdPending) return
  nativeAdPending = false
  if (
    event === 'earned' &&
    kind === 'double' &&
    state.ad === 'double' &&
    state.piece &&
    state.grade &&
    !state.sold &&
    !state.breakSaved &&
    state.pointId
  ) {
    state.shells += pointWorth() * 2
    state.sold = true
    state.ad = null
    state.adNote = ''
    saveShells(state.shells)
    render()
    return
  }
  if (event === 'earned' && kind === 'save' && state.ad === 'save' && state.piece?.broken) {
    state.piece.broken = false
    state.breakSaved = true
    state.ad = null
    state.adNote = ''
    state.screen = 'play'
    state.phase = 'place'
    state.spot = null
    render()
    return
  }
  if (event !== 'closed' && event !== 'failed') return
  if (state.ad === 'interstitial' || kind === 'interstitial') {
    state.ad = null
    clearInterstitialClock()
  } else if (state.ad) {
    state.ad = null
  }
  state.adNote = event === 'failed' ? 'The test ad could not load. You can try again.' : ''
  render()
}

declare global {
  interface Window {
    flintBannerHeight?: (height: number) => void
    flintPrivacyOptions?: (available: boolean) => void
    flintAdEvent?: (event: string, kind: string) => void
  }
}

restoreProgress()
render()
window.setInterval(() => {
  if (state.screen === 'play') flushPlayClock()
}, 1000)
