import { describe, expect, it } from 'vitest'

import { portraitProps } from '@/lib/portraits/source'
import { introSentence } from '@/lib/portraits/texts'
import {
  formatFull,
  formatShort,
  periodLabel,
  periodRange,
  readField,
  readKeyFigure,
} from '@/lib/portraits/values'

const NARROW_NBSP = ' '

describe('portraitProps', () => {
  it('gathers the department, its region and France', async () => {
    const props = await portraitProps('rhone')

    expect(props.territory.code).toBe('D69')
    expect(props.parent?.code).toBe('R84')
    expect(props.zones.map((z) => z.code)).toEqual(['D69', 'R84', 'FR'])
    expect(Object.keys(props.blocks)).toEqual(['D69', 'R84', 'FR'])
    expect(props.lastMonthLabel).toBe('fin décembre 2026')
    expect(props.keyFigures).toHaveLength(6)
  })

  it('keeps only France for the national portrait', async () => {
    const props = await portraitProps('france')

    expect(props.parent).toBeNull()
    expect(props.zones.map((z) => z.code)).toEqual(['FR'])
  })

  it('fails on an unknown territory', async () => {
    await expect(portraitProps('atlantide')).rejects.toThrow('atlantide')
  })
})

describe('reading values', () => {
  it('reads a series last_value for a key figure', async () => {
    const { blocks } = await portraitProps('rhone')
    const coverage = readKeyFigure(blocks['D69']!, {
      block: 'beneficiary_coverage',
      series: '19',
      field: 'last_value',
      label: 'des 18 ans inscrits',
    })

    expect(coverage).toEqual({ value: 83.4, status: 'ok', unit: 'percent' })
  })

  it('gives the status of a masked field or block', async () => {
    const { blocks } = await portraitProps('rhone')
    const rhone = blocks['D69']!

    expect(
      readField(rhone, 'student_coverage', 'share_engaged_students').status
    ).toBe('not_available')
    expect(
      readField(rhone, 'cultural_partner_booking', 'total_bookings').status
    ).toBe('secret')
    expect(
      readField(rhone, 'cultural_partner_booking', 'total_revenue_amount').unit
    ).toBe('euro')
  })
})

describe('formatting', () => {
  it('shortens large numbers like the mockups', () => {
    expect(formatShort(2_514_593, 'count')).toBe(`2,5${NARROW_NBSP}M`)
    expect(formatShort(75_045, 'count')).toBe(`75${NARROW_NBSP}k`)
    expect(formatShort(26_902, 'count')).toBe(`26${NARROW_NBSP}902`)
    expect(formatShort(79.4, 'percent')).toBe(`79${NARROW_NBSP}%`)
    expect(formatShort(291, 'euro')).toBe(`291${NARROW_NBSP}€`)
    expect(formatShort(66_107_000, 'euro')).toBe(`66,1${NARROW_NBSP}M€`)
    expect(formatShort(715_000_000, 'euro')).toBe(`715${NARROW_NBSP}M€`)
  })

  it('abbreviates from 10 000 in a donut centre', () => {
    expect(formatShort(26_902, 'count', 10_000)).toBe(`27${NARROW_NBSP}k`)
    expect(formatShort(3188, 'count', 10_000)).toBe(`3${NARROW_NBSP}188`)
  })

  it('keeps one decimal in the full form', () => {
    expect(formatFull(81.42, 'percent')).toBe(`81,4${NARROW_NBSP}%`)
    expect(formatFull(75_045, 'count')).toBe(`75${NARROW_NBSP}045`)
  })

  it('names the months and quarters', () => {
    expect(periodLabel('2026-01', 'short')).toBe('janv. 26')
    expect(periodLabel('2025-09', 'long')).toBe('septembre 2025')
    expect(periodLabel('2026-Q4', 'short')).toBe('T4 26')
    expect(periodLabel('2026-Q4', 'long')).toBe('4ᵉ\u00a0trimestre 2026')
    expect(periodLabel('2025-Q1', 'long')).toBe('1ᵉʳ\u00a0trimestre 2025')
  })

  it('fills the periods missing between the first and the last', () => {
    expect(periodRange(['2026-02', '2025-11', '2026-01'])).toEqual([
      '2025-11',
      '2025-12',
      '2026-01',
      '2026-02',
    ])
    expect(periodRange(['2024-Q3', '2025-Q2', '2024-Q3'])).toEqual([
      '2024-Q3',
      '2024-Q4',
      '2025-Q1',
      '2025-Q2',
    ])
    expect(periodRange([])).toEqual([])
  })
})

describe('introSentence', () => {
  it('places the department in its region', async () => {
    const { territory, parent, blocks } = await portraitProps('rhone')

    expect(introSentence(territory, parent, blocks['D69']!)).toBe(
      `Le département fait partie de la région Auvergne-Rhône-Alpes. 48${NARROW_NBSP}730 jeunes y ont aujourd’hui du crédit à dépenser et 846 lieux culturels y proposent des offres.`
    )
  })
})
