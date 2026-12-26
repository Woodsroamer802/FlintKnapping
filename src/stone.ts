import type { StoneDef, ToolDef, ToolId } from './data.ts'
import { fluteSpec, pointRadii, type FluteSpec, type PointId } from './points.ts'
import { matchOutline } from './shapes.ts'

export const SAMPLE_COUNT = 128

export type Scar = {
  angle: number
  travel: number
  depth: number
  width: number
  quality: number
  tool: ToolId
  length?: number
  reachScale?: number
}

export type BarZone = 'green' | 'yellow' | 'red'

export type BarBands = {
  green0: number
  green1: number
  yellow0: number
  yellow1: number
}

export type Flaw = {
  angle: number
  kind: 'step' | 'hinge' | 'nick' | 'zone'
}

export type Difficulty = 'easy' | 'moderate' | 'expert'

export type FluteScar = {
  ratio: number
  quality: number
  travel: number
  angle: number
  tool: ToolId
  stepped?: boolean
}

export type StonePiece = {
  radii: number[]
  original: number[]
  thickness: number
  scars: Scar[]
  flaws: Flaw[]
  strikes: number
  cleanFlakes: number
  broken: boolean
  breakAngle: number
  toolsUsed: ToolId[]
  notches?: boolean[]
  flute?: FluteScar
  hintsShown?: string[]
}

export type StrikeSpot = {
  index: number
  angle: number
}

export type StrikeResult = {
  kind: 'clean' | 'short' | 'hinge' | 'overshot' | 'glance' | 'shatter'
  title: string
  detail: string
  quality: number
  fluted?: boolean
}

let activePoint: PointId = 'clovis'
let freestyle = false
const FREESTYLE_FLOOR = 0.24

export function setActivePoint(id: PointId): void {
  activePoint = id
  freestyle = false
}

export function setFreestyle(on: boolean): void {
  freestyle = on
}

export function isFreestyle(): boolean {
  return freestyle
}

export function angleAt(index: number): number {
  return (index / SAMPLE_COUNT) * Math.PI * 2 - Math.PI
}

export function indexAt(angle: number): number {
  const wrapped = wrapAngle(angle)
  const t = (wrapped + Math.PI) / (Math.PI * 2)
  return Math.round(t * SAMPLE_COUNT) % SAMPLE_COUNT
}

export function wrapAngle(angle: number): number {
  let a = angle
  while (a <= -Math.PI) a += Math.PI * 2
  while (a > Math.PI) a -= Math.PI * 2
  return a
}

export function angleDelta(a: number, b: number): number {
  return Math.abs(wrapAngle(a - b))
}

export function targetRadius(angle: number): number {
  const radii = pointRadii(activePoint, SAMPLE_COUNT, angleAt)
  const wrapped = wrapAngle(angle)
  const t = (wrapped + Math.PI) / (Math.PI * 2)
  const scaled = t * SAMPLE_COUNT
  const index = Math.floor(scaled) % SAMPLE_COUNT
  const next = (index + 1) % SAMPLE_COUNT
  const blend = scaled - Math.floor(scaled)
  return radii[index] * (1 - blend) + radii[next] * blend
}

export function createPiece(seed: number): StonePiece {
  const radii: number[] = []
  const original: number[] = []
  for (let i = 0; i < SAMPLE_COUNT; i += 1) {
    const angle = angleAt(i)
    const wobble =
      0.035 * Math.sin(angle * 3 + seed) +
      0.022 * Math.sin(angle * 5 - seed * 1.7) +
      0.012 * Math.cos(angle * 8 + seed * 0.4)
    const radius = 1.2 + wobble
    radii.push(radius)
    original.push(radius)
  }
  return blankPiece(radii, original, 1)
}

export function createSpall(seed: number): StonePiece {
  const shape = Math.abs(Math.floor(seed)) % 5
  const radii: number[] = []
  const original: number[] = []
  for (let i = 0; i < SAMPLE_COUNT; i += 1) {
    const angle = angleAt(i)
    const target = Math.max(0.08, targetRadius(angle))
    const raw = target * spallScale(shape, angle, seed)
    const radius = clamp(raw, target + 0.035, target * 1.5)
    radii.push(radius)
    original.push(radius)
  }
  return blankPiece(radii, original, 0.72)
}

