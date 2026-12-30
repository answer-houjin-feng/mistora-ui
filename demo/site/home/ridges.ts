export type Point = readonly [number, number]
export const sceneWidth = 1600
export const sceneHeight = 720

export interface Ridge {
  id: string
  points: readonly Point[]
  mist: number
}

const noise = (seed: number) => {
  const value = Math.sin(seed * 91.7 + 17.3) * 43758.5453
  return value - Math.floor(value) - .5
}

// 在主折线上补一级细碎起伏，保留折线感又不死板。
function roughen(points: readonly Point[], seed: number, amount: number): Point[] {
  return points.flatMap((point, i): Point[] => {
    const next = points[i + 1]
    if (!next) return [point]
    const length = Math.hypot(next[0] - point[0], next[1] - point[1])
    if (length < 70) return [point]
    const at = (t: number, k: number): Point => [
      point[0] + (next[0] - point[0]) * t,
      point[1] + (next[1] - point[1]) * t + noise(seed + i * 7 + k) * amount * Math.min(1.4, length / 100),
    ]
    return [point, at(.36, 1), at(.68, 2)]
  })
}

// 远山以两座主峰呼应 M 形折线，左侧压低给标题留出天空。
const outlines: readonly Ridge[] = [
  {
    id: 'far',
    mist: 520,
    points: [[-40, 520], [100, 480], [190, 500], [310, 440], [390, 470], [480, 432], [570, 470], [660, 420], [710, 410], [820, 250], [870, 306], [898, 298], [990, 400], [1070, 320], [1100, 326], [1230, 130], [1290, 200], [1326, 192], [1420, 290], [1470, 270], [1560, 190], [1640, 250]],
  },
  {
    id: 'mid',
    mist: 570,
    points: [[-40, 560], [70, 530], [160, 548], [270, 506], [360, 538], [450, 522], [560, 560], [660, 516], [770, 420], [826, 466], [854, 460], [940, 524], [1030, 470], [1130, 360], [1190, 414], [1220, 408], [1330, 490], [1410, 444], [1510, 370], [1580, 414], [1640, 396]],
  },
  {
    id: 'near',
    mist: 630,
    points: [[-40, 590], [90, 556], [200, 590], [320, 560], [440, 610], [560, 580], [660, 596], [790, 500], [880, 560], [910, 554], [1010, 606], [1130, 548], [1250, 470], [1340, 536], [1380, 528], [1480, 580], [1560, 540], [1640, 566]],
  },
  {
    id: 'front',
    mist: 700,
    points: [[-40, 640], [120, 612], [230, 636], [360, 608], [500, 656], [620, 640], [760, 668], [900, 624], [1020, 596], [1150, 652], [1270, 636], [1380, 660], [1500, 606], [1640, 640]],
  },
]

export const ridges = outlines.map((ridge, i) => ({ ...ridge, outline: ridge.points, points: roughen(ridge.points, i * 31, 9 - i * 1.5) }))

const fmt = ([x, y]: Point) => `${Math.round(x)} ${Math.round(y)}`
export const ridgeLine = (points: readonly Point[]) => points.map((point, i) => `${i ? 'L' : 'M'}${fmt(point)}`).join('')
export const ridgeShape = (points: readonly Point[]) => `${ridgeLine(points)}L${sceneWidth + 40} ${sceneHeight}L-40 ${sceneHeight}Z`
export const ridgeTop = (points: readonly Point[]) => Math.min(...points.map(point => point[1]))

export interface Facet { d: string; lit: boolean }

/** 从每个峰顶向下切出背光面与受光面，光源在右侧。 */
export function ridgeFacets(points: readonly Point[], depth: number): Facet[] {
  const facets: Facet[] = []
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]!
    const prev = points[i - 1]!
    const next = points[i + 1]!
    if (y >= prev[1] || y >= next[1]) continue
    const rise = Math.max(prev[1], next[1]) - y
    if (rise < 30) continue
    let left = i - 1
    while (left > 0 && points[left - 1]![1] > points[left]![1]) left--
    let right = i + 1
    while (right < points.length - 1 && points[right + 1]![1] > points[right]![1]) right++
    const drop = Math.min(depth, rise * 2.2)
    const spine: Point[] = [points[i]!, [x - drop * .07, y + drop * .3], [x - drop * .02, y + drop * .48], [x - drop * .2, y + drop]]
    const l = points[left]!
    const r = points[right]!
    const lift = (point: Point): Point => [point[0], point[1] - 16]
    const shade: Point[] = [l, ...points.slice(left + 1, i).map(lift), [x, y - 16], ...spine]
    const light: Point[] = [[x, y - 16], ...spine, r, ...points.slice(i + 1, right).reverse().map(lift)]
    facets.push({ d: `${ridgeLine(shade)}Z`, lit: false }, { d: `${ridgeLine(light)}Z`, lit: true })
  }
  return facets
}

// 固定的伪随机星点，保证每次渲染一致。
export const stars = Array.from({ length: 70 }, (_, i) => {
  const a = Math.sin(i * 127.1 + 3.7) * 43758.5453
  const b = Math.sin(i * 311.7 + 1.3) * 24634.6345
  const fx = a - Math.floor(a)
  const fy = b - Math.floor(b)
  return { x: fx * 100, y: fy * 62, r: i % 9 === 0 ? 1.5 : i % 3 === 0 ? 1.1 : .75, o: .35 + ((i * 37) % 60) / 100 }
})
