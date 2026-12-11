import React from 'react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'

import { render, screen, within } from '../../index'
import type { Blocks, Code } from '@/lib/portraits/contract'
import { portraitProps } from '@/lib/portraits/source'
import { BarChart } from '@/ui/components/portraits/BarChart'
import { Gauge } from '@/ui/components/portraits/Gauge'
import { MonthlyLineChart } from '@/ui/components/portraits/MonthlyLineChart'
import { PracticesSection } from '@/ui/components/portraits/PracticesSection'

const NARROW_NBSP = ' ' // espace fine des nombres
// getByText compare au texte affiché, dont l'espace fine devient une espace simple.

const visiblePanel = (title: RegExp) =>
  within(screen.getByRole('article', { name: title })).getByRole('tabpanel')

describe('Gauge', () => {
  it('fills the circle by the fraction and writes the value', () => {
    const { container } = render(
      <Gauge
        fraction={0.5}
        color="#320096"
        value="50 %"
        caption="ont réservé dans 3 catégories ou plus"
      />
    )

    const [, arc] = Array.from(container.querySelectorAll('circle'))
    const [filled, turn] = (arc?.getAttribute('stroke-dasharray') ?? '')
      .split(' ')
      .map(Number)
    expect(filled! / turn!).toBeCloseTo(0.5)
    expect(container.textContent).toBe(
      '50 %ont réservé dans 3 catégories ou plus'
    )
  })

  it('draws no arc without a value', () => {
    const { container } = render(
      <Gauge fraction={null} color="#320096" value="n.c." caption="…" />
    )

    expect(container.querySelectorAll('circle')).toHaveLength(1)
  })
})

describe('BarChart in percent', () => {
  it('scales each bar to 100 %', () => {
    const { container } = render(
      <BarChart
        field="share"
        scale={100}
        rows={[
          { code: 'a', label: 'Cinéma', value: 76, share: 76 },
          { code: 'b', label: 'Jeu', value: 17, share: 17 },
        ]}
      />
    )

    const widths = Array.from(
      container.querySelectorAll<HTMLElement>('[aria-hidden] > span')
    ).map((bar) => bar.style.width)
    expect(widths).toEqual(['76%', '17%'])
    expect(screen.getAllByRole('listitem')[0]?.textContent).toBe(
      `Cinéma76${NARROW_NBSP}%`
    )
  })
})

describe('MonthlyLineChart in a half card', () => {
  it('draws at the requested width', () => {
    const { container } = render(
      <MonthlyLineChart
        title="Montant moyen"
        unit="euro"
        width={533}
        series={[
          {
            code: 'x',
            label: 'Dépensé',
            color: '#eb0055',
            points: [['2026-01', 243]],
          },
        ]}
      />
    )

    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe(
      '0 0 533 240'
    )
  })
})

describe('PracticesSection', () => {
  it('shows categories, diversity and amounts', async () => {
    const { zones, blocks } = await portraitProps('auvergne-rhone-alpes')
    render(<PracticesSection zones={zones} blocks={blocks} />)

    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(
      'Pratiques culturelles'
    )
    expect(
      screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    ).toEqual([
      'Répartition des réservations par catégorieEn nombre de réservations, depuis 2022',
      'Parcours des jeunes à la fin du pass',
      'Catégories réservées par les jeunes dont le crédit a expiré',
      'Montant moyen octroyé et dépensé par mois, pour les jeunes dont le crédit a expiré',
    ])

    const categories = visiblePanel(/Répartition des réservations/)
    expect(within(categories).getByText('1,8 M')).toBeTruthy()
    const dots = within(categories)
      .getAllByRole('listitem')
      .map(
        (li) => li.querySelector<HTMLElement>('[aria-hidden]')?.style.background
      )
    expect(dots[0]).toBe('rgb(50, 0, 150)')
    expect(dots.at(-1)).toBe('rgb(203, 205, 210)') // « Autres » en gris

    const diversity = visiblePanel(/Catégories réservées/)
    expect(within(diversity).getByText('53 %')).toBeTruthy()
    expect(within(diversity).getAllByRole('listitem')).toHaveLength(6)

    const amounts = visiblePanel(/Montant moyen/)
    expect(within(amounts).getByText('295 €', { selector: 'p' })).toBeTruthy()
    expect(
      within(amounts).getByText('dépensés en moyenne sur 337 € octroyés')
    ).toBeTruthy()
    expect(
      within(amounts).getByText(
        'Jeunes dont le crédit a expiré en décembre 2026'
      )
    ).toBeTruthy()
    const table = within(amounts).getByRole('table', {
      name: 'Montant moyen octroyé et dépensé en Auvergne-Rhône-Alpes',
    })
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((th) => th.textContent)
    ).toEqual(['Mois', 'Octroyé', 'Dépensé'])
  })

  it('explains masked blocks', async () => {
    const { zones, blocks } = await portraitProps('auvergne-rhone-alpes')
    const region = blocks['R84']!
    const masked: Record<Code, Blocks> = {
      ...blocks,
      R84: {
        ...region,
        booking_beneficiary: {
          ...region.booking_beneficiary,
          secret_status: 'secret',
        },
        diversity_amount: {
          ...region.diversity_amount,
          secret_status: 'secret',
        },
      },
    }
    render(<PracticesSection zones={zones} blocks={masked} />)

    for (const title of [/Répartition des réservations/, /Montant moyen/]) {
      expect(visiblePanel(title).textContent).toBe(
        'Valeur masquée (secret statistique)'
      )
    }
  })

  it('has no accessibility violations', async () => {
    const { zones, blocks } = await portraitProps('auvergne-rhone-alpes')
    const { container } = render(
      <PracticesSection zones={zones} blocks={blocks} />
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})
