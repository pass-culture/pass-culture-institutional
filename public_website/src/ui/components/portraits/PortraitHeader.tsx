import React from 'react'
import Link from 'next/link'
import styled, { css } from 'styled-components'

import { FranceMap, RegionMap } from './Maps'
import { Container, Eyebrow, PrintOnly, screenOnly } from './styles'
import type { Blocks, Territory } from '@/lib/portraits/contract'
import type { HeaderMap } from '@/lib/portraits/maps'
import {
  introSentence,
  LEVELS,
  PORTRAITS_PATH,
  SITE_URL,
} from '@/lib/portraits/texts'
import { Button } from '@/ui/components/button/Button'

type Props = {
  territory: Territory
  parent: Territory | null
  backLink: { label: string; href: string }
  blocks: Blocks
  map: HeaderMap | null
  lastMonthLabel: string
}

export function PortraitHeader(props: Props) {
  const { territory, parent, backLink, blocks, map, lastMonthLabel } = props
  // Sur papier, plus de lien ni de fil d'Ariane : la mention dit d'où vient la fiche.
  const address = `${SITE_URL}${PORTRAITS_PATH}/${territory.slug}`.replace(
    /^https?:\/\//,
    ''
  )
  return (
    <Root>
      <TextColumn>
        <PrintOnly>
          <PaperNote>
            Observatoire du pass Culture · Données à {lastMonthLabel} ·{' '}
            {address}
          </PaperNote>
        </PrintOnly>
        <Back href={backLink.href}>
          <span aria-hidden="true">←</span> {backLink.label}
        </Back>
        <Eyebrow>Portrait de territoire · {LEVELS[territory.level]}</Eyebrow>
        <Title>{territory.label}</Title>
        <Introduction>{introSentence(territory, parent, blocks)}</Introduction>
        <PdfAction>
          {/* Ouvre l'impression du navigateur, qui propose « Enregistrer au format PDF ». */}
          <Button variant="quaternary" onClick={() => window.print()}>
            Télécharger en PDF
          </Button>
        </PdfAction>
      </TextColumn>
      {map && (
        <MapZone>
          {map.kind === 'france' ? (
            <FranceMap map={map.shapes} territories={map.territories} />
          ) : (
            <RegionMap
              map={map.shapes}
              territories={map.territories}
              current={map.current}
            />
          )}
        </MapZone>
      )}
    </Root>
  )
}

const Root = styled(Container)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 3rem 5rem;
  padding-top: 2.5rem;

  @media print {
    gap: 1.5rem;
    padding-top: 0;
  }
`

const TextColumn = styled.div`
  display: flex;
  flex: 1 1 23.75rem;
  flex-direction: column;
  align-items: flex-start;
`

const MapZone = styled.div`
  flex: 1 1 26.25rem;
  min-width: 0;

  /* Sur papier, la carte laisse la place aux chiffres clés sur la première page. */
  @media print {
    max-width: 30rem;
    margin: 0 auto;
  }
`

const Back = styled(Link)`
  ${({ theme }) => css`
    display: inline-flex;
    align-items: center;
    gap: 0.625rem;
    margin-bottom: 2rem;
    padding: 0.625rem 1.25rem;
    border: 1px solid ${theme.colors.purple};
    border-radius: 2rem;
    font-size: ${theme.fonts.sizes.xs};
    font-weight: ${theme.fonts.weights.medium};
    color: ${theme.colors.purple};
    text-decoration: none;
  `}
  ${screenOnly}
`

const PdfAction = styled.div`
  margin-top: 2rem;
  ${screenOnly}
`

const PaperNote = styled.p`
  ${({ theme }) => css`
    margin-bottom: 1.5rem;
    font-size: ${theme.fonts.sizes['2xs']};
    font-weight: ${theme.fonts.weights.medium};
    color: #4d4d4d;
  `}
`

const Title = styled.h1`
  ${({ theme }) => css`
    margin: 1rem 0 2rem;
    font-size: clamp(1.875rem, 4vw, 3.5rem);
    line-height: 1.3;
    font-weight: ${theme.fonts.weights.bold};
    color: ${theme.colors.secondary};
  `}
`

const Introduction = styled.p`
  ${({ theme }) => css`
    max-width: 43rem;
    font-size: ${theme.fonts.sizes.m};
    line-height: 1.875rem;
    font-weight: ${theme.fonts.weights.medium};
  `}
`
