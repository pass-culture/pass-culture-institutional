import React from 'react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'

import { fireEvent, render, screen, within } from '../../index'
import { portraitProps } from '@/lib/portraits/source'
import { BarChart } from '@/ui/components/portraits/BarChart'
import {
  DonutChart,
  type DonutSlice,
} from '@/ui/components/portraits/DonutChart'
import { PartnersSection } from '@/ui/components/portraits/PartnersSection'

const NARROW_NBSP = '\u202f' // espace fine des nombres
const NBSP = '\u00a0' // avant le % de la légende, comme la maquette
// getByText compare au texte affiché, dont l'espace fine devient une espace simple.

const slice = (
  code: string,
  value: number | null,
  share: number | null
): DonutSlice => ({ code, label: code, value, share, color: '#320096' })

describe('DonutChart', () => {
  it('draws one sector per slice and a legend entry for each', () => {
    const { container } = render(
      <DonutChart
        center={{
          data: { value: 26_902, status: 'ok', unit: 'count' },
          label: 'partenaires actifs',
        }}
        unit="partenaires"
        slices={[
          slice('Individuel', 8584, 32),
          slice('Deux volets', 4779, 18),
          slice('Collectif', 13_539, 50),
        ]}
      />
    )

    expect(container.querySelectorAll('path')).toHaveLength(3)
    expect(screen.getByText('27 k')).toBeTruthy()
    const items = screen.getAllByRole('listitem')
    expect(items.map((li) => li.textContent)).toEqual([
      `32${NBSP}%Individuel8${NARROW_NBSP}584 partenaires`,
      `18${NBSP}%Deux volets4${NARROW_NBSP}779 partenaires`,
      `50${NBSP}%Collectif13${NARROW_NBSP}539 partenaires`,
    ])
  })

  it('draws a single slice as a full turn and marks unknown shares', () => {
    const { container } = render(
      <DonutChart
        center={{
          data: { value: null, status: 'secret', unit: 'count' },
          label: 'partenaires actifs',
        }}
        unit="partenaires"
        slices={[slice('Seule', 120, 100), slice('Inconnue', null, null)]}
      />
    )

    const shapes = container.querySelectorAll('path')
    expect(shapes).toHaveLength(1)
    expect(shapes[0]?.getAttribute('d')).not.toContain('NaN')
    expect(screen.getAllByText('n.c.')).toHaveLength(3)
  })
})

describe('BarChart', () => {
  it('scales each bar to the largest value', () => {
    const { container } = render(
      <BarChart
        rows={[
          { code: 'a', label: 'Spectacle vivant', value: 764, share: 24 },
          { code: 'b', label: 'Autre', value: 382, share: 12 },
          { code: 'c', label: 'Musée', value: null, share: null },
        ]}
      />
    )

    const widths = Array.from(
      container.querySelectorAll<HTMLElement>('[aria-hidden] > span')
    ).map((bar) => bar.style.width)
    expect(widths).toEqual(['100%', '50%', '0%'])
    expect(screen.getByText('764')).toBeTruthy()
    expect(screen.getByText('n.c.')).toBeTruthy()
  })
})

describe('PartnersSection', () => {
  it('shows the three cards for Rhône, its region and France', async () => {
    const { zones, blocks } = await portraitProps('rhone')
    render(<PartnersSection zones={zones} blocks={blocks} />)

    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(
      'Partenaires culturels'
    )
    expect(
      screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    ).toEqual([
      'Partenaires actifs par volet',
      'Partenaires actifs par type de lieu',
      'Réservations reçues par les lieux du territoire, depuis 2022',
    ])
    expect(
      screen
        .getByRole('link', {
          name: 'Voir la définition : Partenaires actifs par volet',
        })
        .getAttribute('href')
    ).toBe('/observatoire/portraits/lexique#partenaire')
    expect(screen.getByText('846')).toBeTruthy()
    expect(screen.getAllByText('Spectacle vivant')).toHaveLength(3)
  })

  it('shows n.c. when bookings are secret, and amounts elsewhere', async () => {
    const { zones, blocks } = await portraitProps('rhone')
    render(<PartnersSection zones={zones} blocks={blocks} />)

    const card = screen.getByRole('article', {
      name: /Réservations reçues/,
    })
    const panel = () => within(card).getByRole('tabpanel', { hidden: false })
    expect(within(panel()).getAllByText('n.c.')).toHaveLength(4)

    fireEvent.click(within(card).getByRole('tab', { name: 'France' }))
    expect(within(panel()).getByText('921 M€')).toBeTruthy()
    expect(within(panel()).getByText('812 k')).toBeTruthy()
  })

  it('has no accessibility violations', async () => {
    const { zones, blocks } = await portraitProps('rhone')
    const { container } = render(
      <PartnersSection zones={zones} blocks={blocks} />
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})
