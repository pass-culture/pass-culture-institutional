import type { PortraitPageProps, Territoire } from './contrat'
import { lireFichierTerritoire, lireManifest, lireTerritoires } from './lecture'

// Seul point de contact entre les pages et la data. Assemble, ne calcule rien.

// Les fiches ne sont générées que si PORTRAITS_ENABLED=true au build.
export const portraitsActives = () =>
  process.env['PORTRAITS_ENABLED'] === 'true'

// Lu une seule fois par build ; relu à chaque requête en dev pour suivre les fixtures.
let territoires: Promise<Territoire[]> | undefined
export const chargerTerritoires = () =>
  process.env['NODE_ENV'] === 'production'
    ? (territoires ??= lireTerritoires())
    : lireTerritoires()

export async function propsFiche(slug: string): Promise<PortraitPageProps> {
  const tous = await chargerTerritoires()
  const parCode = (code: string | null) =>
    tous.find((t) => t.code === code) ?? null

  const territoire = tous.find((t) => t.slug === slug)
  if (!territoire) throw new Error(`[Portraits] Territoire inconnu : ${slug}`)
  const parent = parCode(territoire.parent)

  // Fiche département : département, région, France. Fiche région : région, France.
  const candidates = [territoire, parent, parCode('FR')].filter(
    (t): t is Territoire => t !== null
  )
  const zones = candidates.filter(
    (t, i) => candidates.findIndex((u) => u.code === t.code) === i
  )

  const [manifest, ...fichiers] = await Promise.all([
    lireManifest(),
    ...zones.map((zone) => lireFichierTerritoire(zone.code)),
  ])

  return {
    territoire,
    parent,
    zones,
    lastMonthLabel: manifest.last_month_label,
    keyFigures: manifest.key_figures,
    blocks: Object.fromEntries(fichiers.map((f) => [f.code, f.blocks])),
  }
}
