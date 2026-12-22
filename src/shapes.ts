export type FreestyleStyleId = 'teardrop' | 'leaf' | 'crescent' | 'fish' | 'bird' | 'turtle' | 'bear'

export type FreestyleStyle = {
  id: FreestyleStyleId
  name: string
  symmetric: boolean
  pay: number
  bonus: number
}

export type OutlineMatch = {
  style: FreestyleStyle | null
  match: number
  error: number
}

const STYLES: FreestyleStyle[] = [
  { id: 'teardrop', name: 'teardrop', symmetric: true, pay: 40, bonus: 8 },
  { id: 'leaf', name: 'leaf', symmetric: true, pay: 52, bonus: 8 },
  { id: 'crescent', name: 'crescent', symmetric: true, pay: 68, bonus: 12 },
  { id: 'fish', name: 'fish', symmetric: false, pay: 88, bonus: 15 },
  { id: 'bird', name: 'bird', symmetric: false, pay: 100, bonus: 15 },
  { id: 'turtle', name: 'turtle', symmetric: false, pay: 116, bonus: 18 },
  { id: 'bear', name: 'bear', symmetric: false, pay: 132, bonus: 18 },
]

const SAMPLE_COUNT = 128
const MATCH_ERROR = 0.1

function angleAt(index: number): number {
  return (index / SAMPLE_COUNT) * Math.PI * 2 - Math.PI
}

function sample(radiusAt: (angle: number) => number): number[] {
  const radii: number[] = []
  for (let i = 0; i < SAMPLE_COUNT; i += 1) radii.push(Math.max(0.18, radiusAt(angleAt(i))))
  return radii
}

function teardrop(angle: number): number {
  const along = (Math.sin(angle) + 1) / 2
  const tip = Math.max(0, -Math.sin(angle))
  return 0.34 + along * 0.34 - tip * 0.04
}

function leaf(angle: number): number {
  const length = Math.abs(Math.sin(angle))
  const width = Math.abs(Math.cos(angle))
  return 0.28 + length * 0.46 + width * 0.04
}

function crescent(angle: number): number {
  const back = Math.max(0, Math.cos(angle))
  const horn = Math.abs(Math.sin(angle))
  const bite = Math.max(0, -Math.cos(angle))
  return 0.30 + back * 0.34 + horn * 0.16 - bite * 0.08
}

function fish(angle: number): number {
  const x = Math.cos(angle)
  const y = Math.sin(angle)
  let radius = 0.34 + Math.max(0, x) * 0.10
  if (x < -0.15) radius = 0.30 + Math.abs(y) * 0.28
  if (x < -0.55) radius = 0.22 + Math.abs(y) * 0.42
  if (x > 0.55) radius = 0.40 - Math.abs(y) * 0.08
  radius += Math.max(0, y) * 0.04
  return radius
}

function bird(angle: number): number {
  const x = Math.cos(angle)
  const y = Math.sin(angle)
  let radius = 0.40
  if (x < -0.25 && y > -0.05) radius = 0.58
  if (x < -0.62) radius = 0.70
  if (x > 0.35) radius = 0.52 + Math.max(0, -y) * 0.08
  if (y > 0.45) radius = 0.50
  if (y < -0.35 && x > -0.1) radius = 0.46
  return radius
}

function turtle(angle: number): number {
  const x = Math.cos(angle)
  const y = Math.sin(angle)
  let radius = 0.40 + Math.abs(x) * 0.06
  if (x > 0.48 && Math.abs(y) < 0.34) radius = 0.68
  const legs = [0.85, 2.25, -0.85, -2.25]
  for (const leg of legs) {
    const delta = Math.abs(Math.atan2(Math.sin(angle - leg), Math.cos(angle - leg)))
    if (delta < 0.32) radius += (1 - delta / 0.32) * 0.18
  }
  if (y > 0.15) radius += 0.02
  return radius
}

function bear(angle: number): number {
  const x = Math.cos(angle)
  const y = Math.sin(angle)
  let radius = 0.44
  if (y > 0.25) radius = 0.50
  if (x < -0.15 && y > -0.05 && y < 0.42) radius = 0.58
  if (x < -0.45 && y > -0.02 && y < 0.28) radius = 0.74
  if (x < -0.2 && y > 0.38) radius = 0.60
  if (y < -0.28 && x > -0.35 && x < 0.05) radius = 0.66
  if (y < -0.28 && x > 0.18 && x < 0.55) radius = 0.64
  if (y < -0.05 && x > -0.12 && x < 0.16) radius = 0.40
  if (x > 0.48) radius = 0.50
  return radius
}

const TEMPLATES: Record<FreestyleStyleId, number[]> = {
  teardrop: sample(teardrop),
  leaf: sample(leaf),
  crescent: sample(crescent),
  fish: sample(fish),
  bird: sample(bird),
  turtle: sample(turtle),
  bear: sample(bear),
}

function normalized(radii: number[]): number[] {
  const mean = radii.reduce((sum, radius) => sum + radius, 0) / Math.max(radii.length, 1)
  const scale = Math.max(mean, 0.001)
  return radii.map((radius) => radius / scale)
}

function turned(radii: number[], shift: number, mirror: boolean): number[] {
  const out: number[] = []
  for (let i = 0; i < SAMPLE_COUNT; i += 1) {
    const source = mirror ? (shift - i + SAMPLE_COUNT * 2) % SAMPLE_COUNT : (i + shift) % SAMPLE_COUNT
    out.push(radii[source] ?? 0)
  }
  return out
}

function outlineError(piece: number[], template: number[]): number {
  let best = Number.POSITIVE_INFINITY
  for (const mirror of [false, true]) {
    for (let shift = 0; shift < SAMPLE_COUNT; shift += 2) {
      const aligned = turned(template, shift, mirror)
      let error = 0
      for (let i = 0; i < SAMPLE_COUNT; i += 1) error += Math.abs((piece[i] ?? 0) - (aligned[i] ?? 0))
      best = Math.min(best, error / SAMPLE_COUNT)
    }
  }
  return best
}

function circleError(radii: number[]): number {
  return radii.reduce((sum, radius) => sum + Math.abs(radius - 1), 0) / Math.max(radii.length, 1)
}

export function matchOutline(radii: number[]): OutlineMatch {
  const piece = normalized(radii)
  const roundness = circleError(piece)
  let bestError = Number.POSITIVE_INFINITY
  let bestStyle: FreestyleStyle | null = null
  for (const style of STYLES) {
    const error = outlineError(piece, normalized(TEMPLATES[style.id]))
    if (error < bestError) {
      bestError = error
      bestStyle = style
    }
  }
  const distinct = bestError <= MATCH_ERROR && bestError + 0.025 < roundness && bestError < roundness * 0.82
  const match = distinct ? Math.max(0, Math.min(1, 1 - bestError / MATCH_ERROR)) : 0
  return { style: distinct ? bestStyle : null, match, error: bestError }
}

export function styleById(id: FreestyleStyleId): FreestyleStyle {
  const style = STYLES.find((item) => item.id === id)
  if (!style) throw new Error(`Unknown freestyle outline ${id}`)
  return style
}