function spallScale(shape: number, angle: number, seed: number): number {
  const wobble = 0.04 * Math.sin(angle * 5 + seed) + 0.025 * Math.cos(angle * 3 - seed * 0.4)
  if (shape === 0) {
    // Broad oval flake with one flattened side.
    const flat = Math.cos(angle - 0.35) > 0.55 ? -0.16 : 0.08
    return 1.28 + 0.16 * Math.cos(angle * 2 + 0.4) + flat + wobble
  }
  if (shape === 1) {
    // Long blade flake, wide at the ends and pinched at the sides.
    return 1.16 + 0.3 * Math.abs(Math.cos(angle)) - 0.04 * Math.abs(Math.sin(angle)) + wobble
  }
  if (shape === 2) {
    // Three-cornered flake with a heavy butt.
    const corner = Math.cos(angle * 3 - 0.5)
    return 1.26 + corner * 0.18 + Math.max(0, Math.sin(angle)) * 0.08 + wobble
  }
  if (shape === 3) {
    // Curved flake, full on one edge and close on the other.
    return 1.28 + 0.2 * Math.sin(angle - 0.8) + 0.08 * Math.cos(angle * 2) + wobble
  }
  // Lumpy flake with uneven shoulders.
  return 1.26 + 0.18 * Math.sin(angle * 2 + 0.6) + 0.1 * Math.cos(angle * 3.2) + wobble
}

function blankPiece(radii: number[], original: number[], thickness: number): StonePiece {
  return {
    radii,
    original,
    thickness,
    scars: [],
    flaws: [],
    strikes: 0,
    cleanFlakes: 0,
    broken: false,
    breakAngle: 0,
    toolsUsed: [],
    notches: Array.from({ length: SAMPLE_COUNT }, () => false),
  }
}

export function massOutside(piece: StonePiece): number {
  let mass = 0
  for (let i = 0; i < SAMPLE_COUNT; i += 1) {
    const limit = freestyle ? FREESTYLE_FLOOR : targetRadius(angleAt(i))
    mass += Math.max(0, piece.radii[i] - limit)
  }
  return mass
}

export function massOvercut(piece: StonePiece): number {
  if (freestyle) return 0
  let mass = 0
  for (let i = 0; i < SAMPLE_COUNT; i += 1) {
    if (piece.notches?.[i]) continue
    mass += Math.max(0, targetRadius(angleAt(i)) - piece.radii[i])
  }
  return mass
}

export function progressOf(piece: StonePiece, startMass: number): number {
  const outline = 1 - massOutside(piece) / Math.max(startMass, 0.001)
  const thin = 1 - piece.thickness
  return clamp(outline * 0.78 + thin * 0.22, 0, 1)
}

export function excessAt(piece: StonePiece, index: number): number {
  let total = 0
  let weight = 0
  for (let offset = -4; offset <= 4; offset += 1) {
    const i = (index + offset + SAMPLE_COUNT) % SAMPLE_COUNT
    const w = 1 - Math.abs(offset) / 5
    const limit = freestyle ? FREESTYLE_FLOOR : targetRadius(angleAt(i))
    total += Math.max(0, piece.radii[i] - limit) * w
    weight += w
  }
  return total / weight
}

export function nearestEdge(
  piece: StonePiece,
  x: number,
  y: number,
): { index: number; distance: number; radius: number } {
  const radius = Math.hypot(x, y)
  const angle = Math.atan2(y, x)
  const index = indexAt(angle)
  return {
    index,
    distance: Math.abs(radius - piece.radii[index]),
    radius,
  }
}

export function stepNear(piece: StonePiece, angle: number): boolean {
  return piece.flaws.some((flaw) => flaw.kind === 'step' && angleDelta(flaw.angle, angle) < 0.38)
}

export function clearSteps(piece: StonePiece, angle: number): void {
  piece.flaws = piece.flaws.filter((flaw) => !(flaw.kind === 'step' && angleDelta(flaw.angle, angle) < 0.38))
}

export function zoneNear(piece: StonePiece, angle: number): number {
  return piece.flaws.filter((flaw) => flaw.kind === 'zone' && angleDelta(flaw.angle, angle) < 0.38).length
}

export function hitZoneScale(piece: StonePiece, angle: number): number {
  return 0.95 ** zoneNear(piece, angle)
}

export function barBands(stepped: boolean, difficulty: Difficulty = 'easy', zoneScale = 1): BarBands {
  let green = stepped ? 0.15 : 0.25
  let red = 0.1
  if (difficulty === 'easy') {
    green *= 0.8
    red *= 2
  }
  if (difficulty === 'moderate') {
    green *= 0.7 * 0.85
    red *= 2
  }
  green *= zoneScale
  const yellow = Math.max(0, 1 - green - red)
  const half = (green + yellow) / 2
  const mid = 0.5
  return {
    green0: mid - green / 2,
    green1: mid + green / 2,
    yellow0: mid - half,
    yellow1: mid + half,
  }
}

