import React from 'react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'

import { fireEvent, render, screen, within } from '../../index'
import type { Territoire } from '@/lib/portraits/contrat'
import { CarteZones } from '@/ui/components/portraits/CarteZones'
import { CourbeMensuelle } from '@/ui/components/portraits/CourbeMensuelle'
import { ValeurOuNc } from '@/ui/components/portraits/ValeurOuNc'

const zone = (code: string, label: string): Territoire => ({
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

describe('CarteZones', () => {
  it('affiche la première zone puis change au clic et au clavier', () => {
    render(
      <CarteZones id="ben" titre="Bénéficiaires" zones={zones}>
        {(z) => <p>Contenu {z.label}</p>}
      </CarteZones>
    )

    const panneaux = screen.getAllByRole('tabpanel', { hidden: true })
    expect(panneaux.map((p) => p.hidden)).toEqual([false, true, true])

    const france = screen.getByRole('tab', { name: 'France' })
    fireEvent.click(france)
    expect(france.getAttribute('aria-selected')).toBe('true')
    expect(panneaux.map((p) => p.hidden)).toEqual([true, true, false])

    fireEvent.keyDown(france, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(
      screen.getByRole('tab', { name: 'Rhône' })
    )
    expect(panneaux.map((p) => p.hidden)).toEqual([false, true, true])
  })

  it('n’affiche pas d’onglets pour une seule zone', () => {
    render(
      <CarteZones id="ben" titre="Bénéficiaires" zones={[zones[2]!]}>
        {(z) => <p>Contenu {z.label}</p>}
      </CarteZones>
    )

    expect(screen.queryByRole('tablist')).toBeNull()
    expect(screen.getByText('Contenu France').closest('[hidden]')).toBeNull()
  })

  it('est accessible', async () => {
    const { container } = render(
      <CarteZones id="ben" titre="Bénéficiaires" zones={zones}>
        {(z) => <p>Contenu {z.label}</p>}
      </CarteZones>
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('CourbeMensuelle', () => {
  it('donne les valeurs dans un tableau pour les lecteurs d’écran', () => {
    render(
      <CourbeMensuelle
        titre="Taux de couverture dans le Rhône"
        unite="percent"
        series={[
          {
            code: '19',
            label: '18 ans',
            couleur: '#320096',
            points: [
              ['2026-01', 81.4],
              ['2026-02', null],
            ],
          },
        ]}
      />
    )

    const tableau = screen.getByRole('table', {
      name: 'Taux de couverture dans le Rhône',
    })
    const lignes = within(tableau).getAllByRole('row')
    expect(lignes).toHaveLength(3)
    expect(lignes[1]?.textContent).toBe('janvier 202681,4\u202f%')
    expect(lignes[2]?.textContent).toBe('février 2026n.c.')
  })
})

describe('ValeurOuNc', () => {
  it('explique une valeur masquée', () => {
    render(
      <ValeurOuNc donnee={{ valeur: null, statut: 'secret', unite: 'count' }} />
    )

    expect(screen.getByText('n.c.').getAttribute('title')).toBe(
      'Valeur masquée (secret statistique)'
    )
  })
})
