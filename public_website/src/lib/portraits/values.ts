import type { Blocks, KeyFigure, SecretStatus, Series, Value } from './contract'

// Lecture et mise en forme des valeurs. Aucun calcul : seulement l'affichage.

export type Unit = 'count' | 'euro' | 'percent'

export type DisplayedValue = {
  value: Value
  status: 'ok' | SecretStatus
  unit: Unit
}

type GenericBlock = {
  secret_status?: SecretStatus
  field_status?: Record<string, SecretStatus>
  series?: Series[]
} & Record<string, unknown>

// Miroir des x-unit de observatory.schema.json : share_* en %, montants en euros.
function fieldUnit(field: string): Unit {
  if (field.startsWith('share_')) return 'percent'
  if (field.includes('amount')) return 'euro'
  return 'count'
}

const SERIES_UNITS: Partial<Record<keyof Blocks, Unit>> = {
  beneficiary_coverage: 'percent',
  diversity_amount: 'euro',
  institution_activity: 'percent',
}

function statusOf(
  block: GenericBlock,
  field: string,
  value: Value
): DisplayedValue['status'] {
  if (value !== null) return 'ok'
  return block.field_status?.[field] ?? block.secret_status ?? 'not_available'
}

export function readField(
  blocks: Blocks,
  blockName: keyof Blocks,
  field: string
): DisplayedValue {
  const block = blocks[blockName] as GenericBlock
  const raw = block[field]
  const value = typeof raw === 'number' ? raw : null
  return {
    value,
    status: statusOf(block, field, value),
    unit: fieldUnit(field),
  }
}

// Dernière valeur d'une série (last_value), sans relire les points.
export function readLastValue(
  blocks: Blocks,
  blockName: keyof Blocks,
  seriesCode: string
): DisplayedValue {
  const block = blocks[blockName] as GenericBlock
  const match = block.series?.find((s) => s.code === seriesCode)
  const value = match?.last_value ?? null
  return {
    value,
    status: statusOf(block, seriesCode, value),
    unit: SERIES_UNITS[blockName] ?? 'count',
  }
}

export function readKeyFigure(
  blocks: Blocks,
  figure: KeyFigure
): DisplayedValue {
  if (!figure.series) return readField(blocks, figure.block, figure.field)
  return readLastValue(blocks, figure.block, figure.series)
}

const INTEGER = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })
const DECIMAL = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })
const NARROW_NBSP = '\u202f' // espace fine insécable
const NBSP = '\u00a0' // « 4ᵉ trimestre » ne se coupe pas après l'ordinal

// Forme courte des tuiles et chiffres clés : 2,5 M · 75 k · 26 902 · 79 % · 291 € · 66,1 M€
// thousandsThreshold : à partir de quelle valeur on écrit « k » (le centre d'un anneau abrège dès 10 000).
export function formatShort(
  value: number,
  unit: Unit,
  thousandsThreshold = 50_000
): string {
  if (unit === 'percent') return `${INTEGER.format(value)}${NARROW_NBSP}%`
  const abbreviated =
    value >= 1_000_000
      ? `${DECIMAL.format(value / 1_000_000)}${NARROW_NBSP}M`
      : value >= thousandsThreshold
        ? `${INTEGER.format(value / 1000)}${NARROW_NBSP}k`
        : null
  if (unit === 'euro')
    return abbreviated
      ? `${abbreviated}€`
      : `${INTEGER.format(value)}${NARROW_NBSP}€`
  return abbreviated ?? INTEGER.format(value)
}

// Forme complète des tableaux et phrases : 75 045 · 81,4 % · 291 €
export function formatFull(value: number, unit: Unit): string {
  const formatted = (unit === 'count' ? INTEGER : DECIMAL).format(value)
  if (unit === 'percent') return `${formatted}${NARROW_NBSP}%`
  if (unit === 'euro') return `${formatted}${NARROW_NBSP}€`
  return formatted
}

const SHORT_MONTHS = [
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
const MONTHS = [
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

// Les montants à l'expiration sont livrés par trimestre (« 2026-Q4 »), le reste par mois.
export const isQuarter = (period: string) => /^\d{4}-Q[1-4]$/.test(period)
const isMonth = (period: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(period)

function nextPeriod(period: string): string {
  const [year = '', part = ''] = period.split('-')
  if (isQuarter(period)) {
    const quarter = Number(part.slice(1))
    return quarter === 4 ? `${Number(year) + 1}-Q1` : `${year}-Q${quarter + 1}`
  }
  const month = Number(part)
  return month === 12
    ? `${Number(year) + 1}-01`
    : `${year}-${String(month + 1).padStart(2, '0')}`
}

// Toutes les périodes de la première à la dernière livrée. La data omet une période
// sans valeur (aucun crédit expiré ce trimestre-là) : elle garde quand même sa place
// sur l'axe, et la courbe s'y interrompt.
export function periodRange(periods: string[]): string[] {
  const sorted = Array.from(new Set(periods)).sort()
  const first = sorted[0]
  const last = sorted[sorted.length - 1]
  if (!first || !last) return []
  if (!sorted.every(isMonth) && !sorted.every(isQuarter)) return sorted
  const range = [first]
  let period = first
  while (period < last) {
    period = nextPeriod(period)
    range.push(period)
  }
  return range
}

// L'année scolaire va de septembre à août : « 2025-10 » en est le deuxième mois, « 10 ».
export const SCHOOL_MONTHS = [
  '09',
  '10',
  '11',
  '12',
  '01',
  '02',
  '03',
  '04',
  '05',
  '06',
  '07',
  '08',
]

// « 10 » → « oct. » (axe) ou « octobre » (tableau)
export function monthName(month: string, shape: 'short' | 'long'): string {
  const names = shape === 'short' ? SHORT_MONTHS : MONTHS
  return names[Number(month) - 1] ?? month
}

// « 2026-01 » → « janv. 26 » (axe) ou « janvier 2026 » (tableau)
// « 2026-Q4 » → « T4 26 » (axe) ou « 4ᵉ trimestre 2026 » (tableau)
export function periodLabel(period: string, shape: 'short' | 'long'): string {
  const [year = '', part = '1'] = period.split('-')
  if (isQuarter(period)) {
    const quarter = Number(part.slice(1))
    return shape === 'short'
      ? `T${quarter} ${year.slice(2)}`
      : `${quarter}${quarter === 1 ? 'ᵉʳ' : 'ᵉ'}${NBSP}trimestre ${year}`
  }
  const index = Number(part) - 1
  return shape === 'short'
    ? `${SHORT_MONTHS[index]} ${year.slice(2)}`
    : `${MONTHS[index]} ${year}`
}