export function zoneAt(value: number, stepped: boolean, difficulty: Difficulty = 'easy', zoneScale = 1): BarZone {
  const bands = barBands(stepped, difficulty, zoneScale)
  if (value >= bands.green0 && value <= bands.green1) return 'green'
  if (value >= bands.yellow0 && value <= bands.yellow1) return 'yellow'
  return 'red'
}

export function isFluteTool(toolId: ToolId | null): boolean {
  return toolId === 'hammerstone' || toolId === 'billet' || toolId === 'bopper'
}

export function fluteBarBands(spec: FluteSpec, difficulty: Difficulty = 'easy', zoneScale = 1): BarBands {
  const rawMin = spec.min
  const rawMax = Math.min(0.94, spec.max)
  const center = (rawMin + rawMax) / 2
  let width = (rawMax - rawMin) * zoneScale
  if (difficulty === 'moderate') width *= 0.8
  const green0 = clamp(center - width / 2, 0.08, 0.9)
  const green1 = clamp(center + width / 2, green0 + 0.06, 0.95)
  const leftRed = spec.max >= 0.95 ? (difficulty === 'moderate' ? 0.18 : 0.14) : difficulty === 'moderate' ? 0.12 : 0.1
  const rightRed = spec.max >= 0.95 ? (difficulty === 'moderate' ? 0.06 : 0.04) : difficulty === 'moderate' ? 0.18 : 0.16
  return {
    green0,
    green1,
    yellow0: Math.min(leftRed, green0 - 0.04),
    yellow1: Math.max(1 - rightRed, green1 + 0.01),
  }
}

function fluteRatioForPower(spec: FluteSpec, power: number, bands: BarBands): number {
  if (power >= bands.green0 && power <= bands.green1) {
    const t = (power - bands.green0) / Math.max(0.001, bands.green1 - bands.green0)
    return clamp(spec.min + t * (spec.max - spec.min), 0.06, 1)
  }
  if (power < bands.green0) {
    const t = clamp(power / Math.max(0.001, bands.green0), 0, 1)
    return clamp(0.06 + t * Math.max(0.04, spec.min - 0.07), 0.06, Math.max(0.08, spec.min - 0.01))
  }
  const t = clamp((power - bands.green1) / Math.max(0.001, 1 - bands.green1), 0, 1)
  return clamp(spec.max + 0.01 + t * Math.min(0.35, 1 - spec.max + 0.02), spec.min, 1)
}

