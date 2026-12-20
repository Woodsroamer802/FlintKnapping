import type { StoneDef, StoneId } from './data.ts'
import type { PointId } from './points.ts'

export const SHELL_KEY = 'flintknapping-shells'

export type StonePrice = {
  stone: number
  heat: number | null
  spall: number
}

export const STONE_PRICES: Record<StoneId, StonePrice> = {
  quartzite: { stone: 0, heat: 8, spall: 10 },
  flint: { stone: 5, heat: 8, spall: 12 },
  chert: { stone: 12, heat: 10, spall: 15 },
  jasper: { stone: 20, heat: 12, spall: 18 },
  obsidian: { stone: 35, heat: null, spall: 25 },
}

export const POINT_VALUES: Record<PointId | 'freestyle', number> = {
  freestyle: 12,
  mousterian: 18,
  levallois: 22,
  stillbay: 30,
  aterian: 36,
  clovis: 42,
  dalton: 50,
  folsom: 58,
  fishtail: 68,
  cahokia: 75,
  solutrean: 85,
}

export function loadShells(): number {
  try {
    const raw = localStorage.getItem(SHELL_KEY)
    const value = raw === null ? 0 : Number(raw)
    return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0
  } catch {
    return 0
  }
}

export function saveShells(shells: number): void {
  try {
    localStorage.setItem(SHELL_KEY, String(Math.max(0, Math.floor(shells))))
  } catch {
    // The purse stays in memory if storage is blocked.
  }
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

export function saleValue(pointId: PointId | 'freestyle', score: number, difficulty: Difficulty = 'easy'): number {
  const base = POINT_VALUES[pointId]
  const band = difficulty === 'expert' ? 0.2 : difficulty === 'moderate' ? 0.1 : 0.07
  const swing = Math.max(-1, Math.min(1, (score - 90) / 10)) * band
  return Math.max(1, Math.round(base * (1 + swing)))
}

export function heatTreat(stone: StoneDef): StoneDef {
  if (stone.id === 'obsidian') return stone
  return {
    ...stone,
    toughness: stone.toughness * 0.7,
    flakeEase: Math.min(0.99, stone.flakeEase * 1.3),
    sheen: brighterSheen(stone.sheen),
  }
}

function brighterSheen(sheen: string): string {
  const match = sheen.match(/rgba?\(([^)]+)\)/)
  if (!match) return 'rgba(255, 255, 255, 0.55)'
  const parts = match[1].split(',').map((part) => part.trim())
  const alpha = Math.min(0.72, (Number(parts[3] ?? 0.2) || 0.2) + 0.34)
  return `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${alpha})`
}
