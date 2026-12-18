import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { fireEvent, render, screen } from '../../index'
import { homeProps, portraitProps } from '@/lib/portraits/source'
import { Breadcrumb } from '@/ui/components/portraits/Breadcrumb'
import { DonutChart } from '@/ui/components/portraits/DonutChart'
import { KeyFigures } from '@/ui/components/portraits/KeyFigures'
import { LineChart } from '@/ui/components/portraits/LineChart'

const NARROW_NBSP = ' '

// Bulles du survol : aria-hidden, repérées par leur position.
const tooltips = (container: HTMLElement) =>
  Array.from(
    container.querySelectorAll<HTMLElement>('span[aria-hidden="true"]')
  ).filter((span) => span.style.left !== '')

describe('LineChart tooltips', () => {
  afterEach(() => vi.restoreAllMocks())

  // Zone sensible de 1 104 unités à partir de x = 30 : clientX + 30 donne l'abscisse du dessin.
  const pointAt = (container: HTMLElement, clientX: number) => {
    const area = container.querySelector('rect[fill="transparent"]')!
    vi.spyOn(area, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      width: 1104,
    } as DOMRect)
    fireEvent.pointerMove(area, { clientX })
    return area
  }

  it('shows each series at the hovered month, the highest above', () => {
    const { container } = render(
      <LineChart
        title="Taux de couverture"
        unit="percent"
        series={[
          {
            code: '17',
            label: '17 ans',
            color: '#eb0055',
            points: [
              ['2026-01', 70],
              ['2026-02', 71.4],
              ['2026-03', 72],
            ],
          },
          {
            code: '18',
            label: '18 ans',
            color: '#320096',
            points: [
              ['2026-01', 80],
              ['2026-02', 82.6],
              ['2026-03', 83],
            ],
          },
        ]}
      />
    )

    // Février est au milieu du dessin (x = 582).
    const area = pointAt(container, 552)
    const [above, below] = tooltips(container)
    expect(above?.textContent).toBe(`18 ans83${NARROW_NBSP}%`)
    expect(above?.style.transform).toBe('translate(-50%, calc(-100% - 16px))')
    expect(below?.textContent).toBe(`17 ans71${NARROW_NBSP}%`)
    expect(below?.style.transform).toBe('translate(-50%, 16px)')
    expect(above?.style.opacity).toBe('1')

    fireEvent.pointerLeave(area)
    expect(tooltips(container).map((t) => t.style.opacity)).toEqual(['0', '0'])
  })

  it('names the month of a single series and keeps the bubble inside at the edges', () => {
    const { container } = render(
      <LineChart
        title="Part d’établissements ayant réservé"
        unit="percent"
        series={[
          {
            code: 'D69',
            label: 'Rhône',
            color: '#320096',
            points: [
              ['2025-09', 57],
              ['2025-10', 83],
              ['2025-11', 88],
            ],
          },
        ]}
      />
    )

    pointAt(container, 0)
    const [first] = tooltips(container)
    expect(first?.textContent).toBe(`Rhône · sept. 2557${NARROW_NBSP}%`)
    expect(first?.style.transform).toBe('translate(-14px, calc(-100% - 16px))')
  })
})

describe('DonutChart tooltips', () => {
  it('prepares one hidden bubble per slice, beside its outer edge', () => {
    const { container } = render(
      <DonutChart
        slices={[
          {
            code: 'individual_only',
            label: 'Individuel uniquement',
            value: 50,
            share: 50,
            color: '#320096',
          },
          {
            code: 'collective_only',
            label: 'Collectif uniquement',
            value: 50,
            share: 50,
            color: '#e1a605',
          },
        ]}
        center={{
          data: { value: 100, status: 'ok', unit: 'count' },
          label: 'partenaires actifs',
        }}
        unit="partenaires"
      />
    )

    expect(container.querySelectorAll('path[data-slice]')).toHaveLength(2)
    const [right, left] = tooltips(container)
    // Première moitié du tour : bulle à droite du bord ; seconde : à gauche.
    expect(right?.textContent).toBe(`Individuel uniquement50${NARROW_NBSP}%`)
    expect(right?.style.transform).toBe('translate(-24px, -50%)')
    expect(left?.style.transform).toBe('translate(calc(-100% + 24px), -50%)')
  })
})

describe('KeyFigures', () => {
  it('moves six figures one at a time, three in view', async () => {
    const { territory, keyFigures, blocks } = await portraitProps('rhone')
    render(
      <KeyFigures
        territory={territory}
        figures={keyFigures}
        blocks={blocks['D69']!}
      />
    )

    const previous = screen.getByRole('button', { name: 'Chiffre précédent' })
    const next = screen.getByRole('button', { name: 'Chiffre suivant' })
    const list = document.getElementById(next.getAttribute('aria-controls')!)!
    const shift = (count: number) =>
      `translateX(calc(${count} * (((100% - 2 * 1.5rem) / 3) + 1.5rem)))`
    expect(previous.getAttribute('aria-disabled')).toBe('true')
    expect(list.style.transform).toBe(shift(0))

    fireEvent.click(next)
    fireEvent.click(next)
    expect(list.style.transform).toBe(shift(-2))
    expect(next.getAttribute('aria-disabled')).toBe('false')

    fireEvent.click(next)
    expect(list.style.transform).toBe(shift(-3))
    expect(next.getAttribute('aria-disabled')).toBe('true')

    // Au bout, la flèche ne fait plus rien mais garde le focus.
    fireEvent.click(next)
    expect(list.style.transform).toBe(shift(-3))

    fireEvent.click(previous)
    expect(list.style.transform).toBe(shift(-2))
  })

  it('lays the three national figures out as a grid on the home page', async () => {
    const { france, figures, blocks } = await homeProps()
    render(
      <KeyFigures territory={france} figures={figures} blocks={blocks} home />
    )

    expect(
      screen.getAllByRole('heading', { name: 'La France, c’est…' })
    ).toHaveLength(1)
    expect(screen.queryByRole('button', { name: /Chiffre/ })).toBeNull()
  })
})

describe('Breadcrumb', () => {
  it('links the ancestors and marks the current page', () => {
    render(
      <Breadcrumb
        links={[
          { label: 'Accueil', href: '/' },
          { label: 'Observatoire', href: '/observatoire' },
        ]}
        current="Portrait de territoire"
      />
    )

    const nav = screen.getByRole('navigation', { name: 'Fil d’Ariane' })
    expect(
      screen.getAllByRole('link').map((a) => a.getAttribute('data-label'))
    ).toEqual(['Accueil', 'Observatoire'])
    // Les chevrons sont décoratifs : trois éléments de liste pour les lecteurs d'écran.
    expect(nav.querySelectorAll('li:not([aria-hidden])')).toHaveLength(3)
    expect(
      screen.getByText('Portrait de territoire').getAttribute('aria-current')
    ).toBe('page')
  })
})