export function applyFluteStrike(
  piece: StonePiece,
  stone: StoneDef,
  tool: ToolDef,
  spot: StrikeSpot,
  accuracy: number,
  power: number,
  travel: number,
  spec: FluteSpec,
  difficulty: Difficulty = 'easy',
): StrikeResult {
  piece.strikes += 1
  if (!piece.toolsUsed) piece.toolsUsed = []
  if (!piece.toolsUsed.includes(tool.id)) piece.toolsUsed.push(tool.id)

  const aimOff = angleDelta(travel, -Math.PI / 2)
  if (accuracy < 0.28 || aimOff > 0.48) {
    nick(piece, spot, 0.01)
    piece.flaws.push({ angle: spot.angle, kind: 'nick' })
    return {
      kind: 'glance',
      title: 'Glancing blow',
      detail: 'The flute strike missed the basal platform. Aim toward the tip and strike again.',
      quality: accuracy,
      fluted: false,
    }
  }

  const zoneScale = hitZoneScale(piece, spot.angle)
  const bands = fluteBarBands(spec, difficulty === 'expert' ? 'easy' : difficulty, zoneScale)
  const ratio = fluteRatioForPower(spec, power, bands)
  const pct = Math.round(ratio * 100)
  const aimScore = clamp(1 - aimOff / 0.5, 0.35, 1)

  if (difficulty === 'expert') {
    const powerMiss =
      power >= bands.green0 && power <= bands.green1
        ? 0
        : clamp(Math.abs(power - (power < bands.green0 ? bands.green0 : bands.green1)) / 0.45, 0, 1)
    const miss = Math.max(clamp(1 - accuracy, 0, 1), powerMiss, clamp(aimOff / 0.72, 0, 1))
    if (miss > 0.35 || (spec.max >= 0.95 && power > 0.97)) {
      piece.broken = true
      piece.breakAngle = spot.angle
      return {
        kind: 'shatter',
        title: 'End shock',
        detail: 'The flute strike broke the point right at the finish.',
        quality: 0,
        fluted: true,
      }
    }
    const short = ratio < spec.min
    const long = ratio > spec.max
    const quality = clamp(accuracy * 0.65 + aimScore * 0.35 - (short || long ? 0.2 : 0), 0.25, 1)
    if (miss >= 0.2 || short || long) piece.flaws.push({ angle: spot.angle, kind: 'hinge' })
    piece.flute = { ratio, quality, travel, angle: spot.angle, tool: tool.id, stepped: short }
    piece.thickness = clamp(piece.thickness - 0.14, 0.18, 1)
    if (quality > 0.7 && !short && !long) piece.cleanFlakes += 1
    clearSteps(piece, spot.angle)
    return {
      kind: short ? 'short' : long ? 'overshot' : 'clean',
      title: short ? 'Short flute' : long ? 'Long flute' : 'Clean flute',
      detail: `The channel flake ran ${pct}% toward the tip.`,
      quality,
      fluted: true,
    }
  }

  const zone: BarZone =
    power >= bands.green0 && power <= bands.green1
      ? 'green'
      : power >= bands.yellow0 && power <= bands.yellow1
        ? 'yellow'
        : 'red'

  if (zone === 'red') {
    const chance = clamp(0.36 + stone.brittleness * 0.36 + (1 - piece.thickness) * 0.16, 0.34, 0.84)
    if (Math.random() < chance) {
      piece.broken = true
      piece.breakAngle = spot.angle
      return {
        kind: 'shatter',
        title: 'End shock',
        detail: 'The flute blow landed in the red and snapped the point.',
        quality: 0,
        fluted: true,
      }
    }
    const quality = clamp(accuracy * 0.45 * aimScore, 0.2, 0.6)
    piece.flaws.push({ angle: spot.angle, kind: 'hinge' })
    piece.flute = { ratio, quality, travel, angle: spot.angle, tool: tool.id, stepped: true }
    piece.thickness = clamp(piece.thickness - 0.1, 0.18, 1)
    return {
      kind: 'overshot',
      title: 'Heavy flute',
      detail: `The flute ran ${pct}% up the face, and the point held.`,
      quality,
      fluted: true,
    }
  }

  if (zone === 'yellow') {
    const short = ratio < spec.min
    const quality = clamp(accuracy * 0.55 + aimScore * 0.25, 0.3, 0.78)
    if (short) piece.flaws.push({ angle: spot.angle, kind: 'step' })
    piece.flute = { ratio, quality, travel, angle: spot.angle, tool: tool.id, stepped: short }
    piece.thickness = clamp(piece.thickness - 0.11, 0.18, 1)
    return {
      kind: short ? 'short' : 'overshot',
      title: short ? 'Short flute' : 'Long flute',
      detail: short
        ? `The flute hinged short at ${pct}% up the face.`
        : `The flute ran past the mark to ${pct}% up the face.`,
      quality,
      fluted: true,
    }
  }

  const quality = clamp(accuracy * 0.55 + aimScore * 0.35 + 0.15, 0, 1)
  piece.flute = { ratio, quality, travel, angle: spot.angle, tool: tool.id, stepped: false }
  piece.thickness = clamp(piece.thickness - 0.15, 0.18, 1)
  piece.cleanFlakes += 1
  clearSteps(piece, spot.angle)
  return {
    kind: 'clean',
    title: 'Clean flute',
    detail: `The channel flake ran ${pct}% toward the tip.`,
    quality,
    fluted: true,
  }
}

export function idealPower(tool: ToolDef, stone: StoneDef, excess: number): number {
  const needed = excess * (0.82 + stone.toughness * 0.28)
  const span = tool.maxBite - tool.minBite
  return clamp((needed - tool.minBite) / span, 0.08, 0.94)
}

export function biteFor(tool: ToolDef, power: number): number {
  return tool.minBite + power * (tool.maxBite - tool.minBite)
}

export function idealLength(tool: ToolDef, excess: number): number {
  return clamp(0.3 + (excess / Math.max(tool.maxBite * 2.4, 0.01)) * 0.42, 0.22, 0.88)
}

export function pressureReach(length: number): number {
  return 0.06 + clamp(length, 0, 1) * 0.34
}

export function notchDepth(tool: ToolDef, length: number): number {
  return tool.scarWidth * 3 * clamp(length, 0, 1)
}

function pressureTool(tool: ToolDef): boolean {
  return tool.id === 'flaker' || tool.id === 'notcher'
}

