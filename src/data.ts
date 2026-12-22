export type StoneId = 'obsidian' | 'flint' | 'ridge' | 'chert' | 'jasper' | 'quartzite'
export type ToolId = 'hammerstone' | 'billet' | 'bopper' | 'flaker' | 'notcher'

export type StoneDef = {
  id: StoneId
  name: string
  origin: string
  blurb: string
  toughness: number
  brittleness: number
  flakeEase: number
  body: string
  bodyDark: string
  cortex: string
  scar: string
  sheen: string
  gloss?: boolean
  finish?: 'chalk' | 'matte' | 'grain' | 'waxy' | 'glass' | 'porcelain' | 'smooth'
  flakeReach?: number
  hingeProne?: number
}

export type ToolDef = {
  id: ToolId
  name: string
  kind: string
  blurb: string
  minBite: number
  maxBite: number
  scarWidth: number
  thinning: number
  windowScale: number
}

export const STONES: StoneDef[] = [
  {
    id: 'obsidian',
    name: 'Obsidian',
    origin: 'Volcanic glass',
    blurb: 'Flakes cleanly and takes a razor edge. A heavy blow can split the whole piece.',
    toughness: 0.28,
    brittleness: 0.92,
    flakeEase: 0.95,
    body: '#2a2c31',
    bodyDark: '#121316',
    cortex: '#3d3a36',
    scar: '#4a4e58',
    sheen: 'rgba(210, 220, 235, 0.28)',
  },
  {
    id: 'flint',
    name: 'Flint',
    origin: 'Chalk country nodule',
    blurb: 'The classic knapping stone. Predictable, with a thin chalky rind still on the back.',
    toughness: 0.62,
    brittleness: 0.42,
    flakeEase: 0.7,
    body: '#7d838c',
    bodyDark: '#4c525c',
    cortex: '#d8c8aa',
    scar: '#949aa4',
    sheen: 'rgba(230, 226, 214, 0.08)',
    finish: 'chalk',
    flakeReach: 1,
  },
  {
    id: 'ridge',
    name: 'Flint Ridge chert',
    origin: 'Ohio Flint Ridge',
    blurb: 'Gray-blue flint from the ridge. Heat brings out a pink face and a brighter edge.',
    toughness: 0.58,
    brittleness: 0.5,
    flakeEase: 0.74,
    body: '#7d8794',
    bodyDark: '#454e5a',
    cortex: '#d5c4a4',
    scar: '#9aa3ae',
    sheen: 'rgba(226, 232, 238, 0.16)',
    finish: 'matte',
    flakeReach: 1,
  },
  {
    id: 'chert',
    name: 'Edwards chert',
    origin: 'River cobble',
    blurb: 'Tough and a little stubborn. It wants a firmer strike before a flake lets go.',
    toughness: 0.7,
    brittleness: 0.4,
    flakeEase: 0.62,
    body: '#c2b194',
    bodyDark: '#8a7658',
    cortex: '#e4d3b0',
    scar: '#d7c7a8',
    sheen: 'rgba(255, 248, 230, 0.08)',
    finish: 'matte',
    flakeReach: 0.92,
  },
  {
    id: 'jasper',
    name: 'Jasper',
    origin: 'Iron-rich seam',
    blurb: 'Dense brown stone. It holds an edge, but a glancing blow leaves a stubborn hinge.',
    toughness: 0.68,
    brittleness: 0.46,
    flakeEase: 0.58,
    body: '#8a5a34',
    bodyDark: '#54341c',
    cortex: '#b88958',
    scar: '#a87448',
    sheen: 'rgba(255, 220, 180, 0.08)',
    finish: 'matte',
    flakeReach: 0.9,
    hingeProne: 0.55,
  },
  {
    id: 'quartzite',
    name: 'Quartzite',
    origin: 'Grainy river stone',
    blurb: 'Hard and granular. Flakes tear rather than run, so the timing has to be honest.',
    toughness: 0.86,
    brittleness: 0.34,
    flakeEase: 0.45,
    body: '#b7a48c',
    bodyDark: '#7d6c58',
    cortex: '#d9cbb6',
    scar: '#cbbba6',
    sheen: 'rgba(255, 255, 255, 0.1)',
    finish: 'grain',
    flakeReach: 0.82,
  },
]

export const TOOLS: ToolDef[] = [
  {
    id: 'hammerstone',
    name: 'Hammerstone',
    kind: 'Hard hammer',
    blurb: 'A dense cobble for opening the stone and driving off thick flakes.',
    minBite: 0.09,
    maxBite: 0.3,
    scarWidth: 0.5,
    thinning: 0.12,
    windowScale: 1.05,
  },
  {
    id: 'billet',
    name: 'Antler bopper',
    kind: 'Soft hammer',
    blurb: 'A cut moose-antler bopper. It spreads the blow and pulls long thinning flakes across the face.',
    minBite: 0.05,
    maxBite: 0.18,
    scarWidth: 0.58,
    thinning: 0.16,
    windowScale: 1,
  },
  {
    id: 'bopper',
    name: 'Copper bopper',
    kind: 'Middle hammer',
    blurb: 'A copper billet for shaping. Controlled, with less shock than stone on stone.',
    minBite: 0.032,
    maxBite: 0.12,
    scarWidth: 0.4,
    thinning: 0.1,
    windowScale: 0.92,
  },
  {
    id: 'flaker',
    name: 'Antler tine',
    kind: 'Pressure flaker',
    blurb: 'Pressed, not struck. A worn antler tine takes small flakes from the edge, the tip, and the last corrections.',
    minBite: 0.014,
    maxBite: 0.06,
    scarWidth: 0.0325,
    thinning: 0.05,
    windowScale: 0.84,
  },
  {
    id: 'notcher',
    name: 'Notching tool',
    kind: 'Pressure notcher',
    blurb: 'A wooden dowel with a small horseshoe nail in the end. Pressed like the antler tine, it cuts a notch as wide as a pressure flake.',
    minBite: 0.014,
    maxBite: 0.06,
    scarWidth: 0.0325,
    thinning: 0.02,
    windowScale: 0.84,
  },
]

export function stoneById(id: StoneId): StoneDef {
  const stone = STONES.find((item) => item.id === id)
  if (!stone) throw new Error(`Unknown stone ${id}`)
  return stone
}

export function toolById(id: ToolId): ToolDef {
  const tool = TOOLS.find((item) => item.id === id)
  if (!tool) throw new Error(`Unknown tool ${id}`)
  return tool
}
