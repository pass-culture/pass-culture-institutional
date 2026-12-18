// Génère les tracés SVG des cartes des portraits de territoire, une fois pour toutes :
// le résultat (src/lib/portraits/shapes/*.json) est versionné, le site n'embarque
// aucune bibliothèque de cartes.
//
// Source : contours administratifs d'Etalab, d'après ADMIN EXPRESS de l'IGN (Licence Ouverte 2.0).
//   https://etalab-datasets.geo.data.gouv.fr/contours-administratifs/2026/geojson/regions-100m.geojson
//   https://etalab-datasets.geo.data.gouv.fr/contours-administratifs/2026/geojson/departements-100m.geojson
//
// Usage, depuis public_website :
//   node scripts/portraits/generateShapes.mjs <regions-100m.geojson> <departements-100m.geojson>
import fs from 'node:fs'
import path from 'node:path'

const [regionsFile, departmentsFile] = process.argv.slice(2)
if (!regionsFile || !departmentsFile) {
  throw new Error(
    'Usage: node scripts/portraits/generateShapes.mjs <regions-100m.geojson> <departements-100m.geojson>'
  )
}
const OUTPUT = path.join(process.cwd(), 'src/lib/portraits/shapes')
const SOURCE =
  'Contours administratifs Etalab 2026 (100 m), d’après ADMIN EXPRESS de l’IGN, Licence Ouverte 2.0'
const DROM = ['01', '02', '03', '04', '06']

// Projection Lambert-93 (EPSG:2154), celle des cartes officielles de la métropole.
// Les y sont inversés pour suivre le repère SVG (vers le bas).
const rad = (d) => (d * Math.PI) / 180
const SEMI_MAJOR_AXIS = 6378137
const FLATTENING = 1 / 298.257222101
const ECCENTRICITY = Math.sqrt(2 * FLATTENING - FLATTENING ** 2)
const m = (p) => Math.cos(p) / Math.sqrt(1 - (ECCENTRICITY * Math.sin(p)) ** 2)
const t = (p) =>
  Math.tan(Math.PI / 4 - p / 2) /
  ((1 - ECCENTRICITY * Math.sin(p)) / (1 + ECCENTRICITY * Math.sin(p))) **
    (ECCENTRICITY / 2)
const [P1, P2, P0, L0] = [rad(44), rad(49), rad(46.5), rad(3)]
const N =
  (Math.log(m(P1)) - Math.log(m(P2))) / (Math.log(t(P1)) - Math.log(t(P2)))
const SCALE_FACTOR = m(P1) / (N * t(P1) ** N)
const rho = (p) => SEMI_MAJOR_AXIS * SCALE_FACTOR * t(p) ** N
const RHO0 = rho(P0)
const lambert93 = ([lon, lat]) => {
  const r = rho(rad(lat))
  const theta = N * (rad(lon) - L0)
  return [r * Math.sin(theta), r * Math.cos(theta) - RHO0]
}

// Pour les DROM, chacun dans son encart : une projection équirectangulaire locale suffit.
const equirectangular = (latitude) => {
  const k = Math.cos(rad(latitude))
  return ([lon, lat]) => [lon * k, -lat]
}

const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8')).features

// Liste de polygones, chacun étant [contour extérieur, trous…].
const polygons = (geometry) =>
  geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates

const area = (ring) => {
  let s = 0
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    s += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1])
  }
  return s / 2
}

const segmentDistance = ([px, py], [ax, ay], [bx, by]) => {
  const dx = bx - ax
  const dy = by - ay
  const l2 = dx * dx + dy * dy
  const u =
    l2 === 0
      ? 0
      : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2))
  return Math.hypot(px - ax - u * dx, py - ay - u * dy)
}

// Douglas-Peucker, en coordonnées SVG : la tolérance est en unités du viewBox.
const simplify = (points, tolerance) => {
  if (points.length < 3) return points
  const keep = new Uint8Array(points.length)
  keep[0] = 1
  keep[points.length - 1] = 1
  const stack = [[0, points.length - 1]]
  while (stack.length) {
    const [start, end] = stack.pop()
    let max = 0
    let farthest = -1
    for (let i = start + 1; i < end; i++) {
      const d = segmentDistance(points[i], points[start], points[end])
      if (d > max) [max, farthest] = [d, i]
    }
    if (max > tolerance && farthest > 0) {
      keep[farthest] = 1
      stack.push([start, farthest], [farthest, end])
    }
  }
  return points.filter((_, i) => keep[i])
}

const isInside = ([x, y], ring) => {
  let c = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}

// Point le plus éloigné des bords (approché par grilles successives) : c'est là que
// l'étiquette tient le mieux, même pour une forme concave.
const poleOfInaccessibility = (ring) => {
  const xs = ring.map((p) => p[0])
  const ys = ring.map((p) => p[1])
  let [x0, x1, y0, y1] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...ys),
    Math.max(...ys),
  ]
  let best = [(x0 + x1) / 2, (y0 + y1) / 2]
  let maxDistance = -1
  for (let pass = 0; pass < 3; pass++) {
    const step = Math.max(x1 - x0, y1 - y0) / 24
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        if (!isInside([x, y], ring)) continue
        let d = Infinity
        for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
          d = Math.min(d, segmentDistance([x, y], ring[j], ring[i]))
        }
        if (d > maxDistance) [maxDistance, best] = [d, [x, y]]
      }
    }
    ;[x0, x1, y0, y1] = [
      best[0] - step,
      best[0] + step,
      best[1] - step,
      best[1] + step,
    ]
  }
  return best
}

