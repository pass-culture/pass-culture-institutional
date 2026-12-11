import React from 'react'
import styled, { css } from 'styled-components'

import { ValueOrNc } from './ValueOrNc'
import type { CountBreakdownRow, Value } from '@/lib/portraits/contract'
import { formatFull } from '@/lib/portraits/values'

// Les types de lieu n'ont pas de part : seul field='value' a un sens pour eux.
type BarRow = CountBreakdownRow & { share?: Value }

type Props = {
  rows: BarRow[]
  field?: 'value' | 'share' // valeur affichée au bout de la barre et longueur
  scale?: 'max' | 100 // ce que vaut une barre pleine : la plus grande valeur, ou 100 %
  unit?: string // si donné, le nombre s'écrit sous le libellé : « 3 721 réservations »
  variant?: 'shares' // volet collectif : libellés plus larges, part en couleur
  gridRows?: number // lignes prises dans la grille de la carte (subgrid, voir ZoneCard)
}

const OTHERS_GRAY = '#bdb8cc'

// Barres horizontales, dans l'ordre fourni par la data. « Autres » reste gris.
export function BarChart(props: Props) {
  const {
    rows,
    field = 'value',
    scale = 'max',
    unit,
    variant,
    gridRows,
  } = props
  const max =
    scale === 100 ? 100 : Math.max(0, ...rows.map((row) => row[field] ?? 0))

  return (
    <List $shares={variant === 'shares'} $gridRows={gridRows}>
      {rows.map((row) => {
        const value = row[field] ?? null
        return (
          <Row key={row.code}>
            <Label>
              {row.label}
              {unit && (
                <Detail>
                  {row.value === null
                    ? 'n.c.'
                    : `${formatFull(row.value, 'count')} ${unit}`}
                </Detail>
              )}
            </Label>
            <Track aria-hidden="true">
              <Fill
                style={{
                  width: `${max > 0 ? Math.min((value ?? 0) / max, 1) * 100 : 0}%`,
                  background:
                    row.code.toLowerCase() === 'autres'
                      ? OTHERS_GRAY
                      : undefined,
                }}
              />
            </Track>
            <Amount>
              {value === null ? (
                <ValueOrNc
                  data={{ value: null, status: 'ok', unit: 'count' }}
                />
              ) : (
                formatFull(value, field === 'share' ? 'percent' : 'count')
              )}
            </Amount>
          </Row>
        )
      })}
    </List>
  )
}

const Label = styled.span``

const Detail = styled.span`
  ${({ theme }) => css`
    display: block;
    font-size: ${theme.fonts.sizes['2xs']};
    color: #4d4d4d;
  `}
`

const Row = styled.li`
  ${({ theme }) => css`
    display: grid;
    grid-template-columns: minmax(7.5rem, 34%) 1fr 4rem;
    align-items: center;
    gap: 0.375rem 1rem;
    font-size: ${theme.fonts.sizes.xs};
    font-weight: ${theme.fonts.weights.medium};

    @media screen and (width < ${theme.mediaQueries.mobile}) {
      grid-template-columns: 1fr 4rem;

      ${Label} {
        grid-column: 1 / span 2;
      }
    }
  `}
`

const Amount = styled.span`
  ${({ theme }) => css`
    text-align: right;
    font-weight: ${theme.fonts.weights.bold};
  `}
`

const List = styled.ul<{ $shares: boolean; $gridRows?: number }>`
  ${({ theme, $shares, $gridRows }) => css`
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    list-style: none;

    ${$shares &&
    css`
      gap: 0.875rem;

      ${Row} {
        grid-template-columns: minmax(7.5rem, 44%) 1fr 3.5rem;
      }

      ${Label} {
        line-height: 1.3;
      }

      ${Amount} {
        color: ${theme.colors.secondary};
      }

      @media screen and (width < ${theme.mediaQueries.mobile}) {
        ${Row} {
          grid-template-columns: 1fr 3.5rem;
        }
      }
    `}

    ${$gridRows &&
    css`
      @media screen {
        display: grid;
        grid-row: span ${$gridRows};
        grid-template-rows: subgrid;
      }
    `}
  `}
`

const Track = styled.span`
  ${({ theme }) => css`
    position: relative;
    height: 0.75rem;
    border-radius: 0.375rem;
    background: ${theme.colors.lightBlue};
  `}
`

const Fill = styled.span`
  ${({ theme }) => css`
    position: absolute;
    inset: 0 auto 0 0;
    border-radius: 0.375rem;
    background: ${theme.colors.secondary};
  `}
`
