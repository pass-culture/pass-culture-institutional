import React from 'react'
import styled, { css } from 'styled-components'

import { ChartTooltip, cssNumber, DIVIDER } from './styles'
import { ValueOrNc } from './ValueOrNc'
import type { BreakdownRow } from '@/lib/portraits/contract'
import {
  type DisplayedValue,
  formatFull,
  formatShort,
} from '@/lib/portraits/values'

export type DonutSlice = BreakdownRow & { color: string }

type Props = {
  slices: DonutSlice[]
  center: { data: DisplayedValue; label: string }
  unit: string // sous chaque part de la légende : « 1 062 partenaires »
  large?: boolean // carte pleine largeur : anneau de 380 px, légende centrée à côté
}

// Géométrie de la maquette : anneau de rayons 100 et 62 dans un carré de 220.
const MIDDLE = 110
const RADIUS = 100
const INNER_RADIUS = 62

function point(radius: number, fraction: number) {
  const angle = 2 * Math.PI * fraction
  const x = MIDDLE + radius * Math.sin(angle)
  const y = MIDDLE - radius * Math.cos(angle)
  return `${x.toFixed(2)},${y.toFixed(2)}`
}

// Secteur entre deux fractions du tour, dans le sens horaire depuis midi.
function sector(start: number, end: number): string {
  const arcEnd = Math.min(end, start + 0.99999) // un arc ne peut pas faire le tour complet
  const largeArc = arcEnd - start > 0.5 ? 1 : 0
  return [
    `M${point(RADIUS, start)}`,
    `A${RADIUS},${RADIUS} 0 ${largeArc} 1 ${point(RADIUS, arcEnd)}`,
    `L${point(INNER_RADIUS, arcEnd)}`,
    `A${INNER_RADIUS},${INNER_RADIUS} 0 ${largeArc} 0 ${point(INNER_RADIUS, start)}`,
    'Z',
  ].join('')
}

// Bulle du survol, posée sur le bord extérieur au milieu de la part : à droite du point
// sur la moitié droite, à gauche sur la moitié gauche, centrée en haut et en bas.
function tooltipPlacement(fraction: number) {
  const angle = 2 * Math.PI * fraction
  const sin = Math.sin(angle)
  const cos = Math.cos(angle)
  const vertical = cos > 0 ? 'calc(-100% + 24px)' : '-24px'
  const transform =
    Math.abs(sin) < 0.2
      ? `translate(-50%, ${vertical})`
      : sin > 0
        ? 'translate(-24px, -50%)'
        : 'translate(calc(-100% + 24px), -50%)'
  return {
    left: `${cssNumber(((MIDDLE + RADIUS * sin) / (2 * MIDDLE)) * 100)}%`,
    top: `${cssNumber(((MIDDLE - RADIUS * cos) / (2 * MIDDLE)) * 100)}%`,
    transform,
  }
}

function sectors(slices: DonutSlice[]) {
  const total = slices.reduce((sum, slice) => sum + (slice.value ?? 0), 0)
  const result: (DonutSlice & { d: string; middle: number })[] = []
  if (total <= 0) return result
  let cumulative = 0
  for (const slice of slices) {
    if (!slice.value) continue
    const start = cumulative / total
    cumulative += slice.value
    const end = cumulative / total
    result.push({ ...slice, d: sector(start, end), middle: (start + end) / 2 })
  }
  return result
}

// Répartition en anneau avec sa légende. Le total est écrit en HTML au centre,
// la légende porte les valeurs : le dessin est décoratif pour les lecteurs d'écran.
export function DonutChart(props: Props) {
  const { slices, center, unit, large = false } = props
  const drawn = sectors(slices)

  return (
    <Layout $large={large}>
      <Chart $slices={drawn.length}>
        <svg viewBox="0 0 220 220" aria-hidden="true" focusable="false">
          <Track cx={MIDDLE} cy={MIDDLE} r={(RADIUS + INNER_RADIUS) / 2} />
          {drawn.map((s, index) => (
            <path key={s.code} d={s.d} fill={s.color} data-slice={index} />
          ))}
        </svg>
        <Center>
          <strong>
            <ValueOrNc data={center.data} thousandsThreshold={10_000} />
          </strong>
          <span>{center.label}</span>
        </Center>
        {drawn.map((s, index) =>
          s.share === null ? null : (
            <SliceTooltip
              key={s.code}
              aria-hidden="true"
              data-tooltip={index}
              style={tooltipPlacement(s.middle)}>
              <span>{s.label}</span>
              <span>{formatShort(s.share, 'percent')}</span>
            </SliceTooltip>
          )
        )}
      </Chart>
      <Legend>
        {slices.map((slice) => (
          <li key={slice.code}>
            <Dot aria-hidden="true" style={{ background: slice.color }} />
            <Share>
              {slice.share === null ? (
                <ValueOrNc
                  data={{ value: null, status: 'ok', unit: 'percent' }}
                />
              ) : (
                <React.Fragment>
                  {formatShort(slice.share, 'count')}
                  <small>&nbsp;%</small>
                </React.Fragment>
              )}
            </Share>
            <Name>
              <span>{slice.label}</span>
              <Detail>
                {slice.value === null
                  ? 'n.c.'
                  : `${formatFull(slice.value, 'count')} ${unit}`}
              </Detail>
            </Name>
          </li>
        ))}
      </Legend>
    </Layout>
  )
}

