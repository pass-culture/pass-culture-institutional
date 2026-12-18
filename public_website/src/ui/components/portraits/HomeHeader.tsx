import React from 'react'
import styled, { css } from 'styled-components'

import { FranceMap } from './Maps'
import {
  Container,
  HeroCrumbs,
  heroGrid,
  HeroMap,
  HeroText,
  screenOnly,
} from './styles'
import type { Territory } from '@/lib/portraits/contract'
import type { FranceShapes } from '@/lib/portraits/maps'
import { GLOSSARY_PATH, PORTRAITS_PATH } from '@/lib/portraits/texts'
import { Button } from '@/ui/components/button/Button'

type Props = {
  france: Territory
  territories: Territory[]
  introduction: string
  map: FranceShapes
  breadcrumb: React.ReactNode
}

export function HomeHeader(props: Props) {
  const { france, territories, introduction, map, breadcrumb } = props
  return (
    <Root>
      <HeroText>
        <Title>
          Portraits de <mark>territoires</mark>
        </Title>
        <Introduction>{introduction}</Introduction>
        <Actions>
          <Button href={`${PORTRAITS_PATH}/${france.slug}`}>
            Voir le bilan national <span aria-hidden="true">→</span>
          </Button>
          <Button href={GLOSSARY_PATH} variant="quaternary">
            Lexique et références
          </Button>
        </Actions>
      </HeroText>
      <MapZone>
        <FranceMap map={map} territories={territories} />
      </MapZone>
      <HeroCrumbs>{breadcrumb}</HeroCrumbs>
    </Root>
  )
}

const Root = styled(Container)`
  ${heroGrid(25, 27.5)}
`

const Title = styled.h1`
  ${({ theme }) => css`
    margin-bottom: 2rem;
    font-size: clamp(1.875rem, 4vw, 3.5rem);
    line-height: 1.3;
    font-weight: ${theme.fonts.weights.bold};
    color: ${theme.colors.secondary};
  `}
`

const Introduction = styled.p`
  ${({ theme }) => css`
    max-width: 40rem;
    margin-bottom: 2.5rem;
    font-size: ${theme.fonts.sizes.m};
    line-height: 1.875rem;
    font-weight: ${theme.fonts.weights.medium};
  `}
`

// Sur papier, les liens ne mènent nulle part.
const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  ${screenOnly}
`

const MapZone = styled(HeroMap)`
  @media print {
    max-width: 26rem;
    margin: 0 auto;
  }
`
