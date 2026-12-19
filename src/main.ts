import './style.css'
import { playMiss, playPlace, playShatter, playStrike, unlockAudio } from './audio.ts'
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
import { POINTS, pointById, pointPreviewPath, type PointId } from './points.ts'
import {
  angleAt,
  applyStrike,
  clamp,
  createPiece,
  excessAt,
  gradePiece,
  idealLength,
  idealPower,
  massOutside,
  nearestEdge,
  progressOf,
  setActivePoint,
  setFreestyle,
  isFreestyle,
  targetRadius,
  type StonePiece,
  type StrikeResult,
  type StrikeSpot,
} from './stone.ts'

type Screen = 'title' | 'stone' | 'point' | 'tool' | 'play' | 'result'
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
  screen: 'title' as Screen,
  stoneId: null as StoneId | null,
  pointId: null as PointId | 'freestyle' | null,
  toolId: null as ToolId | null,
  piece: null as StonePiece | null,
  startMass: 1,
  seed: 1,
  phase: 'place' as Phase,
  spot: null as StrikeSpot | null,
  accuracy: 0,
  power: 0,
  length: 0.5,
  ideal: 0.5,
  idealLength: 0.55,
  result: null as StrikeResult | null,
  grade: null as ReturnType<typeof gradePiece> | null,
  lockUntil: 0,
  coach: true,
  resumePlay: false,
}

const motion = {
  dotX: 0,
  dotY: 0,
  dotVX: 0,
  dotVY: 0,
  slider: 0,
  sliderDir: 1,
  circleR: 64,
  aimR: 64,
  targetR: 7,
  dotR: 8,
}

let canvas: HTMLCanvasElement | null = null
let ctx: CanvasRenderingContext2D | null = null
let particles: Particle[] = []
let raf = 0
let lastTime = 0
let layout = { cx: 0, cy: 0, scale: 1, width: 0, height: 0 }

