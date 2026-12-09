import React from 'react'
import Link from 'next/link'
import styled, { css } from 'styled-components'

import { Conteneur } from './styles'

type Lien = { label: string; href: string }

export function FilAriane(props: { liens: Lien[]; courant: string }) {
  const { liens, courant } = props
  return (
    <Conteneur as="nav" aria-label="Fil d’Ariane">
      <Liste>
        {liens.map((lien) => (
          <React.Fragment key={lien.href}>
            <li>
              <Link href={lien.href}>{lien.label}</Link>
            </li>
            <li aria-hidden="true">›</li>
          </React.Fragment>
        ))}
        <li aria-current="page">{courant}</li>
      </Liste>
    </Conteneur>
  )
}

const Liste = styled.ol`
  ${({ theme }) => css`
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    padding-top: 1.5rem;
    list-style: none;
    font-size: ${theme.fonts.sizes.xs};
    font-weight: ${theme.fonts.weights.medium};
    color: #4d4d4d;

    a {
      color: inherit;
    }

    [aria-current='page'] {
      color: ${theme.colors.black};
      font-weight: ${theme.fonts.weights.semiBold};
    }
  `}
`
