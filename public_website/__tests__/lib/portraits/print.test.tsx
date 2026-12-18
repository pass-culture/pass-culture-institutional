import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { act, fireEvent, render, screen, within } from '../../index'
import { portraitProps } from '@/lib/portraits/source'
import { KeyFigures } from '@/ui/components/portraits/KeyFigures'
import { LineChart } from '@/ui/components/portraits/LineChart'
import { PortraitHeader } from '@/ui/components/portraits/PortraitHeader'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('PortraitHeader', () => {
  it('opens the browser print dialog from the PDF button', async () => {
    const { territory, parent, blocks, lastMonthLabel } =
      await portraitProps('rhone')
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    render(
      <PortraitHeader
        territory={territory}
        parent={parent}
        backLink={{ label: 'Auvergne-Rhône-Alpes', href: '/' }}
        blocks={blocks['D69']!}
        map={null}
        lastMonthLabel={lastMonthLabel}
        breadcrumb={null}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: 'Télécharger en PDF' }))

    expect(print).toHaveBeenCalledOnce()
  })

  it('says where the printed portrait comes from', async () => {
    const { territory, parent, blocks, lastMonthLabel } =
      await portraitProps('rhone')
    render(
      <PortraitHeader
        territory={territory}
        parent={parent}
        backLink={{ label: 'Auvergne-Rhône-Alpes', href: '/' }}
        blocks={blocks['D69']!}
        map={null}
        lastMonthLabel={lastMonthLabel}
        breadcrumb={null}
      />
    )

    expect(
      screen.getByText(
        'Observatoire du pass Culture · Données à fin décembre 2026 · pass.culture.fr/observatoire/portraits/rhone'
      )
    ).toBeTruthy()
  })
})

describe('KeyFigures', () => {
  it('lays every key figure out as a tile for paper', async () => {
    const { territory, keyFigures, blocks } = await portraitProps('rhone')
    render(
      <KeyFigures
        territory={territory}
        figures={keyFigures}
        blocks={blocks['D69']!}
      />
    )

    // À l'écran, la version papier est masquée, lecteurs d'écran compris : un seul titre.
    expect(
      screen.getAllByRole('heading', { name: 'Rhône, c’est…' })
    ).toHaveLength(1)
    const headings = screen.getAllByRole('heading', {
      name: 'Rhône, c’est…',
      hidden: true,
    })
    const paper = headings[headings.length - 1]!.parentElement!
    expect(
      within(paper).getAllByRole('listitem', { hidden: true })
    ).toHaveLength(6)
  })
})

describe('LineChart', () => {
  it('redraws at the page width for print, then at the screen width', () => {
    const { container } = render(
      <LineChart
        title="Taux de couverture"
        unit="percent"
        series={[
          {
            code: '19',
            label: '18 ans',
            color: '#320096',
            points: [
              ['2026-01', 81.4],
              ['2026-02', 82],
            ],
          },
        ]}
      />
    )
    const viewBox = () =>
      container.querySelector('svg[viewBox]')?.getAttribute('viewBox')

    act(() => {
      window.dispatchEvent(new Event('beforeprint'))
    })
    expect(viewBox()).toBe('0 0 660 240')

    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 900,
    } as DOMRect)
    act(() => {
      window.dispatchEvent(new Event('afterprint'))
    })
    expect(viewBox()).toBe('0 0 900 240')
  })
})