export function applyStrike(
  piece: StonePiece,
  stone: StoneDef,
  tool: ToolDef,
  spot: StrikeSpot,
  accuracy: number,
  power: number,
  travel: number,
  length?: number,
  difficulty: Difficulty = 'easy',
  progress = 0,
): StrikeResult {
  piece.strikes += 1
  if (!piece.toolsUsed) piece.toolsUsed = []
  if (!piece.toolsUsed.includes(tool.id)) piece.toolsUsed.push(tool.id)
  const excess = excessAt(piece, spot.index)
  const pressure = pressureTool(tool) && length !== undefined
  const flakeLength = pressure ? clamp(length ?? 0.5, 0, 1) : undefined
  const lengthScale = pressure ? 0.42 + flakeLength! * 0.7 : 1
  const stepped = stepNear(piece, spot.angle)
  const zoneScale = hitZoneScale(piece, spot.angle)
  if (difficulty === 'expert') {
    return expertStrike(piece, stone, tool, spot, accuracy, power, travel, flakeLength, lengthScale, excess, progress, zoneScale)
  }
  const powerZone = zoneAt(power, stepped, difficulty, zoneScale)
  const lengthZone = pressure ? zoneAt(flakeLength!, stepped, difficulty, zoneScale) : 'green'

  if (accuracy < 0.28) {
    nick(piece, spot, 0.012)
    piece.flaws.push({ angle: spot.angle, kind: 'nick' })
    return {
      kind: 'glance',
      title: 'Glancing blow',
      detail: 'The strike landed off the platform. Only a chip came away.',
      quality: accuracy,
    }
  }

  if (powerZone === 'red' || lengthZone === 'red') {
    const chance = clamp(0.32 + stone.brittleness * 0.4 + (1 - piece.thickness) * 0.2, 0.28, 0.82)
    if (Math.random() < chance) {
      piece.broken = true
      piece.breakAngle = spot.angle
      return {
        kind: 'shatter',
        title: 'The stone broke',
        detail: 'The blow landed in the red and the point split.',
        quality: 0,
      }
    }
    const depth = biteFor(tool, power) * (0.7 + stone.flakeEase * 0.2) * lengthScale
    const over = cutStone(piece, spot, tool, depth, accuracy * 0.55, true, travel, flakeLength, stone.flakeReach)
    piece.flaws.push({ angle: spot.angle, kind: 'hinge' })
    if (over && isSnapped(piece)) {
      piece.broken = true
      piece.breakAngle = spot.angle
      return {
        kind: 'shatter',
        title: 'The edge gave way',
        detail: 'The flake drove past the line and the point snapped.',
        quality: 0,
      }
    }
    return {
      kind: 'overshot',
      title: 'Heavy blow',
      detail: 'The strike landed in the red. The flake ran hard, and the point held.',
      quality: accuracy * 0.45,
    }
  }

  if (powerZone === 'yellow' || lengthZone === 'yellow') {
    const depth = biteFor(tool, power) * 0.34 * accuracy * lengthScale * (0.82 + stone.flakeEase * 0.18)
    cutStone(piece, spot, tool, depth, accuracy * 0.45, false, travel, flakeLength, stone.flakeReach)
    if ((stone.hingeProne ?? 0) > 0 && Math.random() < (stone.hingeProne ?? 0)) {
      piece.flaws.push({ angle: spot.angle, kind: 'hinge' })
      return {
        kind: 'hinge',
        title: 'Hinge fracture',
        detail: 'The stone hinged and left a blunt step in the face.',
        quality: accuracy * 0.35,
      }
    }
    if (!stepNear(piece, spot.angle)) piece.flaws.push({ angle: spot.angle, kind: 'step' })
    return {
      kind: 'short',
      title: 'Step fracture',
      detail: 'The blow landed in the yellow and left a step. The green band stays narrow here until that step is struck off.',
      quality: accuracy * 0.4,
    }
  }

  const quality = clamp(accuracy * 0.62 + 0.3, 0, 1)
  const wanted = Math.min(excess * (0.55 + quality * 0.4), biteFor(tool, power))
  const depth = Math.max(0.008, wanted * (0.75 + stone.flakeEase * 0.25) * lengthScale)
  cutStone(piece, spot, tool, depth, quality, false, travel, flakeLength, stone.flakeReach)
  piece.thickness = clamp(piece.thickness - tool.thinning * (0.35 + quality * 0.65) * 0.28, 0.18, 1)
  if (quality > 0.72) piece.cleanFlakes += 1
  clearSteps(piece, spot.angle)

  if (isSnapped(piece)) {
    piece.broken = true
    piece.breakAngle = spot.angle
    return {
      kind: 'shatter',
      title: 'The point snapped',
      detail: 'Too much stone came off a narrow section.',
      quality: 0,
    }
  }

  return {
    kind: 'clean',
    title: tool.id === 'notcher' ? 'Clean notch' : quality > 0.86 ? 'Clean flake' : 'Flake ran',
    detail:
      tool.id === 'notcher'
        ? 'The nail pressed a clean notch into the edge.'
        : quality > 0.86
          ? 'The flake followed the face and left a smooth scar.'
          : 'Stone came away, with a slightly uneven scar.',
    quality,
  }
}

