import type { Code, Territory } from './contract'
import france from './shapes/france.json'
import regions from './shapes/regions.json'

// Tracés générés par scripts/portraits/generateShapes.mjs. Ce module n'est lu qu'au build
// (getStaticProps) : chaque page n'embarque que la carte qu'elle affiche.

interface MapZone {
  code: Code
  d: string
  labelPosition: [x: number, y: number]
}
export interface MapShape {
  viewBox: string
  zones: MapZone[]
}
export interface FranceShapes {
  mainland: MapShape
  overseas: MapShape[]
}

// Carte de l'en-tête d'une fiche : la France pour le bilan national, la région
// (ses départements) pour une fiche région ou département.
export type HeaderMap =
  | { kind: 'france'; shapes: FranceShapes; territories: Territory[] }
  | {
      kind: 'region'
      shapes: MapShape
      territories: Territory[]
      current: Code | null // le département de la fiche, mis en avant
    }

// Les JSON viennent du script : leurs etiquette sont des couples, même si TS y voit des number[].
const regionShapes = regions.regions as unknown as Partial<
  Record<Code, MapShape>
>

export function franceShapes(): FranceShapes {
  const { mainland, overseas } = france as unknown as FranceShapes
  return { mainland, overseas }
}

// Pas de carte pour les DROM et les COM : leur fiche n'a pas de découpage à montrer.
export function headerMap(
  territory: Territory,
  all: Territory[]
): HeaderMap | null {
  const childrenOf = (parent: Territory) =>
    all.filter((t) => parent.children.includes(t.code))

  if (territory.level === 'country')
    return {
      kind: 'france',
      shapes: franceShapes(),
      territories: childrenOf(territory),
    }

  const region =
    territory.level === 'department'
      ? all.find((t) => t.code === territory.parent)
      : territory.level === 'region'
        ? territory
        : undefined
  const shapes = region && regionShapes[region.code]
  if (!region || !shapes) return null
  return {
    kind: 'region',
    shapes,
    territories: childrenOf(region),
    current: territory.level === 'department' ? territory.code : null,
  }
}
