import React from 'react'
import Link from 'next/link'
import styled, { css } from 'styled-components'

import { Conteneur, Surtitre } from './styles'
import type { Blocks, Territoire } from '@/lib/portraits/contrat'
import { NIVEAUX, phraseIntroduction } from '@/lib/portraits/textes'

type Props = {
  territoire: Territoire
  parent: Territoire | null
  lienRetour: { label: string; href: string }
  blocks: Blocks
}

export function EnTeteFiche(props: Props) {
  const { territoire, parent, lienRetour, blocks } = props
  return (
    <Racine>
      <Retour href={lienRetour.href}>
        <span aria-hidden="true">←</span> {lienRetour.label}
      </Retour>
      <Surtitre>Portrait de territoire · {NIVEAUX[territoire.level]}</Surtitre>
      <Titre>{territoire.label}</Titre>
      <Introduction>
        {phraseIntroduction(territoire, parent, blocks)}
      </Introduction>
    </Racine>
  )
}

const Racine = styled(Conteneur)`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding-top: 2.5rem;
`

const Retour = styled(Link)`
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
`

const Titre = styled.h1`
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
