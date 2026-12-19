import type { StoneDef, ToolDef, ToolId } from './data.ts'
import { pointRadii, type PointId } from './points.ts'

export const SAMPLE_COUNT = 128

export type Scar = {
  angle: number
  depth: number
  width: number
  quality: number
  tool: ToolId
  length?: number
}

export type Flaw = {
  angle: number
  kind: 'step' | 'hinge' | 'nick'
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
  return {
    radii,
    original,
    thickness: 1,
    scars: [],
    flaws: [],
    strikes: 0,
    cleanFlakes: 0,
    broken: false,
    breakAngle: 0,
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

export function applyStrike(
  piece: StonePiece,
  stone: StoneDef,
  tool: ToolDef,
  spot: StrikeSpot,
  accuracy: number,
  power: number,
  ideal: number,
  length?: number,
  idealFlakeLength?: number,
): StrikeResult {
  piece.strikes += 1
  const powerError = power - ideal
  const absPower = Math.abs(powerError)
  const excess = excessAt(piece, spot.index)
  const pressure = tool.id === 'flaker' && length !== undefined
  const flakeLength = pressure ? clamp(length ?? 0.5, 0, 1) : undefined
  const lengthError = pressure && idealFlakeLength !== undefined ? flakeLength! - idealFlakeLength : 0
  const lengthScale = pressure ? 0.42 + flakeLength! * 0.7 : 1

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

  const shatterRisk =
    stone.brittleness * Math.max(0, powerError) * (1.15 - piece.thickness) * (accuracy < 0.55 ? 1.25 : 1)
  if (powerError > 0.28 && shatterRisk > 0.42) {
    piece.broken = true
    piece.breakAngle = spot.angle
    return {
      kind: 'shatter',
      title: 'The stone broke',
      detail: 'Too much force ran through a thin section and the piece split.',
      quality: 0,
    }
  }

  if (powerError < -0.2 || (absPower > 0.14 && powerError < 0 && accuracy < 0.62)) {
    const depth = biteFor(tool, power) * 0.28 * accuracy * lengthScale
    removeFlake(piece, spot, tool, depth, accuracy * 0.45, false, flakeLength)
    piece.flaws.push({ angle: spot.angle, kind: 'step' })
    return {
      kind: 'short',
      title: 'Step fracture',
      detail: 'The blow was light. The flake stopped short and left a step on the face.',
      quality: accuracy * 0.4,
    }
  }

  if (powerError > 0.16 || (accuracy < 0.5 && powerError > 0.05)) {
    const depth = biteFor(tool, power) * (0.7 + stone.flakeEase * 0.2) * lengthScale
    const over = removeFlake(piece, spot, tool, depth, accuracy * 0.55, true, flakeLength)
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
      kind: powerError > 0.16 ? 'overshot' : 'hinge',
      title: powerError > 0.16 ? 'Overshot flake' : 'Hinge fracture',
      detail:
        powerError > 0.16
          ? freestyle
            ? 'The blow carried too far and bit deeper than this edge could spare.'
            : 'The blow carried too far and bit inside the line you were keeping.'
          : 'The flake hinged out and left a rounded scar instead of a clean run.',
      quality: accuracy * 0.5,
    }
  }

  if (pressure && lengthError < -0.16) {
    const depth = biteFor(tool, power) * 0.32 * accuracy * lengthScale
    removeFlake(piece, spot, tool, depth, accuracy * 0.45, false, flakeLength)
    piece.flaws.push({ angle: spot.angle, kind: 'step' })
    return {
      kind: 'short',
      title: 'Short pressure flake',
      detail: 'The flake stopped short of the length this edge needed and left a step.',
      quality: accuracy * 0.45,
    }
  }

  if (pressure && lengthError > 0.18) {
    const depth = biteFor(tool, power) * (0.72 + stone.flakeEase * 0.16) * lengthScale
    const over = removeFlake(piece, spot, tool, depth, accuracy * 0.55, true, flakeLength)
    piece.flaws.push({ angle: spot.angle, kind: 'hinge' })
    if (over && isSnapped(piece)) {
      piece.broken = true
      piece.breakAngle = spot.angle
      return {
        kind: 'shatter',
        title: 'The edge gave way',
        detail: 'The pressure flake ran too long and the point snapped.',
        quality: 0,
      }
    }
    return {
      kind: 'overshot',
      title: 'Flake ran long',
      detail: 'The pressure flake traveled farther than this edge could spare.',
      quality: accuracy * 0.5,
    }
  }

  const lengthFit = pressure ? 1 - Math.abs(lengthError) / 0.18 : 1
  const quality = pressure
    ? clamp(accuracy * 0.5 + (1 - absPower / 0.16) * 0.32 + lengthFit * 0.18, 0, 1)
    : clamp(accuracy * 0.62 + (1 - absPower / 0.16) * 0.38, 0, 1)
  const wanted = Math.min(excess * (0.55 + quality * 0.4), biteFor(tool, Math.min(power, ideal + 0.04)))
  const depth = Math.max(0.008, wanted * (0.75 + stone.flakeEase * 0.25) * lengthScale)
  removeFlake(piece, spot, tool, depth, quality, false, flakeLength)
  piece.thickness = clamp(piece.thickness - tool.thinning * (0.35 + quality * 0.65) * 0.28, 0.18, 1)
  if (quality > 0.72) piece.cleanFlakes += 1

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
    title: quality > 0.86 ? 'Clean flake' : 'Flake ran',
    detail:
      quality > 0.86
        ? 'The flake followed the face and left a smooth scar.'
        : 'Stone came away, with a slightly uneven scar.',
    quality,
  }
}

