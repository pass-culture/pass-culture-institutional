import React from 'react'
import styled, { css } from 'styled-components'

import { ValeurOuNc } from './ValeurOuNc'
import type { ValeurAffichee } from '@/lib/portraits/valeurs'

type Tuile = { donnee: ValeurAffichee; libelle: string }

export function Tuiles(props: { tuiles: Tuile[] }) {
  return (
    <Grille>
      {props.tuiles.map((tuile) => (
        <Element key={tuile.libelle}>
          <Chiffre>
            <ValeurOuNc donnee={tuile.donnee} />
          </Chiffre>
          <Libelle>{tuile.libelle}</Libelle>
        </Element>
      ))}
    </Grille>
  )
}

const Grille = styled.ul`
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

const Chiffre = styled.p`
  ${({ theme }) => css`
    font-size: 2rem;
    line-height: 1.2;
    font-weight: ${theme.fonts.weights.semiBold};
    color: ${theme.colors.secondary};
  `}
`

const Libelle = styled.p`
  ${({ theme }) => css`
    font-size: ${theme.fonts.sizes.xs};
    line-height: 1.375rem;
    font-weight: ${theme.fonts.weights.medium};
  `}
`