const round = (v) => Math.round(v * 10) / 10

const ringToPath = (ring) => {
  const points = []
  for (const [x, y] of ring) {
    const p = [round(x), round(y)]
    const last = points[points.length - 1]
    if (!last || last[0] !== p[0] || last[1] !== p[1]) points.push(p)
  }
  return points.length < 3
    ? ''
    : `M${points.map((p) => p.join(',')).join('L')}Z`
}

/**
 * Projette des territoires et les cadre dans une boîte largeur × hauteur (unités SVG).
 * Retourne le viewBox et, pour chaque territoire, son tracé et la position de son étiquette.
 */
function drawMap(
  territories,
  { projection, width, height, margin, tolerance, minArea }
) {
  const projected = territories.map(({ code, geometry }) => ({
    code,
    polygons: polygons(geometry).map((rings) =>
      rings.map((ring) => ring.map(projection))
    ),
  }))
  const all = projected.flatMap((t) => t.polygons.map((p) => p[0])).flat()
  const xs = all.map((p) => p[0])
  const ys = all.map((p) => p[1])
  const [xMin, yMin] = [Math.min(...xs), Math.min(...ys)]
  const [l, h] = [Math.max(...xs) - xMin, Math.max(...ys) - yMin]
  const scale = Math.min((width - 2 * margin) / l, (height - 2 * margin) / h)
  const [w, svgHeight] = [
    round(l * scale + 2 * margin),
    round(h * scale + 2 * margin),
  ]
  const toSvg = ([x, y]) => [
    (x - xMin) * scale + margin,
    (y - yMin) * scale + margin,
  ]

  const zones = projected.map(({ code, polygons: polys }) => {
    const svgPolys = polys.map((rings) => rings.map((ring) => ring.map(toSvg)))
    const main = svgPolys.reduce((a, b) =>
      Math.abs(area(b[0])) > Math.abs(area(a[0])) ? b : a
    )
    const paths = svgPolys
      .filter((rings) => rings === main || Math.abs(area(rings[0])) >= minArea)
      .flatMap((rings) =>
        rings
          .filter((ring, i) => i === 0 || Math.abs(area(ring)) >= minArea)
          .map((ring) => ringToPath(simplify(ring, tolerance)))
      )
      .filter(Boolean)
    const [ex, ey] = poleOfInaccessibility(main[0])
    return { code, d: paths.join(''), labelPosition: [round(ex), round(ey)] }
  })
  return { viewBox: `0 0 ${w} ${svgHeight}`, zones }
}

const regions = read(regionsFile)
const departments = read(departmentsFile)
const mainland = regions.filter(
  (r) => !DROM.includes(r.properties.code) && r.properties.code.length === 2
)