export function gradePiece(piece: StonePiece, startMass: number): {
  score: number
  title: string
  detail: string
} {
  const leftover = massOutside(piece) / Math.max(startMass, 0.001)
  const overcut = massOvercut(piece)
  const symmetry = symmetryError(piece)
  const flawPenalty = piece.flaws.length * 2.4
  const thinBonus = (1 - piece.thickness) * 18

  if (freestyle) {
    const worked = clamp(1 - leftover, 0, 1)
    const raw =
      22 +
      worked * 34 +
      thinBonus +
      Math.min(12, piece.cleanFlakes * 0.45) -
      symmetry * 34 -
      flawPenalty
    const score = Math.round(clamp(raw, 0, 100))
    return {
      score,
      title: score >= 80 ? 'A freestyle point' : score >= 60 ? 'A freestyle biface' : 'A freestyle blank',
      detail: 'No set outline. The grade follows symmetry, thickness, and how clean the scars ran.',
    }
  }

  const raw =
    100 -
    leftover * 70 -
    overcut * 38 -
    symmetry * 26 -
    flawPenalty +
    thinBonus +
    Math.min(8, piece.cleanFlakes * 0.35)
  const score = Math.round(clamp(raw, 0, 100))

  if (score >= 88) {
    return {
      score,
      title: 'A finished point',
      detail: 'The edges meet, the faces are thin, and the scars run clean.',
    }
  }
  if (score >= 74) {
    return {
      score,
      title: 'A serviceable point',
      detail: 'It would hunt. A few scars still stand proud of the face.',
    }
  }
  if (score >= 56) {
    return {
      score,
      title: 'A rough biface',
      detail: 'The shape is there. The edges and the thickness still need work.',
    }
  }
  return {
    score,
    title: 'A worked blank',
    detail: 'Stone came off, but the piece never settled into a point.',
  }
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

function removeFlake(
  piece: StonePiece,
  spot: StrikeSpot,
  tool: ToolDef,
  depth: number,
  quality: number,
  allowOvercut: boolean,
  length?: number,
): boolean {
  const width = tool.scarWidth * (0.75 + quality * 0.35)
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
    depth,
    width,
    quality,
    tool: tool.id,
    length: length === undefined ? undefined : pressureReach(length),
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
