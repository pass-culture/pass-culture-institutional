import React from 'react'
import styled, { css } from 'styled-components'

import { BarChart } from './BarChart'
import { LineChart } from './LineChart'
import { StatTiles } from './StatTiles'
import {
  Eyebrow,
  PortraitSection,
  SectionDefinition,
  SectionTitle,
} from './styles'
import { ZoneCard } from './ZoneCard'
import type { Blocks, Code, Territory } from '@/lib/portraits/contract'
import {
  COLLECTIVE_DEFINITION,
  MULTIPLE_DOMAINS_NOTE,
  MULTIPLE_FORMATS_NOTE,
  TOOLTIPS,
} from '@/lib/portraits/texts'
import { readField } from '@/lib/portraits/values'

type Props = { zones: Territory[]; blocks: Record<Code, Blocks> }

// Une courbe par année scolaire, superposées de septembre à août et légendées dans
// l'ordre chronologique : la plus récente en violet, la précédente en rose, les
// plus anciennes en gris ; les années passées en pointillés.
const YEAR_COLORS = ['#320096', '#eb0055']

export function CollectiveSection(props: Props) {
  const { zones, blocks } = props
  const schoolYear =
    zones[0] && blocks[zones[0].code]?.institution_activity.scholar_year

  const institutions = (zone: Territory) => {
    const b = blocks[zone.code]
    if (!b) return null
    return (
      <StatTiles
        tiles={[
          {
            data: readField(b, 'institution_activity', 'total_institutions'),
            label: 'établissements crédités',
          },
          {
            data: readField(
              b,
              'institution_activity',
              'share_engaged_institutions'
            ),
            label: 'ont réservé',
          },
          {
            data: readField(
              b,
              'institution_activity',
              'total_collective_bookings'
            ),
            label: 'réservations',
          },
          {
            data: readField(b, 'institution_activity', 'share_deposit_spent'),
            label: 'du crédit consommé',
          },
          {
            data: readField(b, 'student_coverage', 'share_engaged_students'),
            label: 'des élèves ont participé',
          },
        ]}
      />
    )
  }

  const engagedShare = (zone: Territory) => {
    const block = blocks[zone.code]?.institution_activity
    if (!block) return null
    if (block.secret_status) return <p>{TOOLTIPS[block.secret_status]}</p>
    const years = [...block.series].sort((a, b) => a.code.localeCompare(b.code))
    return (
      <LineChart
        title={`Part d’établissements ayant réservé ${zone.label_in}`}
        unit="percent"
        fromZero
        schoolYear
        series={years.map((line, rank) => ({
          ...line,
          color: YEAR_COLORS[years.length - 1 - rank] ?? '#bdb8cc',
          dashed: rank < years.length - 1, // années passées
        }))}
      />
    )
  }

  // Domaines et formats côte à côte, barre en face de barre : les deux cartes partagent
  // leurs lignes (en-tête, une par barre, note). Le nombre de barres est le plus grand
  // des deux graphiques, toutes zones confondues.
  const breakdownBlocks = [
    'institution_booking_collective_by_domain',
    'institution_booking_collective_by_format',
  ] as const
  const barRows = Math.max(
    1,
    ...zones.flatMap((zone) =>
      breakdownBlocks.map(
        (name) => blocks[zone.code]?.[name]?.breakdown?.length ?? 0
      )
    )
  )

  // Domaines : le nombre de réservations sous chaque libellé ; formats : la part seule.
  const breakdownChart = (
    zone: Territory,
    blockName: (typeof breakdownBlocks)[number],
    note: string,
    unit?: string
  ) => {
    const block = blocks[zone.code]?.[blockName]
    if (!block) return null
    if (block.secret_status) return <p>{TOOLTIPS[block.secret_status]}</p>
    return (
      <React.Fragment>
        <BarChart
          variant="shares"
          field="share"
          unit={unit}
          rows={block.breakdown}
          gridRows={barRows}
        />
        <MultipleNote>{note}</MultipleNote>
      </React.Fragment>
    )
  }
  const domains = (zone: Territory) =>
    breakdownChart(
      zone,
      'institution_booking_collective_by_domain',
      MULTIPLE_DOMAINS_NOTE,
      'réservations'
    )
  const formats = (zone: Territory) =>
    breakdownChart(
      zone,
      'institution_booking_collective_by_format',
      MULTIPLE_FORMATS_NOTE
    )

  return (
    <PortraitSection id="collectif" aria-labelledby="collectif-title">
      <div>
        <Eyebrow>
          Part collective
          {schoolYear && (
            <React.Fragment>
              {' · '}
              <NoWrap>année scolaire {schoolYear}</NoWrap>
            </React.Fragment>
          )}
        </Eyebrow>
        <SectionTitle id="collectif-title">
          Volet <mark>collectif</mark>
        </SectionTitle>
      </div>
      <SectionDefinition>{COLLECTIVE_DEFINITION}</SectionDefinition>
      <ZoneCard
        id="eta"
        title="Établissements scolaires"
        glossaryAnchor="collectif"
        zones={zones}>
        {institutions}
      </ZoneCard>
      <ZoneCard
        id="etas"
        title="Part d’établissements ayant réservé"
        zones={zones}>
        {engagedShare}
      </ZoneCard>
      <Grid>
        <ZoneCard
          id="dom"
          title="Réservations par domaine artistique"
          zones={zones}
          gridRows={barRows + 2}>
          {domains}
        </ZoneCard>
        <ZoneCard
          id="fmt"
          title="Réservations par format"
          zones={zones}
          gridRows={barRows + 2}>
          {formats}
        </ZoneCard>
      </Grid>
    </PortraitSection>
  )
}

// En mobile, la ligne se coupe après le point médian, pas dans « 2026-2027 ».
const NoWrap = styled.span`
  white-space: nowrap;
`

// À l'écran, l'écart avec les barres vient des lignes de la carte (subgrid) ; sur
// papier, la carte s'empile et la note prend sa propre marge.
const MultipleNote = styled.p`
  ${({ theme }) => css`
    font-size: 0.8125rem;
    line-height: 1.5;
    font-weight: ${theme.fonts.weights.medium};
    color: #4d4d4d;

    @media print {
      margin-top: 1.5rem;
    }
  `}
`

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 28.75rem), 1fr));
  align-items: stretch;
  gap: 1.5rem;
`
