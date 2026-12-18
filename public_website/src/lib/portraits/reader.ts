import { readFile } from 'fs/promises'
import path from 'path'

import type { Manifest, Territory, TerritoryFile } from './contract'

// Lit les fichiers livrés par la data. Utilisé seulement au build (getStaticPaths/Props).
// PORTRAITS_DATA_DIR pointe vers la copie de la période ; sans lui, les fichiers d'exemple.
const MAJOR_VERSION = '1'

const dir = () =>
  process.env['PORTRAITS_DATA_DIR'] ??
  path.join(process.cwd(), 'src/lib/portraits/fixtures')

async function readJson(file: string): Promise<unknown> {
  const filePath = path.join(dir(), file)
  try {
    return JSON.parse(await readFile(filePath, 'utf-8'))
  } catch (error) {
    throw new Error(`[Portraits] Cannot read ${filePath}: ${error}`)
  }
}

function checkVersion(file: string, version: unknown) {
  if (typeof version !== 'string' || version.split('.')[0] !== MAJOR_VERSION) {
    throw new Error(
      `[Portraits] ${file}: unsupported schema_version ${String(version)} (expected ${MAJOR_VERSION}.x.x)`
    )
  }
}

// Contrôle minimal : le job de la data valide déjà chaque fichier contre observatory.schema.json.
export async function readTerritories(): Promise<Territory[]> {
  const territories = await readJson('territories.json')
  if (!Array.isArray(territories) || territories.length === 0) {
    throw new Error('[Portraits] territories.json must be a non-empty list')
  }
  return territories as Territory[]
}

export async function readManifest(): Promise<Manifest> {
  const manifest = (await readJson('manifest.json')) as Manifest
  checkVersion('manifest.json', manifest.schema_version)
  return manifest
}

export async function readTerritoryFile(code: string): Promise<TerritoryFile> {
  const file = `territories/${code}.json`
  const content = (await readJson(file)) as TerritoryFile
  checkVersion(file, content.schema_version)
  if (content.code !== code || typeof content.blocks !== 'object') {
    throw new Error(`[Portraits] ${file}: invalid code or blocks`)
  }
  return content
}
