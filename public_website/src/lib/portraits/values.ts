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

// Miroir de x-unit (portraits.schema.json) tant que le site n'a pas sa copie du schéma.
function fieldUnit(field: string): Unit {
  if (field.startsWith('share_')) return 'percent'
  if (field.includes('amount')) return 'euro'
  return 'count'
}

const PERCENT_SERIES_BLOCKS: (keyof Blocks)[] = [
  'beneficiary_coverage',
  'institution_activity',
]

function seriesUnit(block: keyof Blocks, code: string): Unit {
  return PERCENT_SERIES_BLOCKS.includes(block) ? 'percent' : fieldUnit(code)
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
    unit: seriesUnit(blockName, seriesCode),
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

// « 2026-01 » → « janv. 26 » (axe) ou « janvier 2026 » (tableau)
export function monthLabel(month: string, shape: 'short' | 'long'): string {
  const [year = '', monthNumber = '1'] = month.split('-')
  const index = Number(monthNumber) - 1
  return shape === 'short'
    ? `${SHORT_MONTHS[index]} ${year.slice(2)}`
    : `${MONTHS[index]} ${year}`
}
