export type PointId =
  | 'stillbay'
  | 'aterian'
  | 'levallois'
  | 'mousterian'
  | 'solutrean'
  | 'clovis'
  | 'folsom'
  | 'dalton'
  | 'steubenville'
  | 'cahokia'
  | 'fishtail'

export type FluteSpec = {
  min: number
  max: number
}

export type PointDef = {
  id: PointId
  name: string
  place: string
  blurb: string
  serrated?: boolean
  flute?: FluteSpec
  outline: Array<[number, number]>
}

export const POINTS: PointDef[] = [
  {
    id: 'stillbay',
    name: 'Stillbay Point',
    place: 'Southern Africa',
    blurb: 'A leaf-shaped biface with a rounded base and a careful, even edge.',
    outline: [
      [0, -1.0],
      [0.16, -0.74],
      [0.3, -0.34],
      [0.34, 0.08],
      [0.26, 0.4],
      [0.12, 0.56],
      [0, 0.62],
      [-0.12, 0.56],
      [-0.26, 0.4],
      [-0.34, 0.08],
      [-0.3, -0.34],
      [-0.16, -0.74],
    ],
  },
  {
    id: 'aterian',
    name: 'Aterian Tanged Point',
    place: 'North Africa',
    blurb: 'A leaf blade that narrows into a stem, made to be hafted.',
    outline: [
      [0, -1.0],
      [0.2, -0.7],
      [0.34, -0.28],
      [0.32, 0.12],
      [0.16, 0.32],
      [0.1, 0.4],
      [0.1, 0.62],
      [0.06, 0.7],
      [-0.06, 0.7],
      [-0.1, 0.62],
      [-0.1, 0.4],
      [-0.16, 0.32],
      [-0.32, 0.12],
      [-0.34, -0.28],
      [-0.2, -0.7],
    ],
  },
  {
    id: 'levallois',
    name: 'Levallois Point',
    place: 'Prepared core',
    blurb: 'A triangular point with straight sides and a broad, level base.',
    outline: [
      [0, -0.98],
      [0.16, -0.62],
      [0.32, -0.12],
      [0.44, 0.42],
      [0.4, 0.56],
      [0, 0.58],
      [-0.4, 0.56],
      [-0.44, 0.42],
      [-0.32, -0.12],
      [-0.16, -0.62],
    ],
  },
  {
    id: 'mousterian',
    name: 'Mousterian Point',
    place: 'Middle Paleolithic',
    blurb: 'A broader triangular point, thick through the middle, with a sturdy base.',
    outline: [
      [0, -0.86],
      [0.2, -0.52],
      [0.38, -0.08],
      [0.48, 0.34],
      [0.4, 0.56],
      [0.16, 0.64],
      [0, 0.66],
      [-0.16, 0.64],
      [-0.4, 0.56],
      [-0.48, 0.34],
      [-0.38, -0.08],
      [-0.2, -0.52],
    ],
  },
  {
    id: 'solutrean',
    name: 'Solutrean Laurel-Leaf Point',
    place: 'Ice Age Europe',
    blurb: 'A long, thin laurel leaf, widest through the middle and pointed at both ends.',
    outline: [
      [0, -1.04],
      [0.14, -0.62],
      [0.24, -0.16],
      [0.26, 0.16],
      [0.16, 0.58],
      [0, 0.96],
      [-0.16, 0.58],
      [-0.26, 0.16],
      [-0.24, -0.16],
      [-0.14, -0.62],
    ],
  },
  {
    id: 'clovis',
    name: 'Clovis Point',
    place: 'North America',
    blurb: 'A lance-shaped point, widest near the base, with a concave hafting end and a 30–50% channel flute.',
    flute: { min: 0.3, max: 0.5 },
    outline: [
      [0, -1.02],
      [0.18, -0.66],
      [0.32, -0.18],
      [0.4, 0.28],
      [0.36, 0.54],
      [0.2, 0.46],
      [0, 0.36],
      [-0.2, 0.46],
      [-0.36, 0.54],
      [-0.4, 0.28],
      [-0.32, -0.18],
      [-0.18, -0.66],
    ],
  },
  {
    id: 'folsom',
    name: 'Folsom Point',
    place: 'North America',
    blurb: 'A smaller lance point with a deep concave base, a slight waist, and a long 60–100% flute.',
    flute: { min: 0.6, max: 1 },
    outline: [
      [0, -0.92],
      [0.14, -0.58],
      [0.24, -0.12],
      [0.26, 0.22],
      [0.22, 0.4],
      [0.28, 0.54],
      [0.16, 0.46],
      [0, 0.34],
      [-0.16, 0.46],
      [-0.28, 0.54],
      [-0.22, 0.4],
      [-0.26, 0.22],
      [-0.24, -0.12],
      [-0.14, -0.58],
    ],
  },
  {
    id: 'dalton',
    name: 'Dalton Point',
    place: 'North America',
    blurb: 'A lance point with a concave base, a lightly flared haft, and a serrated edge.',
    serrated: true,
    outline: [
      [0, -0.98],
      [0.16, -0.62],
      [0.28, -0.16],
      [0.32, 0.22],
      [0.28, 0.42],
      [0.34, 0.56],
      [0.18, 0.48],
      [0, 0.4],
      [-0.18, 0.48],
      [-0.34, 0.56],
      [-0.28, 0.42],
      [-0.32, 0.22],
      [-0.28, -0.16],
      [-0.16, -0.62],
    ],
  },
  {
    id: 'steubenville',
    name: 'Steubenville Stemmed Point',
    place: 'Upper Ohio Valley',
    blurb: 'A broad triangular blade with weak tapered shoulders, a wide straight stem, and a concave base.',
    outline: [
      [0, -0.98],
      [0.19, -0.62],
      [0.34, -0.22],
      [0.42, 0.14],
      [0.29, 0.24],
      [0.28, 0.48],
      [0.26, 0.68],
      [0.13, 0.61],
      [0, 0.57],
      [-0.13, 0.61],
      [-0.26, 0.68],
      [-0.28, 0.48],
      [-0.29, 0.24],
      [-0.42, 0.14],
      [-0.34, -0.22],
      [-0.19, -0.62],
    ],
  },
  {
    id: 'cahokia',
    name: 'Cahokia Tri-Notched Arrowhead',
    place: 'Mississippi valley',
    blurb: 'A triangular arrowhead with a notch on each side and one in the base.',
    outline: [
      [0, -0.94],
      [0.22, -0.5],
      [0.4, 0.02],
      [0.46, 0.34],
      [0.34, 0.3],
      [0.4, 0.5],
      [0.36, 0.64],
      [0.18, 0.52],
      [0, 0.42],
      [-0.18, 0.52],
      [-0.36, 0.64],
      [-0.4, 0.5],
      [-0.34, 0.3],
      [-0.46, 0.34],
      [-0.4, 0.02],
      [-0.22, -0.5],
    ],
  },
  {
    id: 'fishtail',
    name: "Fishtail Point (Fell's Cave)",
    place: 'South America',
    blurb: 'A pointed blade on a narrow stem that flares into a fishtail base.',
    outline: [
      [0, -1.0],
      [0.18, -0.64],
      [0.32, -0.18],
      [0.3, 0.16],
      [0.14, 0.32],
      [0.12, 0.48],
      [0.28, 0.6],
      [0.22, 0.72],
      [0, 0.64],
      [-0.22, 0.72],
      [-0.28, 0.6],
      [-0.12, 0.48],
      [-0.14, 0.32],
      [-0.3, 0.16],
      [-0.32, -0.18],
      [-0.18, -0.64],
    ],
  },
]

