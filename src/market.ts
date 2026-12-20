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

export function priceLabel(shells: number): string {
  if (shells === 0) return 'Free'
  return shells === 1 ? '1 shell' : `${shells} shells`
}

export function saleValue(pointId: PointId | 'freestyle', score: number): number {
  const base = POINT_VALUES[pointId]
  const swing = Math.max(-1, Math.min(1, (score - 90) / 10)) * 0.07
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
