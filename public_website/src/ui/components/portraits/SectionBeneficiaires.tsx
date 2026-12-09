import React from 'react'
import styled, { css } from 'styled-components'

import { CarteZones } from './CarteZones'
import { CourbeMensuelle } from './CourbeMensuelle'
import { Conteneur, Surtitre, TitreSection } from './styles'
import { Tuiles } from './Tuiles'
import type { Blocks, Code, Territoire } from '@/lib/portraits/contrat'
import { DEFINITION_BENEFICIAIRES, INFOBULLES } from '@/lib/portraits/textes'
import { lireChamp } from '@/lib/portraits/valeurs'

type Props = { zones: Territoire[]; blocks: Record<Code, Blocks> }

const COULEURS_COUVERTURE: Record<string, string> = {
  '19': '#320096', // 18 ans
  '18': '#eb0055', // 17 ans
}

export function SectionBeneficiaires(props: Props) {
  const { zones, blocks } = props

  const chiffres = (zone: Territoire) => {
    const b = blocks[zone.code]
    if (!b) return null
    const tuile = (champ: string, libelle: string) => ({
      donnee: lireChamp(b, 'beneficiary', champ),
      libelle,
    })
    return (
      <Tuiles
        tuiles={[
          tuile('total_beneficiaries', 'jeunes crédités depuis 2021'),
          tuile('total_actual_beneficiaries', 'bénéficiaires actuels'),
          tuile(
            'share_in_qpv',
            'des actuels en quartier prioritaire de la ville (QPV)'
          ),
          tuile('share_rural', 'des actuels en zone rurale'),
        ]}
      />
    )
  }

  const couverture = (zone: Territoire) => {
    const bloc = blocks[zone.code]?.beneficiary_coverage
    if (!bloc) return null
    if (bloc.secret_status) return <p>{INFOBULLES[bloc.secret_status]}</p>
    return (
      <CourbeMensuelle
        titre={`Taux de couverture ${zone.label_in}`}
        unite="percent"
        series={bloc.series.map((serie) => ({
          ...serie,
          couleur: COULEURS_COUVERTURE[serie.code] ?? '#8456e1',
        }))}
      />
    )
  }

  return (
    <Section id="beneficiaires" aria-labelledby="beneficiaires-titre">
      <div>
        <Surtitre>Part individuelle</Surtitre>
        <TitreSection id="beneficiaires-titre">
          <mark>Bénéficiaires</mark>
        </TitreSection>
      </div>
      <Definition>{DEFINITION_BENEFICIAIRES}</Definition>
      <CarteZones
        id="ben"
        titre="Les bénéficiaires en chiffres"
        ancreLexique="beneficiaire"
        zones={zones}>
        {chiffres}
      </CarteZones>
      <CarteZones
        id="cov"
        titre="Taux de couverture"
        ancreLexique="couverture"
        zones={zones}>
        {couverture}
      </CarteZones>
    </Section>
  )
}

const Section = styled(Conteneur).attrs({ as: 'section' })`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding-top: 5.5rem;
  padding-bottom: 5.5rem;

  ${Surtitre} {
    margin-bottom: 0.75rem;
  }
`

const Definition = styled.p`
  ${({ theme }) => css`
    max-width: 48rem;
    font-size: ${theme.fonts.sizes.l};
    line-height: 2;
    font-weight: ${theme.fonts.weights.medium};
  `}
`
