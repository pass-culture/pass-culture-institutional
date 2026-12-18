import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { render, screen, within } from '../../index'
import type { Blocks, Code } from '@/lib/portraits/contract'
import { portraitProps } from '@/lib/portraits/source'
import { BarChart } from '@/ui/components/portraits/BarChart'
import { CollectiveSection } from '@/ui/components/portraits/CollectiveSection'
import { LineChart } from '@/ui/components/portraits/LineChart'

const NARROW_NBSP = ' ' // espace fine des nombres

const visiblePanel = (title: RegExp) =>
  within(screen.getByRole('article', { name: title })).getByRole('tabpanel')

describe('BarChart in shares', () => {
  it('scales each share to the largest and greys out « Autres »', () => {
    const { container } = render(
      <BarChart
        variant="shares"
        field="share"
        unit="réservations"
        rows={[
          { code: 'cinema', label: 'Cinéma', value: 3721, share: 24 },
          { code: 'Autres', label: 'Autres', value: 4797, share: 32 },
        ]}
      />
    )

    const bars = Array.from(
      container.querySelectorAll<HTMLElement>('[aria-hidden] > span')
    )
    expect(bars.map((b) => b.style.width)).toEqual(['75%', '100%'])
    expect(bars[1]?.style.background).toBe('rgb(189, 184, 204)')
    expect(screen.getAllByRole('listitem')[0]?.textContent).toBe(
      `Cinéma3${NARROW_NBSP}721 réservations24${NARROW_NBSP}%`
    )
  })
})

describe('LineChart from zero', () => {
  it('ticks from 0 to 100 % in steps of 25', () => {
    const { container } = render(
      <LineChart
        title="Part d’établissements"
        unit="percent"
        fromZero
        series={[
          {
            code: '2025-2026',
            label: '2025-2026',
            color: '#320096',
            points: [
              ['2025-09', 54],
              ['2025-10', 80],
            ],
          },
        ]}
      />
    )

    const ticks = Array.from(container.querySelectorAll('text'))
      .map((t) => t.textContent)
      .filter((t) => t?.endsWith('%'))
    expect(ticks).toEqual(
      [0, 25, 50, 75, 100].map((v) => `${v}${NARROW_NBSP}%`)
    )
    const lastMonth = Array.from(container.querySelectorAll('text')).at(-1)
    expect(lastMonth?.getAttribute('text-anchor')).toBe('end')
  })
})

describe('LineChart by school year', () => {
  it('lays each school year over September to August', () => {
    const { container } = render(
      <LineChart
        title="Part d’établissements"
        unit="percent"
        fromZero
        schoolYear
        series={[
          {
            code: '2025-2026',
            label: '2025-2026',
            color: '#eb0055',
            points: Array.from({ length: 12 }, (_, i): [string, number] => {
              const month = ((i + 8) % 12) + 1
              const year = month >= 9 ? 2025 : 2026
              return [`${year}-${String(month).padStart(2, '0')}`, 40 + i * 4]
            }),
          },
          {
            code: '2026-2027',
            label: '2026-2027',
            color: '#320096',
            points: [
              ['2026-09', 45],
              ['2026-10', 60],
              ['2026-11', 66],
            ],
          },
        ]}
      />
    )

    // Les deux courbes partent du même point de l'axe : septembre.
    const starts = Array.from(container.querySelectorAll('path')).map(
      (p) => p.getAttribute('d')?.split(',')[0]
    )
    expect(starts).toEqual(['M50.0', 'M50.0'])
    const months = Array.from(container.querySelectorAll('text[y="235"]'))
    expect(months[0]?.textContent).toBe('sept.')

    const rows = screen.getAllByRole('row').slice(1)
    expect(rows).toHaveLength(12)
    expect(
      [rows[2], rows[3]].map((row) =>
        within(row!)
          .getAllByRole('cell')
          .map((td) => td.textContent)
      )
    ).toEqual([
      [`48${NARROW_NBSP}%`, `66${NARROW_NBSP}%`],
      [`52${NARROW_NBSP}%`, 'n.c.'],
    ])
  })
})

describe('LineChart with a missing quarter', () => {
  it('keeps its place on the axis and breaks the line there', () => {
    const { container } = render(
      <LineChart
        title="Montant moyen"
        unit="euro"
        series={[
          {
            code: 'spent',
            label: 'Dépensé',
            color: '#eb0055',
            points: [
              ['2025-Q1', 250],
              ['2025-Q2', 260],
              ['2025-Q4', 270],
              ['2026-Q2', 280],
              ['2026-Q3', 290],
            ],
          },
        ]}
      />
    )

    const quarters = screen
      .getAllByRole('rowheader')
      .map((th) => th.textContent?.replace(/\s/g, ' '))
    expect(quarters).toEqual([
      '1ᵉʳ trimestre 2025',
      '2ᵉ trimestre 2025',
      '3ᵉ trimestre 2025',
      '4ᵉ trimestre 2025',
      '1ᵉʳ trimestre 2026',
      '2ᵉ trimestre 2026',
      '3ᵉ trimestre 2026',
    ])
    expect(screen.getAllByText('n.c.')).toHaveLength(2)
    // Trois tronçons ; le 4ᵉ trimestre 2025, seul entre deux trous, a son rond.
    const path = container.querySelector('path')?.getAttribute('d') ?? ''
    expect(path.match(/M/g)).toHaveLength(3)
    expect(container.querySelectorAll('circle[r="3"]')).toHaveLength(1)
  })
})

