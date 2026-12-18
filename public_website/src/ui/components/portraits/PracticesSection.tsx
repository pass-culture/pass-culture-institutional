import React from 'react'
import styled, { css } from 'styled-components'

import { BarChart } from './BarChart'
import { DonutChart } from './DonutChart'
import { Gauge } from './Gauge'
import { LineChart } from './LineChart'
import {
  Eyebrow,
  PortraitSection,
  SectionDefinition,
  SectionTitle,
} from './styles'
import { ValueOrNc } from './ValueOrNc'
import { ZoneCard } from './ZoneCard'
import type { Blocks, Code, Territory } from '@/lib/portraits/contract'
import {
  JOURNEY_INTRODUCTION,
  PRACTICES_DEFINITION,
  TOOLTIPS,
} from '@/lib/portraits/texts'
import {
  formatShort,
  isQuarter,
  periodLabel,
  readField,
  readLastValue,
} from '@/lib/portraits/values'

type Props = { zones: Territory[]; blocks: Record<Code, Blocks> }

// Couleurs par rang, comme la maquette ; « Autres » reste gris.
const CATEGORY_COLORS = ['#320096', '#c1a3ff', '#f8733d', '#2cbe6e', '#f2497c']
const OTHERS_GRAY = '#cbcdd2'

const AMOUNT_COLORS: Record<string, string> = {
  deposit: '#320096', // octroyé
  spent: '#eb0055', // dépensé
}

export function PracticesSection(props: Props) {
  const { zones, blocks } = props

  // Le titre des montants suit la période livrée par la data : trimestre ou mois.
  const amountsByQuarter = zones.some((zone) => {
    const block = blocks[zone.code]?.diversity_amount
    return block?.series?.some((line) =>
      line.points.some(([period]) => isQuarter(period))
    )
  })

  const categories = (zone: Territory) => {
    const b = blocks[zone.code]
    if (!b) return null
    const block = b.beneficiary_booking
    if (block.secret_status) return <p>{TOOLTIPS[block.secret_status]}</p>
    return (
      <DonutChart
        large
        center={{
          data: readField(b, 'beneficiary_booking', 'total_used_bookings'),
          label: 'réservations',
        }}
        unit="réservations"
        slices={block.breakdown.map((row, rank) => ({
          ...row,
          color:
            row.code === 'autres'
              ? OTHERS_GRAY
              : (CATEGORY_COLORS[rank] ?? OTHERS_GRAY),
        }))}
      />
    )
  }

  const diversity = (zone: Territory) => {
    const b = blocks[zone.code]
    if (!b) return null
    const share = readField(
      b,
      'diversity',
      'share_3plus_category_booked_beneficiaries'
    )
    const byCategory = b.diversity_by_category
    return (
      <Content>
        <Gauge
          fraction={share.value === null ? null : share.value / 100}
          color="#320096"
          value={<ValueOrNc data={share} />}
          caption="ont réservé dans 3 catégories ou plus"
        />
        <CardSubtitle>
          Part des jeunes ayant réservé au moins une offre dans une catégorie
        </CardSubtitle>
        {byCategory.secret_status ? (
          <p>{TOOLTIPS[byCategory.secret_status]}</p>
        ) : (
          <BarChart field="share" scale={100} rows={byCategory.breakdown} />
        )}
      </Content>
    )
  }

  const amounts = (zone: Territory) => {
    const b = blocks[zone.code]
    if (!b) return null
    const block = b.diversity_amount
    if (block.secret_status) return <p>{TOOLTIPS[block.secret_status]}</p>
    const lastValue = (code: string) =>
      readLastValue(b, 'diversity_amount', code)
    const spent = lastValue('spent')
    const granted = lastValue('deposit')
    // Remplissage de la jauge seulement : le rapport n'est jamais affiché en chiffres.
    const fraction =
      spent.value === null || !granted.value
        ? null
        : spent.value / granted.value
    const series = block.series.filter((line) => AMOUNT_COLORS[line.code])
    const lastPeriod = series[0]?.points.at(-1)?.[0]
    return (
      <Content>
        <Gauge
          fraction={fraction}
          color="#eb0055"
          value={<ValueOrNc data={spent} />}
          caption={`dépensés en moyenne sur ${
            granted.value === null ? 'n.c.' : formatShort(granted.value, 'euro')
          } octroyés`}
          note={
            lastPeriod &&
            `Jeunes dont le crédit a expiré ${
              isQuarter(lastPeriod) ? 'au' : 'en'
            } ${periodLabel(lastPeriod, 'long')}`
          }
        />
        <LineChart
          title={`Montant moyen octroyé et dépensé ${zone.label_in}`}
          unit="euro"
          width={533}
          series={series.map((line) => ({
            ...line,
            color: AMOUNT_COLORS[line.code] ?? OTHERS_GRAY,
            dashed: line.code === 'spent',
          }))}
        />
      </Content>
    )
  }

  return (
    <PortraitSection id="pratiques" aria-labelledby="pratiques-title">
      <div>
        <Eyebrow>Part individuelle</Eyebrow>
        <SectionTitle id="pratiques-title">
          Pratiques <mark>culturelles</mark>
        </SectionTitle>
      </div>
      <SectionDefinition>{PRACTICES_DEFINITION}</SectionDefinition>
      <ZoneCard
        id="cat"
        title="Répartition des réservations par catégorie"
        subtitle="En nombre de réservations, depuis 2022"
        zones={zones}>
        {categories}
      </ZoneCard>
      <Journey>
        <h3>Parcours des jeunes à la fin du pass</h3>
        <p>{JOURNEY_INTRODUCTION}</p>
      </Journey>
      <Grid>
        <ZoneCard
          id="div"
          title="Catégories réservées par les jeunes dont le crédit a expiré"
          glossaryAnchor="diversite"
          zones={zones}>
          {diversity}
        </ZoneCard>
        <ZoneCard
          id="exp"
          title={`Montant moyen octroyé et dépensé par ${
            amountsByQuarter ? 'trimestre' : 'mois'
          }, pour les jeunes dont le crédit a expiré`}
          glossaryAnchor="cohorte"
          zones={zones}>
          {amounts}
        </ZoneCard>
      </Grid>
    </PortraitSection>
  )
}

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`

const CardSubtitle = styled.h4`
  ${({ theme }) => css`
    margin-top: 0.5rem;
    font-size: ${theme.fonts.sizes.m};
    line-height: 1.4;
    font-weight: ${theme.fonts.weights.bold};
    color: ${theme.colors.secondary};
  `}
`

const Journey = styled.div`
  ${({ theme }) => css`
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin-top: 3rem;
    break-inside: avoid;
    break-after: avoid;

    h3 {
      font-size: clamp(1.25rem, 2.4vw, 1.75rem);
      line-height: 1.3;
      font-weight: ${theme.fonts.weights.bold};
      color: ${theme.colors.secondary};
    }

    p {
      max-width: 48rem;
      font-size: ${theme.fonts.sizes.m};
      line-height: 1.8;
      font-weight: ${theme.fonts.weights.medium};
    }
  `}
`

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 28.75rem), 1fr));
  align-items: stretch;
  gap: 1.5rem;
`