// Sur la carte de France, les étiquettes sont trop proches pour être placées
// automatiquement : positions reprises de la maquette (en % de la largeur et de la hauteur).
const FRANCE_LABELS = {
  R11: [51.87, 25.48],
  R24: [46.29, 33.23],
  R27: [67.59, 41.22],
  R28: [35.55, 19.25],
  R32: [53.71, 11.51],
  R44: [73.09, 24.69],
  R52: [29.26, 39.42],
  R53: [15.44, 29.92],
  R75: [34.33, 60.55],
  R76: [49.44, 75.98],
  R84: [67.7, 57.36],
  R93: [76.13, 73.38],
  R94: [93.27, 91.94],
}
// Même chose pour les cartes des régions (départements), d'après les maquettes de chaque
// région : positions converties dans le cadrage ci-dessous, en % de la largeur et de la hauteur.
const REGION_LABELS = {
  R11: {
    D75: [42.7, 30.7],
    D77: [71.6, 54.4],
    D78: [19.2, 37.8],
    D91: [37.9, 63.7],
    D92: [36.7, 50.9],
    D93: [48.9, 20.6],
    D94: [48.4, 40.8],
    D95: [32.7, 10.3],
  },
  R24: {
    D18: [78.7, 72],
    D28: [43, 21.8],
    D36: [49.5, 82.9],
    D37: [21.3, 64.7],
    D41: [44.8, 51],
    D45: [74, 39.8],
  },
  R27: {
    D21: [45, 43.5],
    D25: [81.5, 54.9],
    D39: [66.2, 73.9],
    D58: [15.9, 57.1],
    D70: [73, 34.1],
    D71: [39.7, 77.7],
    D89: [17.2, 25.5],
    D90: [91, 31], // recalé à gauche : au bord, l’étiquette sortait de la carte
  },
  R28: {
    D14: [42.4, 51.4],
    D27: [78, 50.6],
    D50: [17, 52.3],
    D61: [55.2, 76.1],
    D76: [78.8, 22.6],
  },
  R32: {
    D02: [75.3, 67.6],
    D59: [63.6, 28.8],
    D60: [36.6, 74.2],
    D62: [31.9, 26.9],
    D80: [31.5, 50.3],
  },
  R44: {
    D08: [26.2, 20.5],
    D10: [16.5, 67.5],
    D51: [18.1, 44.3],
    D52: [38.1, 74.4],
    D54: [57.1, 50.6],
    D55: [41.3, 42.4],
    D57: [67.3, 41.2],
    D67: [85.5, 54.3],
    D68: [79.7, 83.4],
    D88: [61.6, 71.3],
  },
  R52: {
    D44: [25.8, 52.2],
    D49: [57.5, 51],
    D53: [54.7, 18.7],
    D72: [79.6, 25.2],
    D85: [36.8, 81.8],
  },
  R53: {
    D22: [54.7, 27.6],
    D29: [26, 38.6],
    D35: [84.4, 45.4],
    D56: [56.2, 63.6],
  },
  R75: {
    D16: [45.4, 36.9],
    D17: [24.5, 30.1],
    D19: [82.6, 40.9],
    D23: [85.7, 23.3],
    D24: [57.4, 47.7],
    D33: [28.1, 53.4],
    D40: [23.5, 72.6],
    D47: [51.1, 63.6],
    D64: [24, 88.5],
    D79: [33.8, 18],
    D86: [51.1, 11.2],
    D87: [70.2, 30.1],
  },
  R76: {
    D09: [35.7, 77.7],
    D11: [53, 71.2],
    D12: [58, 28.8],
    D30: [86.6, 39.1],
    D31: [29.4, 62],
    D32: [15.7, 49.9],
    D34: [71.1, 54],
    D46: [37.6, 16.3],
    D48: [73.6, 20],
    D65: [12.5, 73], // recalé à droite, pour la même raison
    D66: [55, 89.3],
    D81: [48.3, 46.6],
    D82: [31.4, 35.7],
  },
  R84: {
    D01: [64, 26.7],
    D03: [22.4, 16],
    D07: [44.4, 75.7],
    D15: [12.5, 64.8],
    D26: [62.2, 78.4],
    D38: [68.3, 57.1],
    D42: [41.7, 42],
    D43: [34.3, 62.1],
    D63: [21.1, 40.3],
    D69: [50.3, 33.3],
    D73: [85, 49.3],
    D74: [84.7, 29.1],
  },
  R93: {
    D04: [58.8, 45.3],
    D05: [58.3, 22.2],
    D06: [82.3, 57.7],
    D13: [25, 73.5],
    D83: [57.7, 78],
    D84: [26.7, 52.8],
  },
  R94: {
    D2A: [43.6, 69.4],
    D2B: [64.5, 37.5],
  },
}
const placeLabels = (target, positions) => {
  const [, , width, height] = target.viewBox.split(' ').map(Number)
  return {
    ...target,
    zones: target.zones.map((zone) => {
      const position = positions[zone.code]
      if (!position) return zone
      const [x, y] = position
      return {
        ...zone,
        labelPosition: [round((x / 100) * width), round((y / 100) * height)],
      }
    }),
  }
}

const france = {
  source: SOURCE,
  mainland: placeLabels(
    drawMap(
      mainland.map((r) => ({
        code: `R${r.properties.code}`,
        geometry: r.geometry,
      })),
      {
        projection: lambert93,
        width: 1000,
        height: 1000,
        margin: 8,
        tolerance: 0.8,
        minArea: 8,
      }
    ),
    FRANCE_LABELS
  ),
  overseas: DROM.map((code) => {
    const region = regions.find((r) => r.properties.code === code)
    const lats = polygons(region.geometry).flatMap((p) => p[0].map((c) => c[1]))
    const latitude = (Math.min(...lats) + Math.max(...lats)) / 2
    return drawMap([{ code: `R${code}`, geometry: region.geometry }], {
      projection: equirectangular(latitude),
      width: 120,
      height: 90,
      margin: 4,
      tolerance: 0.25,
      minArea: 0.6,
    })
  }),
}

const regionMaps = Object.fromEntries(
  mainland.map((r) => {
    const code = `R${r.properties.code}`
    const regionMap = drawMap(
      departments
        .filter((d) => d.properties.region === r.properties.code)
        .map((d) => ({ code: `D${d.properties.code}`, geometry: d.geometry })),
      {
        projection: lambert93,
        width: 1000,
        height: 1000,
        margin: 8,
        tolerance: 0.8,
        minArea: 8,
      }
    )
    return [code, placeLabels(regionMap, REGION_LABELS[code] ?? {})]
  })
)

fs.mkdirSync(OUTPUT, { recursive: true })
const write = (name, content) => {
  const file = path.join(OUTPUT, name)
  fs.writeFileSync(file, JSON.stringify(content) + '\n')
  process.stdout.write(
    `${file}: ${(fs.statSync(file).size / 1024).toFixed(0)} KB\n`
  )
}
write('france.json', france)
write('regions.json', { source: SOURCE, regions: regionMaps })
