// Génère un jeu de données de démonstration pour les 116 fiches (France, 13 régions,
// 5 DROM, COM, 96 départements), dérivé des fixtures de test (FR, R84, D69).
// Les valeurs sont inventées : ce jeu sert seulement à naviguer en local.
//
// Usage, depuis public_website : `yarn dev:portraits` génère le jeu puis lance le site avec.
// Les deux étapes à la main :
//   node scripts/portraits/generateDemoData.mjs .portraits-demo
//   PORTRAITS_ENABLED=true PORTRAITS_DATA_DIR=.portraits-demo yarn dev
import fs from 'node:fs'
import path from 'node:path'

const output = process.argv[2]
if (!output) {
  throw new Error('Usage: node scripts/portraits/generateDemoData.mjs <dir>')
}
const FIXTURES = path.join(process.cwd(), 'src/lib/portraits/fixtures')
const read = (file) =>
  JSON.parse(fs.readFileSync(path.join(FIXTURES, file), 'utf8'))

const REGIONS = [
  ['11', 'Île-de-France', 'en Île-de-France', 1.6],
  ['24', 'Centre-Val de Loire', 'en Centre-Val de Loire', 0.32],
  ['27', 'Bourgogne-Franche-Comté', 'en Bourgogne-Franche-Comté', 0.34],
  ['28', 'Normandie', 'en Normandie', 0.4],
  ['32', 'Hauts-de-France', 'dans les Hauts-de-France', 0.75],
  ['44', 'Grand Est', 'dans le Grand Est', 0.68],
  ['52', 'Pays de la Loire', 'dans les Pays de la Loire', 0.48],
  ['53', 'Bretagne', 'en Bretagne', 0.42],
  ['75', 'Nouvelle-Aquitaine', 'en Nouvelle-Aquitaine', 0.74],
  ['76', 'Occitanie', 'en Occitanie', 0.73],
  ['84', 'Auvergne-Rhône-Alpes', 'en Auvergne-Rhône-Alpes', 1],
  ['93', 'Provence-Alpes-Côte d’Azur', 'en Provence-Alpes-Côte d’Azur', 0.62],
  ['94', 'Corse', 'en Corse', 0.04],
]
const DROM = [
  ['01', 'Guadeloupe', 'en Guadeloupe', 0.05],
  ['02', 'Martinique', 'en Martinique', 0.04],
  ['03', 'Guyane', 'en Guyane', 0.04],
  ['04', 'La Réunion', 'à La Réunion', 0.12],
  ['06', 'Mayotte', 'à Mayotte', 0.04],
]
// code|libellé|région|libellé avec préposition
const DEPARTMENTS = `01|Ain|84|dans l’Ain
02|Aisne|32|dans l’Aisne
03|Allier|84|dans l’Allier
04|Alpes-de-Haute-Provence|93|dans les Alpes-de-Haute-Provence
05|Hautes-Alpes|93|dans les Hautes-Alpes
06|Alpes-Maritimes|93|dans les Alpes-Maritimes
07|Ardèche|84|en Ardèche
08|Ardennes|44|dans les Ardennes
09|Ariège|76|en Ariège
10|Aube|44|dans l’Aube
11|Aude|76|dans l’Aude
12|Aveyron|76|en Aveyron
13|Bouches-du-Rhône|93|dans les Bouches-du-Rhône
14|Calvados|28|dans le Calvados
15|Cantal|84|dans le Cantal
16|Charente|75|en Charente
17|Charente-Maritime|75|en Charente-Maritime
18|Cher|24|dans le Cher
19|Corrèze|75|en Corrèze
21|Côte-d’Or|27|en Côte-d’Or
22|Côtes-d’Armor|53|dans les Côtes-d’Armor
23|Creuse|75|dans la Creuse
24|Dordogne|75|en Dordogne
25|Doubs|27|dans le Doubs
26|Drôme|84|dans la Drôme
27|Eure|28|dans l’Eure
28|Eure-et-Loir|24|en Eure-et-Loir
29|Finistère|53|dans le Finistère
2A|Corse-du-Sud|94|en Corse-du-Sud
2B|Haute-Corse|94|en Haute-Corse
30|Gard|76|dans le Gard
31|Haute-Garonne|76|en Haute-Garonne
32|Gers|76|dans le Gers
33|Gironde|75|en Gironde
34|Hérault|76|dans l’Hérault
35|Ille-et-Vilaine|53|en Ille-et-Vilaine
36|Indre|24|dans l’Indre
37|Indre-et-Loire|24|en Indre-et-Loire
38|Isère|84|en Isère
39|Jura|27|dans le Jura
40|Landes|75|dans les Landes
41|Loir-et-Cher|24|en Loir-et-Cher
42|Loire|84|dans la Loire
43|Haute-Loire|84|en Haute-Loire
44|Loire-Atlantique|52|en Loire-Atlantique
45|Loiret|24|dans le Loiret
46|Lot|76|dans le Lot
47|Lot-et-Garonne|75|en Lot-et-Garonne
48|Lozère|76|en Lozère
49|Maine-et-Loire|52|en Maine-et-Loire
50|Manche|28|dans la Manche
51|Marne|44|dans la Marne
52|Haute-Marne|44|en Haute-Marne
53|Mayenne|52|en Mayenne
54|Meurthe-et-Moselle|44|en Meurthe-et-Moselle
55|Meuse|44|dans la Meuse
56|Morbihan|53|dans le Morbihan
57|Moselle|44|en Moselle
58|Nièvre|27|dans la Nièvre
59|Nord|32|dans le Nord
60|Oise|32|dans l’Oise
61|Orne|28|dans l’Orne
62|Pas-de-Calais|32|dans le Pas-de-Calais
63|Puy-de-Dôme|84|dans le Puy-de-Dôme
64|Pyrénées-Atlantiques|75|dans les Pyrénées-Atlantiques
65|Hautes-Pyrénées|76|dans les Hautes-Pyrénées
66|Pyrénées-Orientales|76|dans les Pyrénées-Orientales
67|Bas-Rhin|44|dans le Bas-Rhin
68|Haut-Rhin|44|dans le Haut-Rhin
69|Rhône|84|dans le Rhône
70|Haute-Saône|27|en Haute-Saône
71|Saône-et-Loire|27|en Saône-et-Loire
72|Sarthe|52|dans la Sarthe
73|Savoie|84|en Savoie
74|Haute-Savoie|84|en Haute-Savoie
75|Paris|11|à Paris
76|Seine-Maritime|28|en Seine-Maritime
77|Seine-et-Marne|11|en Seine-et-Marne
78|Yvelines|11|dans les Yvelines
79|Deux-Sèvres|75|dans les Deux-Sèvres
80|Somme|32|dans la Somme
81|Tarn|76|dans le Tarn
82|Tarn-et-Garonne|76|dans le Tarn-et-Garonne
83|Var|93|dans le Var
84|Vaucluse|93|dans le Vaucluse
85|Vendée|52|en Vendée
86|Vienne|75|dans la Vienne
87|Haute-Vienne|75|en Haute-Vienne
88|Vosges|44|dans les Vosges
89|Yonne|27|dans l’Yonne
90|Territoire de Belfort|27|dans le Territoire de Belfort
91|Essonne|11|dans l’Essonne
92|Hauts-de-Seine|11|dans les Hauts-de-Seine
93|Seine-Saint-Denis|11|en Seine-Saint-Denis
94|Val-de-Marne|11|dans le Val-de-Marne
95|Val-d’Oise|11|dans le Val-d’Oise`
  .split('\n')
  .map((row) => row.split('|'))