const sampled = new Map<PointId, number[]>()

export function pointById(id: PointId): PointDef {
  const point = POINTS.find((item) => item.id === id)
  if (!point) throw new Error(`Unknown point ${id}`)
  return point
}

export function fluteSpec(id: PointId | 'freestyle' | null): FluteSpec | null {
  if (!id || id === 'freestyle') return null
  return pointById(id).flute ?? null
}

export function pointRadii(id: PointId, sampleCount: number, angleAt: (index: number) => number): number[] {
  const cached = sampled.get(id)
  if (cached && cached.length === sampleCount) return cached

  const point = pointById(id)
  const radii: number[] = []
  for (let i = 0; i < sampleCount; i += 1) {
    const angle = angleAt(i)
    let radius = rayRadius(point.outline, Math.cos(angle), Math.sin(angle))
    if (point.serrated) {
      const fromTip = Math.abs(Math.atan2(Math.sin(angle + Math.PI / 2), Math.cos(angle + Math.PI / 2)))
      if (fromTip > 0.4 && fromTip < 2.35) radius += Math.sin(i * 1.85) * 0.012
    }
    radii.push(radius)
  }
  sampled.set(id, radii)
  return radii
}

export function pointPreviewPath(id: PointId): string {
  const point = pointById(id)
  return point.outline
    .map(([x, y], index) => `${index === 0 ? 'M' : 'L'} ${(x * 42).toFixed(1)} ${(y * 42).toFixed(1)}`)
    .join(' ') + ' Z'
}

function rayRadius(outline: Array<[number, number]>, dx: number, dy: number): number {
  let best = Infinity
  for (let i = 0; i < outline.length; i += 1) {
    const [ax, ay] = outline[i]
    const [bx, by] = outline[(i + 1) % outline.length]
    const hit = raySegment(dx, dy, ax, ay, bx, by)
    if (hit !== null && hit < best) best = hit
  }
  if (!Number.isFinite(best)) return 0.4
  return best
}

function raySegment(
  dx: number,
  dy: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number | null {
  const ex = bx - ax
  const ey = by - ay
  const denom = dx * ey - dy * ex
  if (Math.abs(denom) < 1e-8) return null
  const t = (ax * ey - ay * ex) / denom
  const u = (ax * dy - ay * dx) / denom
  if (t > 0.001 && u >= 0 && u <= 1) return t
  return null
}