function barMiss(value: number, stepped: boolean, zoneScale: number): number {
  const bands = barBands(stepped, 'easy', zoneScale)
  if (value >= bands.green0 && value <= bands.green1) return 0
  const edge = value < bands.green0 ? bands.green0 : bands.green1
  return clamp(Math.abs(value - edge) / 0.5, 0, 1)
}

function expertStrike(
  piece: StonePiece,
  stone: StoneDef,
  tool: ToolDef,
  spot: StrikeSpot,
  accuracy: number,
  power: number,
  travel: number,
  flakeLength: number | undefined,
  lengthScale: number,
  excess: number,
  progress: number,
  zoneScale: number,
): StrikeResult {
  const stepped = stepNear(piece, spot.angle)
  const accuracyMiss = clamp(1 - accuracy, 0, 1)
  const powerMiss = barMiss(power, stepped, zoneScale)
  const lengthMiss = flakeLength === undefined ? 0 : barMiss(flakeLength, stepped, zoneScale)
  const miss = Math.max(accuracyMiss, powerMiss, lengthMiss)
  const pressure = flakeLength !== undefined

  if (miss > 0.35 && progress >= 0.85) {
    piece.broken = true
    piece.breakAngle = spot.angle
    return {
      kind: 'shatter',
      title: 'The stone broke',
      detail: 'The strike missed by more than a third, and the nearly finished point split.',
      quality: 0,
    }
  }

  if (miss >= 0.2) {
    const depth = biteFor(tool, power) * 0.4 * Math.max(0.25, accuracy) * lengthScale
    cutStone(piece, spot, tool, depth, accuracy * 0.4, powerMiss >= accuracyMiss && power > 0.5, travel, flakeLength, stone.flakeReach)
    if (pressure && lengthMiss >= powerMiss && lengthMiss >= accuracyMiss) {
      piece.flaws.push({ angle: spot.angle, kind: 'hinge' })
      return {
        kind: 'short',
        title: tool.id === 'notcher' ? 'Bad notch' : 'Bad flake length',
        detail:
          tool.id === 'notcher'
            ? 'The notch was pressed the wrong amount and left a flawed cut.'
            : 'The pressure flake ran the wrong length and left a flawed scar.',
        quality: accuracy * 0.35,
      }
    }
    if (power > 0.5 && powerMiss >= accuracyMiss) {
      piece.flaws.push({ angle: spot.angle, kind: 'hinge' })
      return {
        kind: 'overshot',
        title: 'Overshot',
        detail: 'The blow was too strong. The flake ran past the place it should have stopped.',
        quality: accuracy * 0.35,
      }
    }
    piece.flaws.push({ angle: spot.angle, kind: 'hinge' })
    return {
      kind: 'hinge',
      title: 'Hinge fracture',
      detail: 'The flake hinged and left a blunt step in the face.',
      quality: accuracy * 0.35,
    }
  }

  if (miss >= 0.08) {
    const depth = Math.max(0.008, Math.min(excess * 0.35, biteFor(tool, power) * 0.7) * lengthScale)
    cutStone(piece, spot, tool, depth, accuracy * 0.5, false, travel, flakeLength, stone.flakeReach)
    piece.flaws.push({ angle: spot.angle, kind: 'zone' })
    return {
      kind: 'hinge',
      title: 'Major flaw',
      detail: 'The strike was off. That section of the point now has a smaller hit zone.',
      quality: accuracy * 0.45,
    }
  }

  const quality = clamp(accuracy * 0.62 + 0.3, 0, 1)
  const wanted = Math.min(excess * (0.55 + quality * 0.4), biteFor(tool, power))
  const depth = Math.max(0.008, wanted * (0.75 + stone.flakeEase * 0.25) * lengthScale)
  cutStone(piece, spot, tool, depth, quality, false, travel, flakeLength, stone.flakeReach)
  piece.thickness = clamp(piece.thickness - tool.thinning * (0.35 + quality * 0.65) * 0.28, 0.18, 1)
  if (quality > 0.72) piece.cleanFlakes += 1
  clearSteps(piece, spot.angle)
  if (isSnapped(piece)) {
    piece.broken = true
    piece.breakAngle = spot.angle
    return {
      kind: 'shatter',
      title: 'The point snapped',
      detail: 'Too much stone came off a narrow section.',
      quality: 0,
    }
  }
  return {
    kind: 'clean',
    title: tool.id === 'notcher' ? 'Clean notch' : 'Clean flake',
    detail: tool.id === 'notcher' ? 'The nail pressed a clean notch into the edge.' : 'The flake followed the face and left a smooth scar.',
    quality,
  }
}

