import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { fireEvent, render, screen, within } from '../../index'
import type { Territory } from '@/lib/portraits/contract'
import { franceShapes, headerMap } from '@/lib/portraits/maps'
import { homeProps, portraitProps } from '@/lib/portraits/source'
import { homeIntroduction } from '@/lib/portraits/texts'
import { FranceMap, RegionMap } from '@/ui/components/portraits/Maps'

describe('franceShapes', () => {
  it('draws the 13 mainland regions and the 5 DROM', () => {
    const { mainland, overseas } = franceShapes()

    expect(mainland.zones.map((z) => z.code)).toHaveLength(13)
    expect(mainland.zones.every((z) => z.d.startsWith('M'))).toBe(true)
    expect(overseas.map((c) => c.zones[0]?.code)).toEqual([
      'R01',
      'R02',
      'R03',
      'R04',
      'R06',
    ])
  })
})

describe('headerMap', () => {
  it('shows France on the national portrait', async () => {
    const { map } = await portraitProps('france')

    expect(map?.kind).toBe('france')
    expect(map?.territories.map((t) => t.code)).toEqual(['R84'])
  })

  it('shows the region departments on its portrait', async () => {
    const { map } = await portraitProps('auvergne-rhone-alpes')

    if (map?.kind !== 'region') throw new Error('region map expected')
    expect(map.shapes.zones).toHaveLength(12)
    // Seul le Rhône a une fiche dans les fixtures.
    expect(map.territories.map((t) => t.code)).toEqual(['D69'])
    expect(map.current).toBeNull()
  })

  it('shows the department region and highlights it', async () => {
    const { map } = await portraitProps('rhone')

    if (map?.kind !== 'region') throw new Error('region map expected')
    expect(map.shapes.zones.map((z) => z.code)).toContain('D69')
    expect(map.current).toBe('D69')
  })

  it('shows nothing for overseas territories', () => {
    const guadeloupe: Territory = {
      code: 'R01',
      level: 'drom',
      slug: 'guadeloupe',
      label: 'Guadeloupe',
      label_in: 'en Guadeloupe',
      parent: 'FR',
      children: [],
      insee_code: '01',
    }

    expect(headerMap(guadeloupe, [guadeloupe])).toBeNull()
  })
})

describe('homeProps', () => {
  it('gives France, its territories and the home figures', async () => {
    const props = await homeProps()

    expect(props.france.code).toBe('FR')
    // Les fixtures ne contiennent qu'une région : seule celle-ci a une fiche.
    expect(props.territories.map((t) => t.code)).toEqual(['R84'])
    expect(props.figures.map((c) => c.label)).toEqual([
      'jeunes crédités depuis 2021',
      'des jeunes de 18 ans inscrits',
      'partenaires culturels actifs',
    ])
  })

  it('rounds the number of young people down to the million', async () => {
    const { blocks } = await homeProps()

    expect(homeIntroduction(blocks)).toMatch(
      /^Le pass Culture a été utilisé par plus de 5 millions de jeunes en France/
    )
  })
})

describe('FranceMap', () => {
  const renderMap = async () => {
    const { map, territories } = await homeProps()
    return render(<FranceMap map={map} territories={territories} />)
  }

  it('only links territories that have a portrait', async () => {
    await renderMap()

    const regions = screen.getByRole('list', { name: 'Régions' })
    const links = within(regions).getAllByRole('link')
    expect(links.map((l) => l.textContent)).toEqual(['Auvergne-Rhône-Alpes'])
    expect(links[0]?.getAttribute('href')).toBe(
      '/observatoire/portraits/auvergne-rhone-alpes'
    )
    // Les formes du SVG doublent les étiquettes : hors de l'arbre d'accessibilité.
    expect(screen.getAllByRole('link')).toHaveLength(1)
  })

  it('does not outline the region on hover, like the mockups', async () => {
    const { container } = await renderMap()

    fireEvent.mouseEnter(
      screen.getByRole('link', { name: 'Auvergne-Rhône-Alpes' })
    )
    expect(container.querySelectorAll('path')).toHaveLength(13)
  })

  // jsdom ne simule pas le clavier : :focus-visible n'y est jamais vrai.
  const byKeyboard = () => {
    const matches = Element.prototype.matches
    vi.spyOn(Element.prototype, 'matches').mockImplementation(function (
      this: Element,
      selector: string
    ) {
      return selector === ':focus-visible' || matches.call(this, selector)
    })
  }
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('outlines the region when its label has keyboard focus', async () => {
    const { container } = await renderMap()
    byKeyboard()

    // Sans DROM dans les fixtures, pas d'encart : seules les 13 régions sont tracées.
    expect(container.querySelectorAll('path')).toHaveLength(13)
    fireEvent.focus(screen.getByRole('link', { name: 'Auvergne-Rhône-Alpes' }))
    // Le contour de la région active s'ajoute par-dessus les autres formes.
    expect(container.querySelectorAll('path')).toHaveLength(14)
  })

  it('does not outline the region when a click focuses its label', async () => {
    const { container } = await renderMap()

    fireEvent.focus(screen.getByRole('link', { name: 'Auvergne-Rhône-Alpes' }))
    expect(container.querySelectorAll('path')).toHaveLength(13)
  })

  it('is accessible', async () => {
    const { container } = await renderMap()

    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('RegionMap', () => {
  const renderMap = async (slug: string) => {
    const { map } = await portraitProps(slug)
    if (map?.kind !== 'region') throw new Error('region map expected')
    return render(
      <RegionMap
        map={map.shapes}
        territories={map.territories}
        current={map.current}
      />
    )
  }

  it('draws the departments and only links those that have a portrait', async () => {
    const { container } = await renderMap('auvergne-rhone-alpes')

    expect(container.querySelectorAll('path')).toHaveLength(12)
    const departments = screen.getByRole('list', { name: 'Départements' })
    const links = within(departments).getAllByRole('link')
    expect(links.map((l) => l.textContent)).toEqual(['Rhône'])
    expect(links[0]?.getAttribute('aria-current')).toBeNull()
  })

  it('marks the portrait department', async () => {
    await renderMap('rhone')

    expect(
      screen.getByRole('link', { name: 'Rhône' }).getAttribute('aria-current')
    ).toBe('page')
  })

  it('is accessible', async () => {
    const { container } = await renderMap('rhone')

    expect(await axe(container)).toHaveNoViolations()
  })
})