describe('LineChart at the card width', () => {
  // jsdom ne mesure rien : on simule la largeur que verrait le navigateur.
  const simulateWidth = (width: number) =>
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(private callback: ResizeObserverCallback) {}
        observe() {
          this.callback(
            [{ contentRect: { width: width } } as ResizeObserverEntry],
            this as unknown as ResizeObserver
          )
        }
        disconnect() {}
      }
    )
  const twelveMonths = Array.from({ length: 12 }, (_, i): [string, number] => [
    `2026-${String(i + 1).padStart(2, '0')}`,
    50 + i,
  ])
  const draw = () =>
    render(
      <LineChart
        title="Part d’établissements"
        unit="percent"
        series={[
          {
            code: '2026',
            label: '2026',
            color: '#320096',
            points: twelveMonths,
          },
        ]}
      />
    ).container

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('draws one unit per pixel and spaces out months on mobile', () => {
    simulateWidth(320)
    const container = draw()

    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe(
      '0 0 320 240'
    )
    const months = Array.from(container.querySelectorAll('text[y="235"]'))
    expect(months.map((t) => t.textContent)).toEqual([
      'janv. 26',
      'avr. 26',
      'juil. 26',
      'oct. 26',
    ])
  })

  it('keeps its drawing in a hidden tab, which measures 0', () => {
    simulateWidth(0)
    const container = draw()

    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe(
      '0 0 1126 240'
    )
  })
})

describe('CollectiveSection', () => {
  it('shows institutions, one line per school year and the breakdowns', async () => {
    // La data livre l'année scolaire en cours, puis la précédente complète.
    const { zones, blocks } = await portraitProps('auvergne-rhone-alpes')
    render(<CollectiveSection zones={zones} blocks={blocks} />)

    expect(screen.getByText(/^Part collective/).textContent).toBe(
      'Part collective · année scolaire 2026-2027'
    )
    expect(
      screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    ).toEqual([
      'Établissements scolaires',
      'Part d’établissements ayant réservé',
      'Réservations par domaine artistique',
      'Réservations par format',
    ])

    const institutions = visiblePanel(/Établissements scolaires/)
    expect(
      within(institutions)
        .getAllByRole('listitem')
        .map((li) => li.textContent)
    ).toEqual([
      `3${NARROW_NBSP}280établissements crédités`,
      `70${NARROW_NBSP}%ont réservé`,
      `13${NARROW_NBSP}870réservations`,
      `40${NARROW_NBSP}%du crédit consommé`,
      `25${NARROW_NBSP}%des élèves ont participé`,
    ])

    // Légende dans l'ordre chronologique, quel que soit l'ordre des séries livrées.
    const table = within(visiblePanel(/Part d’établissements/)).getByRole(
      'table'
    )
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((th) => th.textContent)
    ).toEqual(['Mois', '2025-2026', '2026-2027'])
    // Les deux années se superposent, de septembre à août.
    const months = within(table).getAllByRole('rowheader')
    expect(months).toHaveLength(12)
    expect([months[0], months[11]].map((th) => th?.textContent)).toEqual([
      'septembre',
      'août',
    ])

    const domains = visiblePanel(/domaine artistique/)
    expect(within(domains).getAllByText(/réservations$/)).toHaveLength(5)
    expect(
      within(domains).getByText(
        'Une réservation peut relever de plusieurs domaines.'
      )
    ).toBeTruthy()
    const formats = visiblePanel(/par format/)
    expect(within(formats).queryAllByText(/réservations$/)).toHaveLength(0)
    expect(
      within(formats).getByText(
        'Une réservation peut relever de plusieurs formats.'
      )
    ).toBeTruthy()
  })

  it('marks the unavailable student share and explains a masked block', async () => {
    const { zones, blocks } = await portraitProps('rhone')
    const rhone = blocks['D69']!
    const masked: Record<Code, Blocks> = {
      ...blocks,
      D69: {
        ...rhone,
        institution_booking_collective_by_format: {
          ...rhone.institution_booking_collective_by_format,
          secret_status: 'secret',
        },
      },
    }
    render(<CollectiveSection zones={zones} blocks={masked} />)

    const students = within(visiblePanel(/Établissements scolaires/)).getByText(
      'n.c.'
    )
    expect(students.getAttribute('title')).toBe(
      'Donnée non disponible pour ce territoire'
    )
    expect(visiblePanel(/par format/).textContent).toBe(
      'Valeur masquée (secret statistique)'
    )
  })

  // Sans ligne pour la page, la data livre le bloc seul, sans breakdown ni series.
  it('explains blocks delivered without rows', async () => {
    const { zones, blocks } = await portraitProps('rhone')
    const empty: Record<Code, Blocks> = {
      ...blocks,
      D69: {
        ...blocks['D69']!,
        institution_activity: { secret_status: 'not_available' },
        institution_booking_collective_by_domain: {
          secret_status: 'not_available',
        },
      },
    }
    render(<CollectiveSection zones={zones} blocks={empty} />)

    for (const title of [/Part d’établissements/, /domaine artistique/]) {
      expect(visiblePanel(title).textContent).toBe(
        'Donnée non disponible pour ce territoire'
      )
    }
  })

  it('has no accessibility violations', async () => {
    const { zones, blocks } = await portraitProps('rhone')
    const { container } = render(
      <CollectiveSection zones={zones} blocks={blocks} />
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})