export function gradePiece(
  piece: StonePiece,
  startMass: number,
  difficulty: Difficulty = 'easy',
  requireHammer = true,
): {
  score: number
  title: string
  detail: string
  payBase: number
  styleName: string | null
} {
  const scale = difficulty === 'expert' ? 0.75 : difficulty === 'moderate' ? 0.88 : 1
  const leftover = (massOutside(piece) / Math.max(startMass, 0.001)) * scale
  const overcut = massOvercut(piece) * scale
  const symmetry = symmetryError(piece) * scale
  const flawPenalty = piece.flaws.length * 5.2 * scale
  const thinMiss = Math.max(0, piece.thickness - 0.24) * 46 * scale
  const missingTools = missingRequiredTools(piece, requireHammer)

  if (freestyle) {
    const outline = matchOutline(piece.radii)
    const worked = clamp(1 - leftover, 0, 1)
    const keepSymmetry = !outline.style || outline.style.symmetric
    let raw =
      100 -
      (1 - worked) * 48 -
      thinMiss -
      (keepSymmetry ? symmetry * 52 : 0) -
      flawPenalty
    if (outline.style) raw += outline.style.bonus * (0.55 + outline.match * 0.45)
    if (missingTools > 0) raw = Math.min(raw, 96 - missingTools)
    const score = Math.round(clamp(raw, 0, 100))
    const payBase = outline.style
      ? Math.round(outline.style.pay * (0.78 + outline.match * 0.22))
      : Math.max(1, Math.round((score / 100) * 18))
    const styleName = outline.style?.name ?? null
    const title = styleName
      ? score >= 70
        ? `A freestyle ${styleName}`
        : `A rough freestyle ${styleName}`
      : score >= 80
        ? 'A freestyle piece'
        : score >= 60
          ? 'A freestyle biface'
          : 'A freestyle blank'
    const ready = styleName
      ? `The outline reads as a ${styleName}. The grade follows that shape, the thickness, and how clean the scars ran.`
      : 'No set outline matched. The grade follows the thickness, the balance of the edge, and how clean the scars ran.'
    return {
      score,
      title,
      detail: gradeDetail(missingTools, requireHammer, ready),
      payBase,
      styleName,
    }
  }

  const spec = freestyle ? null : fluteSpec(activePoint)
  let flutePenalty = 0
  let fluteNote = ''
  if (spec) {
    if (!piece.flute) {
      flutePenalty = 16 * scale
      fluteNote = ' The base was never fluted.'
    } else {
      const pct = Math.round(piece.flute.ratio * 100)
      const rangeMiss =
        piece.flute.ratio < spec.min
          ? spec.min - piece.flute.ratio
          : piece.flute.ratio > spec.max
            ? piece.flute.ratio - spec.max
            : 0
      const angleMiss = angleDelta(piece.flute.travel, -Math.PI / 2)
      flutePenalty = (rangeMiss * 42 + Math.max(0, angleMiss - 0.14) * 14) * scale
      fluteNote =
        rangeMiss === 0
          ? ` The flute ran ${pct}% up the face.`
          : piece.flute.ratio < spec.min
            ? ` The flute stopped short at ${pct}%.`
            : ` The flute ran long at ${pct}%.`
    }
  }

  let raw =
    100 -
    leftover * 118 -
    overcut * 64 -
    symmetry * 46 -
    flawPenalty -
    thinMiss -
    flutePenalty
  if (missingTools > 0) raw = Math.min(raw, 96 - missingTools)
  const score = Math.round(clamp(raw, 0, 100))

  if (score >= 88) {
    return {
      score,
      title: 'A finished point',
      detail: gradeDetail(missingTools, requireHammer, `The edges meet, the faces are thin, and the scars run clean.${fluteNote}`),
      payBase: 0,
      styleName: null,
    }
  }
  if (score >= 74) {
    return {
      score,
      title: 'A serviceable point',
      detail: `It would hunt. A few scars still stand proud of the face.${fluteNote}`,
      payBase: 0,
      styleName: null,
    }
  }
  if (score >= 56) {
    return {
      score,
      title: 'A rough biface',
      detail: `The shape is there. The edges and the thickness still need work.${fluteNote}`,
      payBase: 0,
      styleName: null,
    }
  }
  return {
    score,
    title: 'A worked blank',
    detail: `Stone came off, but the piece never settled into a point.${fluteNote}`,
    payBase: 0,
    styleName: null,
  }
}

function usedTools(piece: StonePiece): Set<ToolId> {
  const used = new Set(piece.toolsUsed ?? [])
  for (const scar of piece.scars) used.add(scar.tool)
  return used
}

function missingRequiredTools(piece: StonePiece, requireHammer: boolean): number {
  const used = usedTools(piece)
  let missing = 0
  if (requireHammer && !used.has('hammerstone')) missing += 1
  if (!used.has('billet') && !used.has('bopper')) missing += 1
  if (!used.has('flaker')) missing += 1
  return missing
}

