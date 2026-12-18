import React from 'react'
import Link from 'next/link'
import styled, { css } from 'styled-components'

import { screenOnly } from './styles'

type Crumb = { label: string; href: string }

// Placé par l'en-tête de la page, sous son texte d'introduction.
export function Breadcrumb(props: { links: Crumb[]; current: string }) {
  const { links, current } = props
  return (
    <nav aria-label="Fil d’Ariane">
      <List>
        {links.map((link) => (
          <React.Fragment key={link.href}>
            <li>
              <CrumbLink href={link.href} data-label={link.label}>
                {link.label}
              </CrumbLink>
            </li>
            <Separator aria-hidden="true">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                focusable="false">
                <path d="m9 6 6 6-6 6" />
              </svg>
            </Separator>
          </React.Fragment>
        ))}
        <Current aria-current="page">{current}</Current>
      </List>
    </nav>
  )
}

const List = styled.ol`
  ${({ theme }) => css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem 0.625rem;
    list-style: none;
    ${screenOnly}
    font-size: 0.8125rem;
    line-height: 1.3;
    font-weight: ${theme.fonts.weights.medium};
    color: ${theme.colors.black};
  `}
`

const underlined = css`
  ${({ theme }) => css`
    font-weight: ${theme.fonts.weights.semiBold};
    color: ${theme.colors.primary};
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.5rem;
  `}
`

// Le libellé en gras, invisible et sans hauteur, réserve la largeur du survol :
// le fil ne bouge pas quand un lien passe en gras.
const CrumbLink = styled(Link)`
  ${({ theme }) => css`
    display: flex;
    flex-direction: column;
    align-items: center;
    color: inherit;
    text-decoration: none;

    &::before {
      content: attr(data-label);
      height: 0;
      overflow: hidden;
      visibility: hidden;
      font-weight: ${theme.fonts.weights.semiBold};
      pointer-events: none;
      user-select: none;
    }

    &:hover {
      ${underlined}
    }
  `}
`

const Separator = styled.li`
  ${({ theme }) => css`
    display: flex;
    color: ${theme.colors.secondary};

    svg {
      display: block;
    }
  `}
`

const Current = styled.li`
  ${underlined}
`
