import React from 'react'
import styled, { css } from 'styled-components'

import { ValueOrNc } from './ValueOrNc'
import type { DisplayedValue } from '@/lib/portraits/values'

type Tile = { data: DisplayedValue; label: string }

export function StatTiles(props: { tiles: Tile[] }) {
  return (
    <Grid>
      {props.tiles.map((tile) => (
        <Element key={tile.label}>
          <Figure>
            <ValueOrNc data={tile.data} />
          </Figure>
          <Label>{tile.label}</Label>
        </Element>
      ))}
    </Grid>
  )
}

const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(10.625rem, 1fr));
  gap: 1rem;
  list-style: none;
`

const Element = styled.li`
  ${({ theme }) => css`
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
    padding: 1.25rem 1.5rem;
    background: ${theme.colors.lightBlue};
    border-radius: 0.625rem;
  `}
`

const Figure = styled.p`
  ${({ theme }) => css`
    font-size: 2rem;
    line-height: 1.2;
    font-weight: ${theme.fonts.weights.semiBold};
    color: ${theme.colors.secondary};
  `}
`

const Label = styled.p`
  ${({ theme }) => css`
    font-size: ${theme.fonts.sizes.xs};
    line-height: 1.375rem;
    font-weight: ${theme.fonts.weights.medium};
  `}
`