// La bulle d'une part n'apparaît qu'au survol de cette part (CSS seul, sans état).
const Chart = styled.div<{ $slices: number }>`
  position: relative;
  z-index: 1;
  flex: 0 0 13.125rem;
  max-width: 100%;
  container-type: inline-size;

  svg {
    display: block;
    width: 100%;
    height: auto;
  }

  ${({ $slices }) =>
    Array.from(
      { length: $slices },
      (_, index) => css`
        &:has([data-slice='${index}']:hover) [data-tooltip='${index}'] {
          visibility: visible;
          opacity: 1;
        }
      `
    )}
`

const SliceTooltip = styled(ChartTooltip)`
  visibility: hidden;
  opacity: 0;
  transition: opacity 0.12s;
`

const Track = styled.circle`
  ${({ theme }) => css`
    fill: none;
    stroke: ${theme.colors.lightBlue};
    stroke-width: ${RADIUS - INNER_RADIUS};
  `}
`

const Center = styled.p`
  ${({ theme }) => css`
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: calc(100cqi * 3 / 220);
    text-align: center;
    pointer-events: none;

    /* Tailles proportionnelles au dessin, comme le texte SVG de la maquette (26 et 11 sur 220). */
    strong {
      font-size: calc(100cqi * 26 / 220);
      line-height: 1.1;
      font-weight: ${theme.fonts.weights.bold};
      color: ${theme.colors.secondary};
    }

    span {
      font-size: calc(100cqi * 11 / 220);
      font-weight: ${theme.fonts.weights.medium};
      color: #4d4d4d;
    }
  `}
`

const Legend = styled.ul`
  flex: 1 1 14.375rem;
  max-width: 35rem;
  margin-top: 0.125rem;
  list-style: none;

  li {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    padding: 0.625rem 0;
    border-bottom: 1px solid ${DIVIDER};
  }
`

const Layout = styled.div<{ $large: boolean }>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem 1.5rem;

  ${({ $large }) =>
    $large &&
    css`
      justify-content: center;
      gap: 1.5rem 4.5rem;

      ${Chart} {
        flex-basis: 23.75rem;
      }

      ${Legend} {
        flex: 0 1 28.75rem;
        max-width: none;
        margin-top: 0;
      }

      /* Sur papier, la légende reste à côté du donut : la carte tient sur une page. */
      @media print {
        flex-wrap: nowrap;
        gap: 2.5rem;

        ${Chart} {
          flex-basis: 15rem;
        }

        ${Legend} {
          flex: 1 1 auto;
        }
      }
    `}
`

const Dot = styled.span`
  flex: none;
  width: 0.875rem;
  height: 0.875rem;
  border-radius: 50%;
`

const Share = styled.span`
  ${({ theme }) => css`
    flex: none;
    min-width: 3rem;
    font-size: 1.25rem;
    line-height: 1;
    font-weight: ${theme.fonts.weights.semiBold};
    color: ${theme.colors.secondary};

    small {
      font-size: 0.875rem;
    }
  `}
`

const Name = styled.span`
  ${({ theme }) => css`
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    min-width: 0;
    font-size: 0.875rem;
    line-height: 1.3;
    font-weight: ${theme.fonts.weights.semiBold};
    color: ${theme.colors.black};
  `}
`

const Detail = styled.span`
  ${({ theme }) => css`
    font-size: 0.75rem;
    font-weight: ${theme.fonts.weights.medium};
    color: #4d4d4d;
  `}
`
