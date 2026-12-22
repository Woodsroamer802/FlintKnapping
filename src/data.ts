export type StoneId = 'obsidian' | 'flint' | 'ridge' | 'chert' | 'jasper' | 'quartzite'
export type ToolId = 'hammerstone' | 'billet' | 'bopper' | 'flaker'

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
    toughness: 0.52,
    brittleness: 0.55,
    flakeEase: 0.78,
    body: '#6d7380',
    bodyDark: '#3c414c',
    cortex: '#cbb892',
    scar: '#8b919c',
    sheen: 'rgba(230, 226, 214, 0.18)',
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
    sheen: 'rgba(226, 232, 238, 0.2)',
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
    sheen: 'rgba(255, 248, 230, 0.2)',
  },
  {
    id: 'jasper',
    name: 'Jasper',
    origin: 'Iron-rich seam',
    blurb: 'Dense red stone. It holds an edge, but a glancing blow leaves a stubborn step.',
    toughness: 0.64,
    brittleness: 0.48,
    flakeEase: 0.66,
    body: '#8d3d34',
    bodyDark: '#5a241f',
    cortex: '#b56a4a',
    scar: '#a85a4c',
    sheen: 'rgba(255, 210, 180, 0.16)',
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
    sheen: 'rgba(255, 255, 255, 0.22)',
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
