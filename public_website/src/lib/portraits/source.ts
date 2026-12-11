import type {
  PortraitPageProps,
  PortraitsHomeProps,
  Territory,
} from './contract'
import { franceShapes, headerMap } from './maps'
import { readManifest, readTerritories, readTerritoryFile } from './reader'

// Seul point de contact entre les pages et la data. Assemble, ne calcule rien.

// Les fiches ne sont générées que si PORTRAITS_ENABLED=true au build.
export const portraitsEnabled = () =>
  process.env['PORTRAITS_ENABLED'] === 'true'

// Lu une seule fois par build ; relu à chaque requête en dev pour suivre les fixtures.
let territories: Promise<Territory[]> | undefined
export const loadTerritories = () =>
  process.env['NODE_ENV'] === 'production'
    ? (territories ??= readTerritories())
    : readTerritories()

export async function portraitProps(slug: string): Promise<PortraitPageProps> {
  const all = await loadTerritories()
  const byCode = (code: string | null) =>
    all.find((t) => t.code === code) ?? null

  const territory = all.find((t) => t.slug === slug)
  if (!territory) throw new Error(`[Portraits] Unknown territory: ${slug}`)
  const parent = byCode(territory.parent)

  // Fiche département : département, région, France. Fiche région : région, France.
  const candidates = [territory, parent, byCode('FR')].filter(
    (t): t is Territory => t !== null
  )
  const zones = candidates.filter(
    (t, i) => candidates.findIndex((u) => u.code === t.code) === i
  )

  const [manifest, ...files] = await Promise.all([
    readManifest(),
    ...zones.map((zone) => readTerritoryFile(zone.code)),
  ])

  return {
    territory,
    parent,
    zones,
    lastMonthLabel: manifest.last_month_label,
    keyFigures: manifest.key_figures,
    blocks: Object.fromEntries(files.map((f) => [f.code, f.blocks])),
    map: headerMap(territory, all),
  }
}

export async function homeProps(): Promise<PortraitsHomeProps> {
  const all = await loadTerritories()
  const france = all.find((t) => t.level === 'country')
  if (!france)
    throw new Error('[Portraits] France is missing from territoires.json')

  const [manifest, file] = await Promise.all([
    readManifest(),
    readTerritoryFile(france.code),
  ])
  return {
    france,
    territories: all.filter((t) => france.children.includes(t.code)),
    figures: manifest.home_key_figures,
    blocks: file.blocks,
    map: franceShapes(),
  }
}