function gradeDetail(missingTools: number, requireHammer: boolean, ready: string): string {
  if (missingTools <= 0) return ready
  if (!requireHammer) return `${ready} A perfect score needs one bopper and the antler tine.`
  return `${ready} A perfect score needs the hammerstone, one bopper, and the antler tine.`
}

export function symmetryError(piece: StonePiece): number {
  let error = 0
  for (let i = 0; i < SAMPLE_COUNT; i += 1) {
    const angle = angleAt(i)
    const mirror = indexAt(Math.PI - angle)
    error += Math.abs(piece.radii[i] - piece.radii[mirror])
  }
  return error / SAMPLE_COUNT
}

function cutStone(
  piece: StonePiece,
  spot: StrikeSpot,
  tool: ToolDef,
  depth: number,
  quality: number,
  allowOvercut: boolean,
  travel: number,
  length?: number,
  reachScale = 1,
): boolean {
  if (tool.id === 'notcher' && length !== undefined) {
    removeNotch(piece, spot, tool, length, quality, travel)
    return false
  }
  return removeFlake(piece, spot, tool, depth, quality, allowOvercut, travel, length, reachScale)
}

function removeNotch(
  piece: StonePiece,
  spot: StrikeSpot,
  tool: ToolDef,
  length: number,
  quality: number,
  travel: number,
): void {
  const width = tool.scarWidth
  const depth = notchDepth(tool, length)
  if (!piece.notches || piece.notches.length !== SAMPLE_COUNT) {
    piece.notches = Array.from({ length: SAMPLE_COUNT }, () => false)
  }
  for (let i = 0; i < SAMPLE_COUNT; i += 1) {
    const delta = angleDelta(angleAt(i), spot.angle)
    if (delta > width) continue
    const falloff = Math.cos((delta / width) * (Math.PI / 2)) ** 2
    const target = freestyle ? FREESTYLE_FLOOR : targetRadius(angleAt(i))
    const floor = freestyle ? FREESTYLE_FLOOR : Math.max(0.2, target * 0.62)
    const next = piece.radii[i] - depth * falloff
    piece.radii[i] = Math.max(floor, next)
    if (!freestyle && piece.radii[i] < target - 0.004) piece.notches[i] = true
    if (freestyle) piece.notches[i] = true
  }
  piece.scars.push({
    angle: spot.angle,
    travel,
    depth,
    width,
    quality,
    tool: tool.id,
    length: Math.max(0.04, depth),
    reachScale: 1,
  })
  if (piece.scars.length > 48) piece.scars.shift()
}

function removeFlake(
  piece: StonePiece,
  spot: StrikeSpot,
  tool: ToolDef,
  depth: number,
  quality: number,
  allowOvercut: boolean,
  travel: number,
  length?: number,
  reachScale = 1,
): boolean {
  const width = tool.scarWidth * (0.75 + quality * 0.35) * Math.max(0.75, reachScale)
  let overcut = false
  for (let i = 0; i < SAMPLE_COUNT; i += 1) {
    const delta = angleDelta(angleAt(i), spot.angle)
    if (delta > width) continue
    const falloff = Math.cos((delta / width) * (Math.PI / 2)) ** 2
    const target = freestyle ? FREESTYLE_FLOOR : targetRadius(angleAt(i))
    const floor = freestyle
      ? FREESTYLE_FLOOR
      : allowOvercut
        ? target * 0.62
        : Math.min(piece.radii[i], target + 0.012)
    const next = piece.radii[i] - depth * falloff
    if (!freestyle && next < target - 0.01) overcut = true
    piece.radii[i] = Math.max(floor, next)
  }
  piece.scars.push({
    angle: spot.angle,
    travel,
    depth,
    width,
    quality,
    tool: tool.id,
    length: length === undefined ? undefined : pressureReach(length) * reachScale,
    reachScale,
  })
  if (piece.scars.length > 48) piece.scars.shift()
  return overcut
}

function nick(piece: StonePiece, spot: StrikeSpot, depth: number): void {
  for (let i = 0; i < SAMPLE_COUNT; i += 1) {
    const delta = angleDelta(angleAt(i), spot.angle)
    if (delta > 0.12) continue
    const falloff = 1 - delta / 0.12
    piece.radii[i] = Math.max(0.2, piece.radii[i] - depth * falloff)
  }
}

function isSnapped(piece: StonePiece): boolean {
  for (let i = 0; i < SAMPLE_COUNT; i += 1) {
    const target = freestyle ? FREESTYLE_FLOOR : targetRadius(angleAt(i))
    if (piece.radii[i] < (freestyle ? 0.2 : target * 0.58)) return true
  }
  return piece.thickness < 0.16
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