function stone(): StoneDef {
  if (!state.stoneId) throw new Error('No stone selected')
  return stoneById(state.stoneId)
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

function dotSpeed(): number {
  const speed = (150 + progress() * 340) * 0.8
  return state.toolId === 'flaker' ? speed * 0.7 : speed
}

function pointName(): string {
  if (state.pointId === 'freestyle') return 'Freestyle'
  return pointById(state.pointId ?? 'clovis').name
}

function finishReady(): boolean {
  return progress() >= (state.pointId === 'freestyle' ? 0.4 : 0.62)
}

function powerWindow(): number {
  const base = 0.2 * tool().windowScale * (0.72 + stone().flakeEase * 0.28)
  return Math.max(0.045, base * (1 - progress() * 0.72))
}

function lengthWindow(): number {
  const base = 0.18 * tool().windowScale * (0.72 + stone().flakeEase * 0.28)
  return Math.max(0.04, base * (1 - progress() * 0.72))
}

function pressureFlaking(): boolean {
  return state.toolId === 'flaker'
}

function render(): void {
  stopLoop()
  canvas = null
  ctx = null

  if (state.screen === 'title') app.innerHTML = titleView()
  else if (state.screen === 'stone') app.innerHTML = stoneView()
  else if (state.screen === 'point') app.innerHTML = pointView()
  else if (state.screen === 'tool') app.innerHTML = toolView()
  else if (state.screen === 'result') app.innerHTML = resultView()
  else app.innerHTML = playView()

  bind()
  if (state.screen === 'play' || state.screen === 'result') mountCanvas()
}

function titleView(): string {
  return `
    <main class="shell title-shell">
      <section class="hero-card">
        <p class="eyebrow">Workbench</p>
        <h1>Flintknapping Floor</h1>
        <p class="lede">Choose a stone and a tool, set the strike, then time the blow. Accuracy is the bouncing dot. Power is the sliding square.</p>
        <ol class="steps">
          <li><strong>Place the circle.</strong> Tap the edge where the flake should start. The dot in the center is the target.</li>
          <li><strong>Catch the red dot.</strong> It bounces inside the circle. Tap when it covers the center spot.</li>
          <li><strong>Hit the colored band.</strong> A square slides along the bar. Tap while it sits on the color. That sets the power.</li>
          <li><strong>Set the flake length.</strong> With the pressure flaker, the bar comes back. Tap while the square is on the color to set how far the flake runs.</li>
        </ol>
        <p class="note">As the point comes along, the red dot moves faster and the colored band gets smaller.</p>
        <p class="note">On iPhone, open this in Safari, tap Share, then Add to Home Screen. It plays full screen from there.</p>
        <button class="primary" data-action="start" type="button">Pick a stone</button>
      </section>
    </main>
  `
}

function stoneView(): string {
  const cards = STONES.map(
    (item) => `
        <button class="choice stone-choice ${state.stoneId === item.id ? 'selected' : ''}" data-stone="${item.id}" type="button">
        <span class="swatch" style="--stone:${item.body}; --stone-dark:${item.bodyDark}; --cortex:${item.cortex}"></span>
        <span class="choice-copy">
          <span class="choice-kicker">${item.origin}</span>
          <strong>${item.name}</strong>
          <span>${item.blurb}</span>
        </span>
      </button>
    `,
  ).join('')

  return `
    <main class="shell">
      <header class="topbar">
        <button class="ghost" data-action="title" type="button">Back</button>
        <p class="eyebrow">Stone</p>
      </header>
      <h1>Choose the stone</h1>
      <p class="lede">Each piece breaks differently. Glass wants a light hand. Quartzite wants a heavier one.</p>
      <div class="choice-grid">${cards}</div>
      <div class="footer-actions">
        <button class="primary" data-action="to-point" type="button" ${state.stoneId ? '' : 'disabled'}>Choose a point</button>
      </div>
    </main>
  `
}

function pointView(): string {
  const freestyleCard = `
      <button class="choice point-choice ${state.pointId === 'freestyle' ? 'selected' : ''}" data-point="freestyle" type="button">
        <svg class="point-preview" viewBox="-48 -52 96 104" aria-hidden="true">
          <path d="M0 -40 C18 -28 28 -8 26 14 C24 34 12 46 0 48 C-14 46 -28 30 -26 8 C-24 -16 -14 -32 0 -40 Z"></path>
        </svg>
        <span class="choice-copy">
          <span class="choice-kicker">No set outline</span>
          <strong>Freestyle</strong>
          <span>Shape the stone however you want. There is no dashed pattern to follow.</span>
        </span>
      </button>
    `
  const cards = POINTS.map(
    (item) => `
      <button class="choice point-choice ${state.pointId === item.id ? 'selected' : ''}" data-point="${item.id}" type="button">
        <svg class="point-preview" viewBox="-48 -52 96 104" aria-hidden="true">
          <path d="${pointPreviewPath(item.id)}"></path>
        </svg>
        <span class="choice-copy">
          <span class="choice-kicker">${item.place}</span>
          <strong>${item.name}</strong>
          <span>${item.blurb}</span>
        </span>
      </button>
    `,
  ).join('')

  return `
    <main class="shell">
      <header class="topbar">
        <button class="ghost" data-action="stone" type="button">Back</button>
        <p class="eyebrow">${state.stoneId ? stoneById(state.stoneId).name : 'Point'}</p>
      </header>
      <h1>Choose the point</h1>
      <p class="lede">Pick a named point, or freestyle and shape the stone without a pattern.</p>
      <div class="choice-grid">${freestyleCard}${cards}</div>
      <div class="footer-actions">
        <button class="primary" data-action="to-tool" type="button" ${state.pointId ? '' : 'disabled'}>Choose a tool</button>
      </div>
    </main>
  `
}

function toolView(): string {
  const cards = TOOLS.map(
    (item) => `
      <button class="choice ${state.toolId === item.id ? 'selected' : ''}" data-tool="${item.id}" type="button">
        <span class="tool-mark" data-tool-mark="${item.id}"></span>
        <span class="choice-copy">
          <span class="choice-kicker">${item.kind}</span>
          <strong>${item.name}</strong>
          <span>${item.blurb}</span>
        </span>
      </button>
    `,
  ).join('')

  const backAction = state.resumePlay ? 'resume' : 'point'
  const beginLabel = state.resumePlay ? 'Back to the bench' : 'Sit down to knap'

  return `
    <main class="shell">
      <header class="topbar">
        <button class="ghost" data-action="${backAction}" type="button">Back</button>
        <p class="eyebrow">${state.stoneId ? stoneById(state.stoneId).name : 'Tool'}</p>
      </header>
      <h1>Choose the tool</h1>
      <p class="lede">You can change tools at the bench. A hammerstone opens the cobble. A flaker finishes the edge.</p>
      <div class="choice-grid">${cards}</div>
      <div class="footer-actions">
        <button class="primary" data-action="begin" type="button" ${state.toolId ? '' : 'disabled'}>${beginLabel}</button>
      </div>
    </main>
  `
}

function playView(): string {
  const current = piece()
  const pct = Math.round(progress() * 100)
  const phaseLabel =
    state.phase === 'place'
      ? 'Place the strike'
      : state.phase === 'accuracy'
        ? 'Tap when the red dot covers the center'
        : state.phase === 'power'
          ? 'Tap when the square is on the color'
          : state.phase === 'length'
            ? 'Tap when the square is on the length'
            : (state.result?.title ?? 'Reading the flake')

  return `
    <main class="play-shell">
      <header class="play-top">
        <div>
          <p class="eyebrow">${stone().name} · ${pointName()} · ${tool().name}</p>
          <h1>${phaseLabel}</h1>
        </div>
        <button class="ghost" data-action="leave" type="button">Leave bench</button>
      </header>
      <section class="hud">
        <div>
          <span>${state.pointId === 'freestyle' ? 'Work on the stone' : 'Toward the point'}</span>
          <div class="meter"><i style="width:${pct}%"></i></div>
        </div>
        <p>${pct}% · ${current.cleanFlakes} clean flakes · ${current.flaws.length} ${current.flaws.length === 1 ? 'flaw' : 'flaws'}</p>
      </section>
      <div class="stage-wrap">
        <canvas id="bench" aria-label="Knapping bench"></canvas>
        ${state.coach ? coachView() : ''}
      </div>
      <section class="power-panel ${state.phase === 'power' || state.phase === 'length' ? 'live' : ''}" id="power-panel">
        <div class="power-labels" id="bar-labels"><span>${state.phase === 'length' ? 'Short' : 'Light'}</span><span>${state.phase === 'length' ? 'Length' : 'Power'}</span><span>${state.phase === 'length' ? 'Long' : 'Hard'}</span></div>
        <div class="power-bar" id="power-bar">
          <i class="power-zone" id="power-zone"></i>
          <b class="power-slider" id="power-slider"></b>
        </div>
        <p class="power-help">${barHelp()}</p>
      </section>
      <div class="play-actions">
        <button class="primary" data-action="strike" type="button" ${state.phase === 'place' && state.spot ? '' : 'disabled'}>Strike</button>
        <button class="secondary" data-action="change-tool" type="button">Change tool</button>
        <button class="secondary" data-action="finish" type="button" ${finishReady() ? '' : 'disabled'}>Set the point down</button>
      </div>
      <p class="hint" id="hint">${hintText()}</p>
    </main>
  `
}

function coachView(): string {
  return `
    <div class="coach">
      <p><strong>First strike.</strong> Tap the edge of the stone to set the circle. The small dot in the middle is the target. Press Strike, then tap when the red dot covers that spot.</p>
      <button class="primary" data-action="dismiss-coach" type="button">Got it</button>
    </div>
  `
}

function resultView(): string {
  const broken = piece().broken
  const grade = state.grade
  return `
    <main class="shell result-shell">
      <p class="eyebrow">${stone().name}</p>
      <h1>${broken ? 'Broken on the bench' : (grade?.title ?? 'Set down')}</h1>
      <p class="lede">${broken ? 'The piece split. A new stone is the only way on.' : (grade?.detail ?? '')}</p>
      ${broken ? '' : `<p class="score">${grade?.score ?? 0}<span> / 100</span></p>`}
      <div class="stage-wrap result-stage">
        <canvas id="bench" aria-label="Finished stone"></canvas>
      </div>
      <p class="hint">${piece().strikes} strikes · ${piece().cleanFlakes} clean flakes · ${piece().flaws.length} ${piece().flaws.length === 1 ? 'flaw' : 'flaws'}</p>
      <div class="footer-actions">
        <button class="primary" data-action="again" type="button">Knap another stone</button>
        <button class="secondary" data-action="title" type="button">Back to the start</button>
      </div>
    </main>
  `
}

function hintText(): string {
  if (state.phase === 'place' && !state.spot) return 'Tap close to the edge. The circle snaps to the platform.'
  if (state.phase === 'place' && state.spot) {
    const excess = excessAt(piece(), state.spot.index)
    if (excess < 0.03) {
      return state.pointId === 'freestyle'
        ? 'This edge is already thin. A heavy tool can break it.'
        : 'This edge is already close to the line. A heavy tool will cut past it.'
    }
    if (excess > tool().maxBite * 1.15) return 'Plenty of stone here. This may take more than one flake.'
    return 'Move the circle if you want a different platform, then strike.'
  }
  if (state.phase === 'accuracy') return 'Watch the red dot. Tap anywhere when it covers the center.'
  if (state.phase === 'power') return 'The square keeps sliding. Tap while it overlaps the colored band.'
  if (state.phase === 'length') return 'The square keeps sliding. Tap while it overlaps the length band.'
  return state.result?.detail ?? ''
}

function barHelp(): string {
  if (state.phase === 'length') return 'The colored band is the flake length this edge needs.'
  if (state.phase === 'power') return 'The colored band is the force this spot needs.'
  return pressureFlaking()
    ? 'Power comes after the accuracy tap. Flake length comes after power.'
    : 'The power bar appears after the accuracy tap.'
}

function bind(): void {
  app.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((button) => {
    button.addEventListener('click', () => onAction(button.dataset.action ?? ''))
  })
  app.querySelectorAll<HTMLButtonElement>('[data-stone]').forEach((button) => {
    button.addEventListener('click', () => {
      state.stoneId = button.dataset.stone as StoneId
      render()
    })
  })
  app.querySelectorAll<HTMLButtonElement>('[data-point]').forEach((button) => {
    button.addEventListener('click', () => {
      state.pointId = button.dataset.point as PointId | 'freestyle'
      render()
    })
  })
  app.querySelectorAll<HTMLButtonElement>('[data-tool]').forEach((button) => {
    button.addEventListener('click', () => {
      state.toolId = button.dataset.tool as ToolId
      render()
    })
  })
}

function onAction(action: string): void {
  unlockAudio()
  if (action === 'start' || action === 'stone') {
    state.resumePlay = false
    state.screen = 'stone'
    render()
    return
  }
  if (action === 'title') {
    state.screen = 'title'
    state.piece = null
    state.resumePlay = false
    render()
    return
  }
  if (action === 'to-point' && state.stoneId) {
    state.screen = 'point'
    render()
    return
  }
  if (action === 'to-tool' && state.stoneId && state.pointId) {
    state.screen = 'tool'
    render()
    return
  }
  if (action === 'resume' && state.piece) {
    state.screen = 'play'
    state.phase = 'place'
    state.resumePlay = false
    render()
    return
  }
  if (action === 'begin' && state.stoneId && state.pointId && state.toolId) {
    if (state.resumePlay && state.piece) {
      state.screen = 'play'
      state.phase = 'place'
      state.spot = null
      state.resumePlay = false
      render()
      return
    }
    beginPiece()
    return
  }
  if (action === 'dismiss-coach') {
    state.coach = false
    render()
    return
  }
  if (action === 'strike') {
    startAccuracy()
    return
  }
  if (action === 'change-tool') {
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
    state.screen = 'title'
    state.piece = null
    state.resumePlay = false
    render()
    return
  }
  if (action === 'again') {
    state.screen = 'stone'
    state.piece = null
    state.grade = null
    state.resumePlay = false
    render()
  }
}

function beginPiece(): void {
  if (!state.pointId) return
  if (state.pointId === 'freestyle') setFreestyle(true)
  else setActivePoint(state.pointId)
  state.seed = Math.floor(Math.random() * 1000) + 1
  state.piece = createPiece(state.seed)
  state.startMass = massOutside(state.piece)
  state.screen = 'play'
  state.phase = 'place'
  state.spot = null
  state.result = null
  state.grade = null
  state.coach = true
  state.resumePlay = false
  particles = []
  render()
}

function finishPiece(): void {
  if (!state.piece || !finishReady()) return
  state.grade = gradePiece(state.piece, state.startMass)
  state.screen = 'result'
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
  layout.cy = rect.height / 2
  const shortSide = Math.min(rect.width, rect.height)
  motion.circleR = clamp(shortSide * 0.11, 40, 68)
  const margin = motion.circleR + 10
  const fitted = Math.min((rect.width / 2 - margin) / 1.32, (rect.height / 2 - margin) / 1.32)
  const room = shortSide / 2 - 8
  const previous = Math.min(fitted * 1.25, room / 1.3)
  const stoneFit = (shortSide / 2 - 6) / 1.28
  layout.scale = Math.max(36, Math.min(previous * 1.25, stoneFit))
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
  if (state.phase !== 'place' || state.coach) return
  if (performance.now() < state.lockUntil) return

  const rect = canvas.getBoundingClientRect()
  const x = (event.clientX - rect.left - layout.cx) / layout.scale
  const y = (event.clientY - rect.top - layout.cy) / layout.scale
  const edge = nearestEdge(piece(), x, y)
  const hint = document.querySelector('#hint')
  if (edge.distance > 0.28 && edge.radius > piece().radii[edge.index] + 0.05) {
    if (hint) hint.textContent = 'That tap was off the stone. Aim for the edge.'
    return
  }
  if (edge.radius < piece().radii[edge.index] * 0.42) {
    if (hint) hint.textContent = 'Strike from the edge, not the middle of the face.'
    return
  }
  state.spot = { index: edge.index, angle: angleAt(edge.index) }
  fitAimCircle()
  playPlace()
  updatePlayChrome()
}

function startAccuracy(): void {
  if (state.phase !== 'place' || !state.spot || state.coach) return
  state.phase = 'accuracy'
  state.lockUntil = performance.now() + 280
  fitAimCircle()
  const bound = motion.aimR - motion.dotR - 2
  const angle = Math.random() * Math.PI * 2
  motion.dotX = Math.cos(angle) * bound * 0.72
  motion.dotY = Math.sin(angle) * bound * 0.72
  const heading = angle + Math.PI * (0.65 + Math.random() * 0.5)
  const speed = dotSpeed()
  motion.dotVX = Math.cos(heading) * speed
  motion.dotVY = Math.sin(heading) * speed
  updatePlayChrome()
}

function resolveTap(): void {
  if (performance.now() < state.lockUntil) return
  if (state.phase === 'accuracy') {
    const dist = Math.hypot(motion.dotX, motion.dotY)
    const cover = motion.dotR + motion.targetR + 4
    const accuracy = clamp(1 - Math.max(0, dist - cover) / (motion.aimR * 0.92), 0, 1)
    state.accuracy = accuracy
    if (accuracy < 0.28) playMiss()
    state.phase = 'power'
    state.lockUntil = performance.now() + 260
    const index = state.spot?.index ?? 0
    state.ideal = idealPower(tool(), stone(), excessAt(piece(), index))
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
  const index = state.spot?.index ?? 0
  state.idealLength = idealLength(tool(), excessAt(piece(), index))
  motion.slider = Math.random() < 0.5 ? 0 : 1
  motion.sliderDir = motion.slider === 0 ? 1 : -1
  updatePlayChrome()
}

function settleStrike(): void {
  if (!state.spot) return
  const result = applyStrike(
    piece(),
    stone(),
    tool(),
    state.spot,
    state.accuracy,
    state.power,
    state.ideal,
    pressureFlaking() ? state.length : undefined,
    pressureFlaking() ? state.idealLength : undefined,
  )
  state.result = result
  state.phase = 'resolve'
  state.lockUntil = performance.now() + 700
  spawnFlake(result)
  if (result.kind === 'shatter') playShatter()
  else playStrike(result.kind === 'clean')
  updatePlayChrome()

  window.setTimeout(() => {
    if (!state.piece || state.screen !== 'play') return
    if (piece().broken) {
      state.screen = 'result'
      render()
      return
    }
    if (progress() >= 0.97 && massOutside(piece()) < state.startMass * 0.06) {
      finishPiece()
      return
    }
    state.phase = 'place'
    state.spot = null
    updatePlayChrome()
  }, 900)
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
  if (state.screen === 'play' && state.phase === 'accuracy') {
    motion.dotX += motion.dotVX * dt
    motion.dotY += motion.dotVY * dt
    const bound = motion.aimR - motion.dotR - 2
    const dist = Math.hypot(motion.dotX, motion.dotY)
    if (dist > bound && dist > 0) {
      const nx = motion.dotX / dist
      const ny = motion.dotY / dist
      const incoming = motion.dotVX * nx + motion.dotVY * ny
      motion.dotVX -= 2 * incoming * nx
      motion.dotVY -= 2 * incoming * ny
      motion.dotX = nx * bound
      motion.dotY = ny * bound
    }
  }

  if (state.screen === 'play' && (state.phase === 'power' || state.phase === 'length')) {
    motion.slider += motion.sliderDir * (state.phase === 'length' ? 0.58 : 0.72) * dt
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
  if (state.screen === 'play' && state.spot && state.phase !== 'resolve') drawAim(ctx)
  if (state.screen === 'play' && state.phase === 'resolve' && state.spot) drawImpact(ctx)
  drawParticles(ctx)
}

function drawBench(c: CanvasRenderingContext2D, w: number, h: number): void {
  const wood = c.createLinearGradient(0, 0, w, h)
  wood.addColorStop(0, '#3a2a1c')
  wood.addColorStop(1, '#24180f')
  c.fillStyle = wood
  c.fillRect(0, 0, w, h)
  c.strokeStyle = 'rgba(255, 226, 186, 0.04)'
  c.lineWidth = 2
  for (let y = 12; y < h; y += 18) {
    c.beginPath()
    c.moveTo(0, y)
    c.bezierCurveTo(w * 0.3, y + 4, w * 0.7, y - 3, w, y + 2)
    c.stroke()
  }
  c.fillStyle = '#6a4a32'
  c.beginPath()
  c.ellipse(layout.cx, layout.cy + 10, layout.scale * 1.35, layout.scale * 1.15, 0, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#5a3d28'
  c.beginPath()
  c.ellipse(layout.cx, layout.cy + 8, layout.scale * 1.22, layout.scale * 1.02, 0, 0, Math.PI * 2)
  c.fill()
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
  drawSheen(c, def)
  if (def.id === 'quartzite') drawGrain(c)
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

function drawScars(c: CanvasRenderingContext2D, current: StonePiece, def: StoneDef): void {
  for (const scar of current.scars) {
    const r = radiusAt(current, scar.angle)
    const reach = scar.length ?? Math.max(0.16, scar.depth * 2.4 + 0.12)
    const cx = Math.cos(scar.angle) * (r - reach * 0.42)
    const cy = Math.sin(scar.angle) * (r - reach * 0.42)
    const wide = scar.width * 0.72
    const long = reach

    c.save()
    c.translate(cx, cy)
    c.rotate(scar.angle)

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
    c.restore()
  }
  c.globalAlpha = 1
}

function drawSheen(c: CanvasRenderingContext2D, def: StoneDef): void {
  const sheen = c.createRadialGradient(-0.28, -0.34, 0.05, -0.1, -0.1, 0.9)
  sheen.addColorStop(0, def.sheen)
  sheen.addColorStop(1, 'rgba(255,255,255,0)')
  c.fillStyle = sheen
  c.fillRect(-1.4, -1.4, 2.8, 2.8)
}

function drawGrain(c: CanvasRenderingContext2D): void {
  c.fillStyle = 'rgba(255,255,255,0.08)'
  for (let i = 0; i < 40; i += 1) {
    const x = Math.sin(i * 12.2) * 0.7
    const y = Math.cos(i * 7.7) * 0.8
    c.fillRect(x, y, 0.02, 0.015)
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

  c.fillStyle = '#f4e8d2'
  c.beginPath()
  c.arc(x, y, motion.targetR, 0, Math.PI * 2)
  c.fill()
  c.strokeStyle = '#2a2118'
  c.lineWidth = 1.5
  c.stroke()

  if (state.phase === 'accuracy') {
    const overlapping = Math.hypot(motion.dotX, motion.dotY) <= motion.dotR + motion.targetR
    c.fillStyle = overlapping ? '#ffd0c8' : '#e23b32'
    c.beginPath()
    c.arc(x + motion.dotX, y + motion.dotY, motion.dotR, 0, Math.PI * 2)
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
  const zone = document.querySelector<HTMLElement>('#power-zone')
  const slider = document.querySelector<HTMLElement>('#power-slider')
  if (!zone || !slider) return
  const lengthPhase = state.phase === 'length'
  const width = state.toolId ? (lengthPhase ? lengthWindow() : powerWindow()) : 0.2
  const target = lengthPhase ? state.idealLength : state.ideal
  const left = clamp(target - width / 2, 0, 1 - width)
  zone.style.left = `${left * 100}%`
  zone.style.width = `${width * 100}%`
  slider.style.left = `${motion.slider * 100}%`
}

function updatePlayChrome(): void {
  if (state.screen !== 'play') return
  const heading = app.querySelector('h1')
  const hint = document.querySelector('#hint')
  const strike = app.querySelector<HTMLButtonElement>('[data-action="strike"]')
  const panel = document.querySelector('#power-panel')
  const help = document.querySelector('.power-help')
  if (heading) {
    heading.textContent =
      state.phase === 'place'
        ? 'Place the strike'
        : state.phase === 'accuracy'
          ? 'Tap when the red dot covers the center'
        : state.phase === 'power'
          ? 'Tap when the square is on the color'
          : state.phase === 'length'
            ? 'Tap when the square is on the length'
            : (state.result?.title ?? 'Reading the flake')
  }
  if (hint) hint.textContent = hintText()
  if (strike) strike.disabled = !(state.phase === 'place' && Boolean(state.spot))
  panel?.classList.toggle('live', state.phase === 'power' || state.phase === 'length')
  const labels = document.querySelector('#bar-labels')
  if (labels) {
    labels.innerHTML =
      state.phase === 'length'
        ? '<span>Short</span><span>Length</span><span>Long</span>'
        : '<span>Light</span><span>Power</span><span>Hard</span>'
  }
  if (help) help.textContent = barHelp()
  const hud = app.querySelector('.hud p')
  if (hud && state.piece) {
    const pct = Math.round(progress() * 100)
    hud.textContent = `${pct}% · ${state.piece.cleanFlakes} clean flakes · ${state.piece.flaws.length} ${state.piece.flaws.length === 1 ? 'flaw' : 'flaws'}`
    const meter = app.querySelector<HTMLElement>('.meter i')
    if (meter) meter.style.width = `${pct}%`
  }
  const finish = app.querySelector<HTMLButtonElement>('[data-action="finish"]')
  if (finish) finish.disabled = !finishReady()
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
  if (state.phase === 'place' && state.spot) startAccuracy()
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

render()
