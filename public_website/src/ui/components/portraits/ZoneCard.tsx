import React, { useRef, useState } from 'react'
import Link from 'next/link'
import styled, { css } from 'styled-components'

import { screenOnly } from './styles'
import type { Territory } from '@/lib/portraits/contract'
import { GLOSSARY_PATH } from '@/lib/portraits/texts'

type Props = {
  id: string
  title: string
  subtitle?: string
  description?: string // phrase d'explication sous le titre, commune à toutes les zones
  glossaryAnchor?: string
  zones: Territory[]
  gridRows?: number // lignes partagées avec la carte voisine (subgrid) : en-tête compris
  children: (zone: Territory) => React.ReactNode
}

// Carte d'indicateur avec le sélecteur de zone (territoire, région, France).
// Tous les panneaux sont dans le HTML statique ; seul le premier est visible.
// À l'impression, on ne peut pas changer d'onglet : seule la zone de la fiche (la
// première) s'imprime, quel que soit l'onglet ouvert à l'écran.
export function ZoneCard(props: Props) {
  const {
    id,
    title,
    subtitle,
    description,
    glossaryAnchor,
    zones,
    gridRows,
    children,
  } = props
  const [active, setActive] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])

  const select = (index: number) => {
    setActive(index)
    tabs.current[index]?.focus()
  }

  const byKeyboard = (event: React.KeyboardEvent, index: number) => {
    const lastIndex = zones.length - 1
    const targets: Record<string, number> = {
      ArrowRight: index === lastIndex ? 0 : index + 1,
      ArrowLeft: index === 0 ? lastIndex : index - 1,
      Home: 0,
      End: lastIndex,
    }
    const target = targets[event.key]
    if (target === undefined) return
    event.preventDefault()
    select(target)
  }

  const withTabs = zones.length > 1

  return (
    <Card aria-labelledby={`${id}-title`} $rows={gridRows}>
      <Header>
        <Title id={`${id}-title`}>
          {subtitle ? (
            <span>
              {title}
              <Subtitle>{subtitle}</Subtitle>
            </span>
          ) : (
            title
          )}
        </Title>
        {glossaryAnchor && (
          <GlossaryLink
            href={`${GLOSSARY_PATH}#${glossaryAnchor}`}
            aria-label={`Voir le lexique : ${title}`}>
            Voir le lexique
          </GlossaryLink>
        )}
        {description && <Description>{description}</Description>}
        {withTabs && (
          <Tabs role="tablist" aria-label="Zone affichée">
            {zones.map((zone, index) => (
              <li role="presentation" key={zone.code}>
                <Tab
                  ref={(element) => {
                    tabs.current[index] = element
                  }}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${zone.code}`}
                  aria-selected={index === active}
                  aria-controls={`${id}-panel-${zone.code}`}
                  tabIndex={index === active ? 0 : -1}
                  onClick={() => setActive(index)}
                  onKeyDown={(event) => byKeyboard(event, index)}>
                  {zone.label}
                </Tab>
              </li>
            ))}
          </Tabs>
        )}
      </Header>
      {zones.map((zone, index) => (
        <Panel
          key={zone.code}
          $printed={index === 0}
          id={`${id}-panel-${zone.code}`}
          role={withTabs ? 'tabpanel' : undefined}
          aria-labelledby={withTabs ? `${id}-tab-${zone.code}` : undefined}
          hidden={index !== active}>
          {children(zone)}
        </Panel>
      ))}
    </Card>
  )
}

const Panel = styled.div<{ $printed: boolean }>`
  @media print {
    display: ${({ $printed }) => ($printed ? 'block' : 'none')} !important;
  }
`

// Avec gridRows, la carte prend ses lignes dans la grille parente (subgrid) : deux cartes
// côte à côte alignent leurs barres et leurs notes. Le panneau affiché s'efface
// (display: contents) pour que ses enfants occupent ces lignes. À l'écran seulement :
// sur papier, les cartes s'empilent.
const Card = styled.article<{ $rows?: number }>`
  ${({ theme, $rows }) => css`
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    min-width: 0;
    padding: 2rem;
    background: ${theme.colors.white};
    border: 1px solid ${theme.colors.darkGray};
    border-radius: 0.625rem;

    @media screen and (width < ${theme.mediaQueries.mobile}) {
      padding: 1.5rem 1.25rem;
    }

    @media print {
      padding: 1.25rem 1.5rem;
      break-inside: avoid;
    }

    ${$rows &&
    css`
      @media screen {
        display: grid;
        grid-row: span ${$rows};
        grid-template-rows: subgrid;
        row-gap: 1.5rem;

        ${Panel}:not([hidden]) {
          display: contents;
        }
      }
    `}
  `}
`

// Titre à gauche, lien vers le lexique en haut à droite, y compris en mobile ; puis
// l'explication et les onglets, chacun sur toute la ligne. L'en-tête reste en ligne :
// en colonne, la base de 100 % des onglets se calculerait sur sa hauteur et les
// pousserait hors de la carte quand la grille fixe cette hauteur.
const Header = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 1rem;
`

const Title = styled.h3`
  ${({ theme }) => css`
    display: flex;
    flex: 1 1 0;
    align-items: center;
    gap: 0.625rem;
    min-width: 0;
    font-size: ${theme.fonts.sizes['2xl']};
    line-height: 1.35;
    font-weight: ${theme.fonts.weights.bold};
    color: ${theme.colors.secondary};

    @media screen and (width <= 43.75rem) {
      font-size: ${theme.fonts.sizes.l};
    }
  `}
`

const Description = styled.p`
  ${({ theme }) => css`
    flex: 1 0 100%;
    font-size: ${theme.fonts.sizes.xs};
    line-height: 1.5;
    font-weight: ${theme.fonts.weights.medium};
    color: #4d4d4d;
  `}
`

const Subtitle = styled.span`
  ${({ theme }) => css`
    display: block;
    margin-top: 0.25rem;
    font-size: ${theme.fonts.sizes.xs};
    line-height: 1.4;
    font-weight: ${theme.fonts.weights.medium};
    color: #4d4d4d;
  `}
`

const GlossaryLink = styled(Link)`
  ${({ theme }) => css`
    display: inline-flex;
    flex: none;
    align-items: center;
    margin-left: auto;
    min-height: 1.5rem;
    font-size: ${theme.fonts.sizes.xs};
    line-height: 1.4;
    font-weight: ${theme.fonts.weights.semiBold};
    color: ${theme.colors.secondary};
    text-decoration: underline;
    text-underline-offset: 3px;
  `}
  ${screenOnly}
`

const Tabs = styled.ul`
  display: flex;
  flex: 1 0 100%;
  flex-wrap: wrap;
  list-style: none;
  ${screenOnly}
`

const Tab = styled.button`
  ${({ theme }) => css`
    margin-right: 1.25rem;
    padding: 0.75rem 0.25rem;
    border: 0;
    border-bottom: 1px solid transparent;
    background: none;
    font: inherit;
    font-size: ${theme.fonts.sizes.xl};
    font-weight: ${theme.fonts.weights.bold};
    text-transform: uppercase;
    text-align: left;
    color: #4d4d4d;
    cursor: pointer;

    &[aria-selected='true'] {
      border-bottom-color: ${theme.colors.secondary};
      color: ${theme.colors.secondary};
    }

    &:hover {
      border-bottom-color: ${theme.colors.primary};
      color: ${theme.colors.primary};
    }
  `}
`
