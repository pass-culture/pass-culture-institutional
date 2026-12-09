import type { Blocks, ChiffreCle, SecretStatus, Serie, Valeur } from './contrat'

// Lecture et mise en forme des valeurs. Aucun calcul : seulement l'affichage.

export type Unite = 'count' | 'euro' | 'percent'

export type ValeurAffichee = {
  valeur: Valeur
  statut: 'ok' | SecretStatus
  unite: Unite
}

type BlocGenerique = {
  secret_status?: SecretStatus
  field_status?: Record<string, SecretStatus>
  series?: Serie[]
} & Record<string, unknown>

// Miroir de x-unit (portraits.schema.json) tant que le site n'a pas sa copie du schéma.
function uniteChamp(champ: string): Unite {
  if (champ.startsWith('share_')) return 'percent'
  if (champ.includes('amount')) return 'euro'
  return 'count'
}

const BLOCS_SERIES_EN_POURCENTAGE: (keyof Blocks)[] = [
  'beneficiary_coverage',
  'institution_activity',
]

function uniteSerie(bloc: keyof Blocks, code: string): Unite {
  return BLOCS_SERIES_EN_POURCENTAGE.includes(bloc)
    ? 'percent'
    : uniteChamp(code)
}

function statutDe(
  bloc: BlocGenerique,
  champ: string,
  valeur: Valeur
): ValeurAffichee['statut'] {
  if (valeur !== null) return 'ok'
  return bloc.field_status?.[champ] ?? bloc.secret_status ?? 'not_available'
}

export function lireChamp(
  blocks: Blocks,
  nomBloc: keyof Blocks,
  champ: string
): ValeurAffichee {
  const bloc = blocks[nomBloc] as BlocGenerique
  const brut = bloc[champ]
  const valeur = typeof brut === 'number' ? brut : null
  return {
    valeur,
    statut: statutDe(bloc, champ, valeur),
    unite: uniteChamp(champ),
  }
}

export function lireChiffreCle(
  blocks: Blocks,
  chiffre: ChiffreCle
): ValeurAffichee {
  if (!chiffre.series) return lireChamp(blocks, chiffre.block, chiffre.field)

  const bloc = blocks[chiffre.block] as BlocGenerique
  const serie = bloc.series?.find((s) => s.code === chiffre.series)
  const valeur = serie?.last_value ?? null
  return {
    valeur,
    statut: statutDe(bloc, chiffre.series, valeur),
    unite: uniteSerie(chiffre.block, chiffre.series),
  }
}

const NOMBRE = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })
const DECIMAL = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })
const ESPACE = '\u202f' // espace fine insécable

// Forme courte des tuiles et chiffres clés : 2,5 M · 75 k · 26 902 · 79 % · 291 €
export function formaterCourt(valeur: number, unite: Unite): string {
  if (unite === 'percent') return `${NOMBRE.format(valeur)}${ESPACE}%`
  if (unite === 'euro') return `${NOMBRE.format(valeur)}${ESPACE}€`
  if (valeur >= 1_000_000)
    return `${DECIMAL.format(valeur / 1_000_000)}${ESPACE}M`
  if (valeur >= 50_000) return `${NOMBRE.format(valeur / 1000)}${ESPACE}k`
  return NOMBRE.format(valeur)
}

// Forme complète des tableaux et phrases : 75 045 · 81,4 % · 291 €
export function formaterComplet(valeur: number, unite: Unite): string {
  const nombre = (unite === 'count' ? NOMBRE : DECIMAL).format(valeur)
  if (unite === 'percent') return `${nombre}${ESPACE}%`
  if (unite === 'euro') return `${nombre}${ESPACE}€`
  return nombre
}

const MOIS_COURTS = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
]
const MOIS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
]

// « 2026-01 » → « janv. 26 » (axe) ou « janvier 2026 » (tableau)
export function libelleMois(mois: string, forme: 'court' | 'long'): string {
  const [annee = '', numero = '1'] = mois.split('-')
  const index = Number(numero) - 1
  return forme === 'court'
    ? `${MOIS_COURTS[index]} ${annee.slice(2)}`
    : `${MOIS[index]} ${annee}`
}
