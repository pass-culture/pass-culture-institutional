import { describe, expect, it } from 'vitest'

import { propsFiche } from '@/lib/portraits/source'
import { phraseIntroduction } from '@/lib/portraits/textes'
import {
  formaterComplet,
  formaterCourt,
  libelleMois,
  lireChamp,
  lireChiffreCle,
} from '@/lib/portraits/valeurs'

const ESPACE = ' '

describe('propsFiche', () => {
  it('assemble le département, sa région et la France', async () => {
    const props = await propsFiche('rhone')

    expect(props.territoire.code).toBe('D69')
    expect(props.parent?.code).toBe('R84')
    expect(props.zones.map((z) => z.code)).toEqual(['D69', 'R84', 'FR'])
    expect(Object.keys(props.blocks)).toEqual(['D69', 'R84', 'FR'])
    expect(props.lastMonthLabel).toBe('fin décembre 2026')
    expect(props.keyFigures).toHaveLength(6)
  })

  it('ne garde que la France pour la fiche nationale', async () => {
    const props = await propsFiche('france')

    expect(props.parent).toBeNull()
    expect(props.zones.map((z) => z.code)).toEqual(['FR'])
  })

  it('échoue sur un territoire inconnu', async () => {
    await expect(propsFiche('atlantide')).rejects.toThrow('atlantide')
  })
})

describe('lecture des valeurs', () => {
  it('lit la last_value d’une série pour un chiffre clé', async () => {
    const { blocks } = await propsFiche('rhone')
    const couverture = lireChiffreCle(blocks['D69']!, {
      block: 'beneficiary_coverage',
      series: '19',
      field: 'last_value',
      label: 'des 18 ans inscrits',
    })

    expect(couverture).toEqual({ valeur: 83.4, statut: 'ok', unite: 'percent' })
  })

  it('donne le statut d’un champ ou d’un bloc masqué', async () => {
    const { blocks } = await propsFiche('rhone')
    const rhone = blocks['D69']!

    expect(
      lireChamp(rhone, 'student_coverage', 'share_engaged_students').statut
    ).toBe('not_available')
    expect(lireChamp(rhone, 'booking_venue', 'total_bookings').statut).toBe(
      'secret'
    )
    expect(
      lireChamp(rhone, 'booking_venue', 'total_revenue_amount').unite
    ).toBe('euro')
  })
})

describe('mise en forme', () => {
  it('raccourcit les grands nombres comme les maquettes', () => {
    expect(formaterCourt(2_514_593, 'count')).toBe(`2,5${ESPACE}M`)
    expect(formaterCourt(75_045, 'count')).toBe(`75${ESPACE}k`)
    expect(formaterCourt(26_902, 'count')).toBe(`26${ESPACE}902`)
    expect(formaterCourt(79.4, 'percent')).toBe(`79${ESPACE}%`)
    expect(formaterCourt(291, 'euro')).toBe(`291${ESPACE}€`)
  })

  it('garde une décimale dans la forme complète', () => {
    expect(formaterComplet(81.42, 'percent')).toBe(`81,4${ESPACE}%`)
    expect(formaterComplet(75_045, 'count')).toBe(`75${ESPACE}045`)
  })

  it('nomme les mois', () => {
    expect(libelleMois('2026-01', 'court')).toBe('janv. 26')
    expect(libelleMois('2025-09', 'long')).toBe('septembre 2025')
  })
})

describe('phraseIntroduction', () => {
  it('situe le département dans sa région', async () => {
    const { territoire, parent, blocks } = await propsFiche('rhone')

    expect(phraseIntroduction(territoire, parent, blocks['D69']!)).toBe(
      `Le département fait partie de la région Auvergne-Rhône-Alpes. 48${ESPACE}730 jeunes y ont aujourd’hui du crédit à dépenser et 846 lieux culturels y proposent des offres.`
    )
  })
})
