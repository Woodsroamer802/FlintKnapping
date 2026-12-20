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
import {
  STONE_PRICES,
  heatTreat,
  loadShells,
  priceLabel,
  saleValue,
  saveShells,
} from './market.ts'
import { POINTS, pointPreviewPath, type PointId } from './points.ts'
import {
  angleAt,
  angleDelta,
  applyStrike,
  barBands,
  clamp,
  createPiece,
  createSpall,
  gradePiece,
  massOutside,
  nearestEdge,
  progressOf,
  stepNear,
  setActivePoint,
  setFreestyle,
  isFreestyle,
  targetRadius,
  type Scar,
  type StonePiece,
  type StrikeResult,
  type StrikeSpot,
} from './stone.ts'

type Screen = 'stone' | 'point' | 'blank' | 'tool' | 'play' | 'result'
type BlankId = 'cobble' | 'spall'

const TUTORIAL_KEY = 'flintknapping-tutorial-seen'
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
  return `<p class="purse">${state.shells} ${state.shells === 1 ? 'shell' : 'shells'}</p>`
}

function priceStone(): number {
  if (!state.stoneId) return 0
  return STONE_PRICES[state.stoneId].stone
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

function dotSpeed(): number {
  const speed = (150 + progress() * 340) * 0.8
  return state.toolId === 'flaker' ? speed * 0.7 : speed
}

function finishReady(): boolean {
  return progress() >= (state.pointId === 'freestyle' ? 0.4 : 0.62)
}

function arrowSpeed(): number {
  const speed = (1.15 + progress() * 1.7) * 0.8
  return state.toolId === 'flaker' ? speed * 0.7 : speed
}

function pressureFlaking(): boolean {
  return state.toolId === 'flaker'
}

function render(): void {
  stopLoop()
  canvas = null
  ctx = null

  if (state.screen === 'stone') app.innerHTML = stoneView()
  else if (state.screen === 'point') app.innerHTML = pointView()
  else if (state.screen === 'blank') app.innerHTML = blankView()
  else if (state.screen === 'tool') app.innerHTML = toolView()
  else if (state.screen === 'result') app.innerHTML = resultView()
  else app.innerHTML = playView()

  bind()
  if (state.screen === 'play' || state.screen === 'result') mountCanvas()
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

function stoneView(): string {
  const cards = STONES.map((item) => {
    const price = STONE_PRICES[item.id]
    const affordable = state.shells >= price.stone
    return `
        <button class="choice stone-choice ${state.stoneId === item.id ? 'selected' : ''}" data-stone="${item.id}" type="button" ${affordable ? '' : 'disabled'}>
        <span class="swatch" style="--stone:${item.body}; --stone-dark:${item.bodyDark}; --cortex:${item.cortex}"></span>
        <span class="choice-copy">
          <span class="choice-kicker">${item.origin} · ${priceLabel(price.stone)}</span>
          <strong>${item.name}</strong>
          <span>${item.blurb}</span>
        </span>
      </button>
    `
  }).join('')

  return `
    <main class="shell">
      <header class="topbar">
        <p class="eyebrow">Stone</p>
        ${purse()}
      </header>
      <h1>Choose the stone</h1>
      <p class="lede">Quartzite is free. Better stone costs shells. Sell a finished point to buy the next piece.</p>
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
        ${purse()}
      </header>
      <h1>Choose the point</h1>
      <p class="lede">Pick a named point, or freestyle and shape the stone without a pattern.</p>
      <div class="choice-grid">${freestyleCard}${cards}</div>
      <div class="footer-actions">
        <button class="primary" data-action="to-blank" type="button" ${state.pointId ? '' : 'disabled'}>${state.pointId === 'freestyle' ? 'Choose a tool' : 'Choose a blank'}</button>
      </div>
    </main>
  `
}

function blankView(): string {
  const price = state.stoneId ? STONE_PRICES[state.stoneId] : null
  const spallCost = price?.spall ?? 0
  const stoneCost = price?.stone ?? 0
  const canSpall = state.shells >= stoneCost + spallCost
  return `
    <main class="shell">
      <header class="topbar">
        <button class="ghost" data-action="point" type="button">Back</button>
        ${purse()}
      </header>
      <h1>Choose the blank</h1>
      <p class="lede">A cobble comes with the stone. A spall is already closer to the point, and it costs shells.</p>
      <div class="choice-grid">
        <button class="choice blank-choice ${state.blank === 'cobble' ? 'selected' : ''}" data-blank="cobble" type="button">
          <span class="choice-copy">
            <span class="choice-kicker">Included</span>
            <strong>Cobble</strong>
            <span>A round piece. You take off all of the extra stone yourself.</span>
          </span>
        </button>
        <button class="choice blank-choice ${state.blank === 'spall' ? 'selected' : ''}" data-blank="spall" type="button" ${canSpall ? '' : 'disabled'}>
          <span class="choice-copy">
            <span class="choice-kicker">${priceLabel(spallCost)}</span>
            <strong>Spall</strong>
            <span>Struck closer to the outline, and already thinner than a cobble.</span>
          </span>
        </button>
      </div>
      <div class="footer-actions">
        <button class="primary" data-action="to-tool" type="button">Choose a tool</button>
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

  const backAction = state.resumePlay ? 'resume' : state.pointId === 'freestyle' ? 'point' : 'blank'
  const beginLabel = state.resumePlay ? 'Back to the bench' : 'Sit down to knap'
  const heat = state.stoneId ? STONE_PRICES[state.stoneId].heat : null
  const heatCost = heat ?? 0
  const reserved = (priceStone()) + (state.blank === 'spall' && state.stoneId ? STONE_PRICES[state.stoneId].spall : 0)
  const canHeat = heat !== null && (state.heated || state.shells >= reserved + heatCost)
  const heatNote =
    heat === null
      ? 'Obsidian is not heat treated.'
      : `Heat treating costs ${priceLabel(heatCost)}. The stone works 30% more easily and takes a brighter shine.`
  const ready = Boolean(state.toolId) && (state.resumePlay || state.shells >= tripCost())

  return `
    <main class="shell">
      <header class="topbar">
        <button class="ghost" data-action="${backAction}" type="button">Back</button>
        ${purse()}
      </header>
      <h1>Choose the tool</h1>
      <p class="lede">You can change tools at the bench. A hammerstone opens the cobble. A flaker finishes the edge.</p>
      ${
        state.resumePlay
          ? ''
          : `<button class="choice heat-choice ${state.heated ? 'selected' : ''}" data-heat="toggle" type="button" ${heat === null || (!state.heated && !canHeat) ? 'disabled' : ''}>
              <span class="choice-copy">
                <span class="choice-kicker">${heat === null ? 'Not for this stone' : priceLabel(heatCost)}</span>
                <strong>${state.heated ? 'Heat treated' : 'Heat treat this stone'}</strong>
                <span>${heatNote}</span>
              </span>
            </button>`
      }
      <div class="choice-grid">${cards}</div>
      <div class="footer-actions">
        <button class="primary" data-action="begin" type="button" ${ready ? '' : 'disabled'}>${beginLabel}</button>
      </div>
    </main>
  `
}

function playView(): string {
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
        <button class="icon-btn" data-action="leave" type="button" aria-label="Leave">↩</button>
        <button class="icon-btn" data-action="change-tool" type="button" aria-label="Change tool">⚒</button>
        <button class="icon-btn" data-action="finish" type="button" aria-label="Set the point down" ${finishReady() ? '' : 'disabled'}>✓</button>
      </div>
      ${state.tutorial ? tutorialView() : ''}
    </main>
  `
}

function tutorialView(): string {
  return `
    <div class="coach tutorial">
      <p>Tap the edge to set the circle. The arrow swings in from outside the stone and sets the flake direction. Tap the circle again to start. Tap when the ball covers the center. Then tap the bar: green is clean, yellow leaves a step, and red can break the point. The pressure flaker adds a second bar for flake length.</p>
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
      ${purse()}
      <div class="footer-actions">
        ${
          broken || !grade
            ? ''
            : state.sold
              ? `<button class="secondary" type="button" disabled>Sold</button>`
              : `<button class="primary" data-action="sell" type="button">Sell for ${priceLabel(saleValue(state.pointId ?? 'freestyle', grade.score))}</button>`
        }
        <button class="${broken || state.sold || !grade ? 'primary' : 'secondary'}" data-action="again" type="button">Knap another stone</button>
        <button class="secondary" data-action="stone" type="button">Choose another stone</button>
      </div>
    </main>
  `
}

function bind(): void {
  app.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((button) => {
    button.addEventListener('click', () => onAction(button.dataset.action ?? ''))
  })
  app.querySelectorAll<HTMLButtonElement>('[data-stone]').forEach((button) => {
    button.addEventListener('click', () => {
      state.stoneId = button.dataset.stone as StoneId
      state.blank = 'cobble'
      state.heated = false
      render()
    })
  })
  app.querySelectorAll<HTMLButtonElement>('[data-blank]').forEach((button) => {
    button.addEventListener('click', () => {
      state.blank = button.dataset.blank as BlankId
      render()
    })
  })
  app.querySelectorAll<HTMLButtonElement>('[data-heat]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!state.stoneId || STONE_PRICES[state.stoneId].heat === null) return
      state.heated = !state.heated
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
    state.piece = null
    render()
    return
  }
  if (action === 'to-point' && state.stoneId) {
    state.screen = 'point'
    render()
    return
  }
  if (action === 'point' && state.stoneId) {
    state.screen = 'point'
    render()
    return
  }
  if (action === 'to-blank' && state.stoneId && state.pointId) {
    if (state.pointId === 'freestyle') {
      state.blank = 'cobble'
      state.screen = 'tool'
    } else {
      state.screen = 'blank'
    }
    render()
    return
  }
  if (action === 'blank' && state.pointId && state.pointId !== 'freestyle') {
    state.screen = 'blank'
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
  if (action === 'sell' && state.piece && state.grade && !state.piece.broken && !state.sold && state.pointId) {
    state.shells += saleValue(state.pointId, state.grade.score)
    state.sold = true
    saveShells(state.shells)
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
    state.tutorial = false
    markTutorialSeen()
    render()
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
    state.screen = 'stone'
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
  const cost = tripCost()
  if (state.shells < cost) return
  state.shells -= cost
  state.paid = cost
  state.sold = false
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

  state.spot = { index: edge.index, angle: angleAt(edge.index) }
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
    const cover = motion.dotR + motion.targetR + 4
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
  const result = applyStrike(
    piece(),
    stone(),
    tool(),
    state.spot,
    state.accuracy,
    state.power,
    state.travel,
    pressureFlaking() ? state.length : undefined,
  )
  state.result = result
  state.phase = 'resolve'
  state.lockUntil = performance.now() + 700
  spawnFlake(result)
  if (result.kind === 'shatter') playShatter()
  else playStrike(tool().id, result.kind === 'clean')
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

function scarReach(scar: Scar): number {
  if (scar.length !== undefined) return scar.length
  if (scar.tool === 'hammerstone') return Math.max(0.14, scar.depth * 1.7 + 0.1)
  if (scar.tool === 'billet') return Math.max(0.22, scar.depth * 3.5 + 0.16)
  if (scar.tool === 'bopper') return Math.max(0.18, scar.depth * 2.7 + 0.13)
  return Math.max(0.16, scar.depth * 2.4 + 0.12)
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
    const pressure = scar.tool === 'flaker' || scar.length !== undefined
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

  const aimAngle = state.phase === 'accuracy' ? state.travel - Math.PI : motion.arrow
  const tailX = x + Math.cos(aimAngle) * (motion.aimR + 16)
  const tailY = y + Math.sin(aimAngle) * (motion.aimR + 16)
  const headX = x - Math.cos(aimAngle) * (motion.aimR * 0.72)
  const headY = y - Math.sin(aimAngle) * (motion.aimR * 0.72)
  c.strokeStyle = 'rgba(244, 214, 150, 0.95)'
  c.fillStyle = 'rgba(244, 214, 150, 0.95)'
  c.lineWidth = 3
  c.beginPath()
  c.moveTo(tailX, tailY)
  c.lineTo(headX, headY)
  c.stroke()
  const heading = Math.atan2(headY - tailY, headX - tailX)
  c.beginPath()
  c.moveTo(headX, headY)
  c.lineTo(headX - Math.cos(heading - 0.45) * 12, headY - Math.sin(heading - 0.45) * 12)
  c.lineTo(headX - Math.cos(heading + 0.45) * 12, headY - Math.sin(heading + 0.45) * 12)
  c.closePath()
  c.fill()

  if (state.phase === 'accuracy') {
    const ballX = x + Math.cos(aimAngle) * motion.ball
    const ballY = y + Math.sin(aimAngle) * motion.ball
    const overlapping = Math.abs(motion.ball) <= motion.dotR + motion.targetR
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
  const bands = barBands(stepped)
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

render()
