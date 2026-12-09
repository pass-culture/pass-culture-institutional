import { readFile } from 'fs/promises'
import path from 'path'

import type { FichierTerritoire, Manifest, Territoire } from './contrat'

// Lit les fichiers livrés par la data. Utilisé seulement au build (getStaticPaths/Props).
// PORTRAITS_DATA_DIR pointe vers la copie de la période ; sans lui, les fichiers d'exemple.
const VERSION_MAJEURE = '1'

const dossier = () =>
  process.env['PORTRAITS_DATA_DIR'] ??
  path.join(process.cwd(), 'src/lib/portraits/fixtures')

async function lireJson(fichier: string): Promise<unknown> {
  const chemin = path.join(dossier(), fichier)
  try {
    return JSON.parse(await readFile(chemin, 'utf-8'))
  } catch (error) {
    throw new Error(`[Portraits] Lecture impossible de ${chemin} : ${error}`)
  }
}

function verifierVersion(fichier: string, version: unknown) {
  if (
    typeof version !== 'string' ||
    version.split('.')[0] !== VERSION_MAJEURE
  ) {
    throw new Error(
      `[Portraits] ${fichier} : schema_version ${String(version)} non pris en charge (attendu ${VERSION_MAJEURE}.x.x)`
    )
  }
}

// Contrôle minimal en attendant que le site reçoive sa copie de portraits.schema.json.
export async function lireTerritoires(): Promise<Territoire[]> {
  const territoires = await lireJson('territoires.json')
  if (!Array.isArray(territoires) || territoires.length === 0) {
    throw new Error('[Portraits] territoires.json doit être une liste non vide')
  }
  return territoires as Territoire[]
}

export async function lireManifest(): Promise<Manifest> {
  const manifest = (await lireJson('manifest.json')) as Manifest
  verifierVersion('manifest.json', manifest.schema_version)
  return manifest
}

export async function lireFichierTerritoire(
  code: string
): Promise<FichierTerritoire> {
  const fichier = `territories/${code}.json`
  const contenu = (await lireJson(fichier)) as FichierTerritoire
  verifierVersion(fichier, contenu.schema_version)
  if (contenu.code !== code || typeof contenu.blocks !== 'object') {
    throw new Error(`[Portraits] ${fichier} : code ou blocks invalides`)
  }
  return contenu
}