const slug = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

// Tirage pseudo-aléatoire reproductible, propre à chaque territoire.
const seededRandom = (seed) => {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

// Mêmes règles d'unités que le site (values.ts) : share_ en %, amount en €, sinon effectif ;
// les séries suivent l'unité de leur bloc.
const SERIES_UNITS = {
  beneficiary_coverage: 'percent',
  diversity_amount: 'euro',
  institution_activity: 'percent',
}
const derive = (file, code, k) => {
  const random = seededRandom(code)
  const jitter = (amplitude) => (random() - 0.5) * 2 * amplitude
  const percent = (v) =>
    Math.min(100, Math.max(0, Math.round((v + jitter(4)) * 10) / 10))
  const vary = (field, v) => {
    if (v === null) return null
    if (field.startsWith('share')) return Math.round(percent(v))
    if (field.includes('amount') && !field.startsWith('total'))
      return Math.round(v * (1 + jitter(0.05)))
    return Math.max(0, Math.round(v * k))
  }
  const blocks = {}
  for (const [name, block] of Object.entries(file.blocks)) {
    const copy = {}
    for (const [field, v] of Object.entries(block)) {
      if (typeof v === 'number' || v === null) copy[field] = vary(field, v)
      else if (field === 'breakdown')
        copy.breakdown = v.map((l) => ({
          ...l,
          value: vary('value', l.value),
        }))
      else if (field === 'series')
        copy.series = v.map((s) => {
          const inPercent = SERIES_UNITS[name] === 'percent'
          const inEuros = SERIES_UNITS[name] === 'euro'
          const factor = inEuros ? 1 + jitter(0.05) : k
          const points = s.points.map(([period, p]) => [
            period,
            p === null ? null : inPercent ? percent(p) : Math.round(p * factor),
          ])
          return { ...s, points, last_value: points[points.length - 1][1] }
        })
      else copy[field] = v
    }
    blocks[name] = copy
  }
  return { ...file, code, blocks }
}

const territory = (code, level, label, label_in, parent, children = []) => ({
  code,
  level,
  slug: slug(label),
  label,
  label_in,
  parent,
  children,
  insee_code: /^[RD]/.test(code) ? code.slice(1) : null,
})

const departments = DEPARTMENTS.map(([c, label, region, labelIn]) =>
  territory(`D${c}`, 'department', label, labelIn, `R${region}`)
)
const territories = [
  territory('FR', 'country', 'France', 'en France', null, [
    ...REGIONS.map(([c]) => `R${c}`),
    ...DROM.map(([c]) => `R${c}`),
    'COM',
  ]),
  ...REGIONS.map(([c, label, labelIn]) =>
    territory(
      `R${c}`,
      'region',
      label,
      labelIn,
      'FR',
      departments.filter((d) => d.parent === `R${c}`).map((d) => d.code)
    )
  ),
  ...DROM.map(([c, label, labelIn]) =>
    territory(`R${c}`, 'drom', label, labelIn, 'FR')
  ),
  territory(
    'COM',
    'com',
    'Collectivités d’outre-mer',
    'dans les collectivités d’outre-mer',
    'FR'
  ),
  ...departments,
]

const base = Object.fromEntries(
  ['FR', 'R84', 'D69'].map((c) => [c, read(`territories/${c}.json`)])
)
const factors = Object.fromEntries(
  [...REGIONS, ...DROM].map(([c, , , k]) => [`R${c}`, k])
)
const file = (t) => {
  if (base[t.code]) return base[t.code]
  if (t.level === 'com') return derive(base.R84, t.code, 0.006)
  if (t.level === 'department')
    return derive(base.D69, t.code, 0.12 + seededRandom(t.code)() * 1.2)
  return derive(base.R84, t.code, factors[t.code])
}

fs.mkdirSync(path.join(output, 'territories'), { recursive: true })
const write = (name, content) =>
  fs.writeFileSync(
    path.join(output, name),
    JSON.stringify(content, null, 2) + '\n'
  )
write('territories.json', territories)
write('manifest.json', read('manifest.json'))
for (const t of territories) write(`territories/${t.code}.json`, file(t))
process.stdout.write(`${territories.length} territories written to ${output}\n`)
