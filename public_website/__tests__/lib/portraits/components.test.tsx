import React from 'react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'

import { fireEvent, render, screen, within } from '../../index'
import type { Territory } from '@/lib/portraits/contract'
import { MonthlyLineChart } from '@/ui/components/portraits/MonthlyLineChart'
import { ValueOrNc } from '@/ui/components/portraits/ValueOrNc'
import { ZoneCard } from '@/ui/components/portraits/ZoneCard'

const zone = (code: string, label: string): Territory => ({
  code,
  label,
  level: 'department',
  slug: label.toLowerCase(),
  label_in: `dans ${label}`,
  parent: null,
  children: [],
})
const zones = [
  zone('D69', 'Rhône'),
  zone('R84', 'Auvergne'),
  zone('FR', 'France'),
]

describe('ZoneCard', () => {
  it('shows the first zone then switches on click and keyboard', () => {
    render(
      <ZoneCard id="ben" title="Bénéficiaires" zones={zones}>
        {(z) => <p>Contenu {z.label}</p>}
      </ZoneCard>
    )

    const panels = screen.getAllByRole('tabpanel', { hidden: true })
    expect(panels.map((p) => p.hidden)).toEqual([false, true, true])

    const france = screen.getByRole('tab', { name: 'France' })
    fireEvent.click(france)
    expect(france.getAttribute('aria-selected')).toBe('true')
    expect(panels.map((p) => p.hidden)).toEqual([true, true, false])

    fireEvent.keyDown(france, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(
      screen.getByRole('tab', { name: 'Rhône' })
    )
    expect(panels.map((p) => p.hidden)).toEqual([false, true, true])
  })

  it('shows no tabs for a single zone', () => {
    render(
      <ZoneCard id="ben" title="Bénéficiaires" zones={[zones[2]!]}>
        {(z) => <p>Contenu {z.label}</p>}
      </ZoneCard>
    )

    expect(screen.queryByRole('tablist')).toBeNull()
    expect(screen.getByText('Contenu France').closest('[hidden]')).toBeNull()
  })

  it('is accessible', async () => {
    const { container } = render(
      <ZoneCard id="ben" title="Bénéficiaires" zones={zones}>
        {(z) => <p>Contenu {z.label}</p>}
      </ZoneCard>
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('MonthlyLineChart', () => {
  it('gives the values in a table for screen readers', () => {
    render(
      <MonthlyLineChart
        title="Taux de couverture dans le Rhône"
        unit="percent"
        series={[
          {
            code: '19',
            label: '18 ans',
            color: '#320096',
            points: [
              ['2026-01', 81.4],
              ['2026-02', null],
            ],
          },
        ]}
      />
    )

    const table = screen.getByRole('table', {
      name: 'Taux de couverture dans le Rhône',
    })
    const rows = within(table).getAllByRole('row')
    expect(rows).toHaveLength(3)
    expect(rows[1]?.textContent).toBe('janvier 202681,4\u202f%')
    expect(rows[2]?.textContent).toBe('février 2026n.c.')
  })
})

describe('ValueOrNc', () => {
  it('explains a masked value', () => {
    render(
      <ValueOrNc data={{ value: null, status: 'secret', unit: 'count' }} />
    )

    expect(screen.getByText('n.c.').getAttribute('title')).toBe(
      'Valeur masquée (secret statistique)'
    )
  })
})
