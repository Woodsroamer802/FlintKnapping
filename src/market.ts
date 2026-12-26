import type { StoneDef, StoneId } from './data.ts'
import type { PointId } from './points.ts'

export const SHELL_KEY = 'flintknapping-shells'
const MAX_SHELLS = 9_999_999
const SEAL_PEPPER = 'fk#91!chert@2026:'

function signValue(key: string, payload: string): string {
  const input = `${SEAL_PEPPER}${key}|${payload}`
  let h1 = 0x811c9dc5
  let h2 = 0x9e3779b9
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i)
    h1 ^= ch
    h1 = Math.imul(h1, 0x01000193)
    h2 = Math.imul(h2 ^ ch, 0x85ebca6b)
    h2 ^= h2 >>> 13
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`
}

export function readSigned(key: string): string | null {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return null
    const sigKey = `${key}:sig`
    const expected = signValue(key, raw)
    const sig = localStorage.getItem(sigKey)
    if (sig === null) {
      localStorage.setItem(sigKey, expected)
      return raw
    }
    if (sig !== expected) {
      localStorage.removeItem(key)
      localStorage.removeItem(sigKey)
      return null
    }
    return raw
  } catch {
    return null
  }
}

export function writeSigned(key: string, payload: string): void {
  try {
    localStorage.setItem(key, payload)
    localStorage.setItem(`${key}:sig`, signValue(key, payload))
  } catch {
    // State stays in memory if storage is blocked.
  }
}

export function clearSigned(key: string): void {
  try {
    localStorage.removeItem(key)
    localStorage.removeItem(`${key}:sig`)
  } catch {
    // A blocked store just means the next launch starts over.
  }
}

export type StonePrice = {
  stone: number
  heat: number | null
  spall: number
}

export const STONE_PRICES: Record<StoneId, StonePrice> = {
  quartzite: { stone: 0, heat: 16, spall: 20 },
  flint: { stone: 10, heat: 16, spall: 24 },
  ridge: { stone: 16, heat: 18, spall: 26 },
  chert: { stone: 24, heat: 20, spall: 30 },
  jasper: { stone: 40, heat: 24, spall: 36 },
  obsidian: { stone: 70, heat: null, spall: 50 },
}

export const POINT_VALUES: Record<PointId | 'freestyle', number> = {
  freestyle: 10,
  mousterian: 15,
  levallois: 19,
  stillbay: 26,
  aterian: 31,
  clovis: 36,
  steubenville: 39,
  dalton: 43,
  folsom: 49,
  fishtail: 58,
  cahokia: 64,
  solutrean: 72,
}

export const STONE_SALE_MARKUP: Record<StoneId, number> = {
  quartzite: 1,
  flint: 1.1,
  ridge: 1.2,
  chert: 1.35,
  jasper: 1.55,
  obsidian: 1.8,
}

export const FREESTYLE_PAY_CAP = POINT_VALUES.solutrean * 2

export function loadShells(): number {
  const raw = readSigned(SHELL_KEY)
  if (raw === null) return 0
  const value = Number(raw)
  return Number.isFinite(value) ? Math.min(MAX_SHELLS, Math.max(0, Math.floor(value))) : 0
}

export function saveShells(shells: number): void {
  const safe = Number.isFinite(shells) ? Math.min(MAX_SHELLS, Math.max(0, Math.floor(shells))) : 0
  writeSigned(SHELL_KEY, String(safe))
}

export function clamshellIcon(): string {
  return `<svg class="clamshell" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 21C5.4 21 2.2 15.6 2.8 9.8 3.4 5.2 7.4 2.2 12 1.8c4.6.4 8.6 3.4 9.2 8 .6 5.8-2.6 11.2-9.2 11.2Z" fill="#f6ead6" stroke="#b08958" stroke-width="1.3"/>
    <path d="M12 19.4V4.6M12 19.4 5.6 7.2M12 19.4l6.4-12.2M12 19.4 3.6 12.4M12 19.4l8.4-7" fill="none" stroke="#d2b48a" stroke-width="0.9"/>
    <circle cx="12" cy="16.4" r="2.05" fill="#2c1c12"/>
    <circle cx="12" cy="16.4" r="0.7" fill="#f8f1e4"/>
  </svg>`
}

export function priceLabel(shells: number): string {
  if (shells === 0) return 'Free'
  return `<span class="price"><span>${shells}</span>${clamshellIcon()}</span>`
}

export type Difficulty = 'easy' | 'moderate' | 'expert'

export function saleValue(
  pointId: PointId | 'freestyle',
  score: number,
  difficulty: Difficulty = 'easy',
  stoneId: StoneId = 'quartzite',
  freestyleBase?: number,
): number {
  const base = pointId === 'freestyle' ? Math.max(1, freestyleBase ?? POINT_VALUES.freestyle) : POINT_VALUES[pointId]
  const band = difficulty === 'expert' ? 0.2 : difficulty === 'moderate' ? 0.1 : 0.07
  const swing = Math.max(-1, Math.min(1, (score - 90) / 10)) * band
  let price = base * (1 + swing)
  if (pointId === 'freestyle') price = Math.min(price, FREESTYLE_PAY_CAP)
  price *= STONE_SALE_MARKUP[stoneId]
  return Math.max(1, Math.round(price))
}

const HEAT_STONES: Partial<Record<StoneId, Partial<StoneDef>>> = {
  flint: {
    body: '#4a5162',
    bodyDark: '#262c3a',
    scar: '#6d6780',
    cortex: '#c4b49a',
    toughness: 0.4,
    brittleness: 0.8,
    flakeEase: 0.9,
    flakeReach: 1.38,
    finish: 'waxy',
    sheen: 'rgba(236, 232, 255, 0.42)',
  },
  ridge: {
    body: '#c46a72',
    bodyDark: '#7a343c',
    scar: '#d4898c',
    cortex: '#e0b8a4',
    toughness: 0.42,
    brittleness: 0.72,
    flakeEase: 0.88,
    flakeReach: 1.2,
    finish: 'waxy',
    sheen: 'rgba(255, 236, 236, 0.46)',
  },
  chert: {
    body: '#9a5878',
    bodyDark: '#5a304c',
    scar: '#c4849a',
    cortex: '#e0b4c4',
    toughness: 0.46,
    brittleness: 0.62,
    flakeEase: 0.9,
    flakeReach: 1.16,
    finish: 'glass',
    sheen: 'rgba(255, 244, 252, 0.58)',
  },
  jasper: {
    body: '#9a2430',
    bodyDark: '#4e1018',
    scar: '#c44852',
    cortex: '#c46a58',
    toughness: 0.44,
    brittleness: 0.58,
    flakeEase: 0.9,
    flakeReach: 1.18,
    hingeProne: 0,
    finish: 'porcelain',
    sheen: 'rgba(255, 236, 232, 0.55)',
  },
  quartzite: {
    body: '#c48478',
    bodyDark: '#7e4a44',
    scar: '#d4a098',
    cortex: '#e0b8ae',
    toughness: 0.52,
    brittleness: 0.5,
    flakeEase: 0.82,
    flakeReach: 1.12,
    finish: 'smooth',
    sheen: 'rgba(255, 240, 236, 0.4)',
  },
}

export function heatTreat(stone: StoneDef): StoneDef {
  if (stone.id === 'obsidian') return stone
  const heated = HEAT_STONES[stone.id]
  if (!heated) return stone
  return {
    ...stone,
    ...heated,
    gloss: true,
  }
}
