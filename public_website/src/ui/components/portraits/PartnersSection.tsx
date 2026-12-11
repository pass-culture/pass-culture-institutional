import React from 'react'
import styled from 'styled-components'

import { BarChart } from './BarChart'
import { DonutChart } from './DonutChart'
import { StatTiles } from './StatTiles'
import {
  CardNote,
  Eyebrow,
  PortraitSection,
  SectionDefinition,
  SectionTitle,
} from './styles'
import { ZoneCard } from './ZoneCard'
import type { Blocks, Code, Territory } from '@/lib/portraits/contract'
import {
  PARTNERS_DEFINITION,
  RECEIVED_BOOKINGS_NOTE,
  TOOLTIPS,
} from '@/lib/portraits/texts'
import { readField } from '@/lib/portraits/values'

type Props = { zones: Territory[]; blocks: Record<Code, Blocks> }

const SCHEME_COLORS: Record<string, string> = {
  individual_only: '#320096',
  dual_part: '#eb0055',
  collective_only: '#e1a605',
}

export function PartnersSection(props: Props) {
  const { zones, blocks } = props

  const schemes = (zone: Territory) => {
    const b = blocks[zone.code]
    if (!b) return null
    const block = b.cultural_partner_activity
    if (block.secret_status) return <p>{TOOLTIPS[block.secret_status]}</p>
    return (
      <DonutChart
        center={{
          data: readField(
            b,
            'cultural_partner_activity',
            'total_active_partners_global'
          ),
          label: 'partenaires actifs',
        }}
        unit="partenaires"
        slices={block.breakdown.map((row) => ({
          ...row,
          color: SCHEME_COLORS[row.code] ?? '#cbcdd2',
        }))}
      />
    )
  }

  const types = (zone: Territory) => {
    const block = blocks[zone.code]?.cultural_partner_activity_by_type
    if (!block) return null
    if (block.secret_status) return <p>{TOOLTIPS[block.secret_status]}</p>
    return <BarChart rows={block.breakdown} />
  }

  // Bloc masqué : les quatre tuiles affichent « n.c. » avec l'explication.
  const bookings = (zone: Territory) => {
    const b = blocks[zone.code]
    if (!b) return null
    const tile = (field: string, label: string) => ({
      data: readField(b, 'cultural_partner_booking', field),
      label,
    })
    return (
      <Content>
        <StatTiles
          tiles={[
            tile('total_bookings', 'réservations individuelles'),
            tile('total_revenue_amount', 'montant individuel'),
            tile('total_collective_bookings', 'réservations collectives'),
            tile('total_collective_amount_spent', 'montant collectif'),
          ]}
        />
        <CardNote>{RECEIVED_BOOKINGS_NOTE}</CardNote>
      </Content>
    )
  }

  return (
    <PortraitSection id="partenaires" aria-labelledby="partenaires-title">
      <div>
        <Eyebrow>Individuel et collectif</Eyebrow>
        <SectionTitle id="partenaires-title">
          Partenaires <mark>culturels</mark>
        </SectionTitle>
      </div>
      <SectionDefinition>{PARTNERS_DEFINITION}</SectionDefinition>
      <Grid>
        <ZoneCard
          id="vol"
          title="Partenaires actifs par volet"
          glossaryAnchor="partenaire"
          zones={zones}>
          {schemes}
        </ZoneCard>
        <ZoneCard
          id="typ"
          title="Partenaires actifs par type de lieu"
          zones={zones}>
          {types}
        </ZoneCard>
      </Grid>
      <ZoneCard
        id="rec"
        title="Réservations reçues par les lieux du territoire, depuis 2022"
        zones={zones}>
        {bookings}
      </ZoneCard>
    </PortraitSection>
  )
}

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 32.5rem), 1fr));
  align-items: start;
  gap: 1.5rem;
`

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`
