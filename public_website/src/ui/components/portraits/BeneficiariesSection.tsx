import React from 'react'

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
  BENEFICIARIES_DEFINITION,
  COVERAGE_DESCRIPTION,
  TOOLTIPS,
} from '@/lib/portraits/texts'
import { readField } from '@/lib/portraits/values'

type Props = { zones: Territory[]; blocks: Record<Code, Blocks> }

const COVERAGE_COLORS: Record<string, string> = {
  '19': '#320096', // 18 ans
  '18': '#eb0055', // 17 ans
}

export function BeneficiariesSection(props: Props) {
  const { zones, blocks } = props

  const figures = (zone: Territory) => {
    const b = blocks[zone.code]
    if (!b) return null
    const tile = (field: string, label: string) => ({
      data: readField(b, 'beneficiary', field),
      label,
    })
    return (
      <StatTiles
        tiles={[
          tile('total_beneficiaries', 'jeunes crédités depuis 2021'),
          tile('total_actual_beneficiaries', 'bénéficiaires actuels'),
          tile(
            'share_in_qpv',
            'des actuels en quartier prioritaire de la ville (QPV)'
          ),
          tile('share_rural', 'des actuels en zone rurale'),
        ]}
      />
    )
  }

  const coverage = (zone: Territory) => {
    const block = blocks[zone.code]?.beneficiary_coverage
    if (!block) return null
    if (block.secret_status) return <p>{TOOLTIPS[block.secret_status]}</p>
    return (
      <LineChart
        title={`Taux de couverture ${zone.label_in}`}
        unit="percent"
        series={block.series.map((line) => ({
          ...line,
          color: COVERAGE_COLORS[line.code] ?? '#8456e1',
          dashed: line.code === '18',
        }))}
      />
    )
  }

  return (
    <PortraitSection id="beneficiaires" aria-labelledby="beneficiaires-title">
      <div>
        <Eyebrow>Part individuelle</Eyebrow>
        <SectionTitle id="beneficiaires-title">
          <mark>Bénéficiaires</mark>
        </SectionTitle>
      </div>
      <SectionDefinition>{BENEFICIARIES_DEFINITION}</SectionDefinition>
      <ZoneCard
        id="ben"
        title="Les bénéficiaires en chiffres"
        glossaryAnchor="beneficiaire"
        zones={zones}>
        {figures}
      </ZoneCard>
      <ZoneCard
        id="cov"
        title="Taux de couverture"
        description={COVERAGE_DESCRIPTION}
        glossaryAnchor="couverture"
        zones={zones}>
        {coverage}
      </ZoneCard>
    </PortraitSection>
  )
}
