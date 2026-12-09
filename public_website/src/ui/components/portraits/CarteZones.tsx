import React, { useRef, useState } from 'react'
import Link from 'next/link'
import styled, { css } from 'styled-components'

import type { Territoire } from '@/lib/portraits/contrat'
import { LEXIQUE_PATH } from '@/lib/portraits/textes'

type Props = {
  id: string
  titre: string
  ancreLexique?: string
  zones: Territoire[]
  children: (zone: Territoire) => React.ReactNode
}

// Carte d'indicateur avec le sélecteur de zone (territoire, région, France).
// Tous les panneaux sont dans le HTML statique ; seul le premier est visible.
export function CarteZones(props: Props) {
  const { id, titre, ancreLexique, zones, children } = props
  const [active, setActive] = useState(0)
  const onglets = useRef<(HTMLButtonElement | null)[]>([])

  const choisir = (index: number) => {
    setActive(index)
    onglets.current[index]?.focus()
  }

  const auClavier = (event: React.KeyboardEvent, index: number) => {
    const derniere = zones.length - 1
    const cibles: Record<string, number> = {
      ArrowRight: index === derniere ? 0 : index + 1,
      ArrowLeft: index === 0 ? derniere : index - 1,
      Home: 0,
      End: derniere,
    }
    const cible = cibles[event.key]
    if (cible === undefined) return
    event.preventDefault()
    choisir(cible)
  }

  const avecOnglets = zones.length > 1

  return (
    <Carte aria-labelledby={`${id}-titre`}>
      <EnTete>
        <Titre id={`${id}-titre`}>
          {titre}
          {ancreLexique && (
            <Definition
              href={`${LEXIQUE_PATH}#${ancreLexique}`}
              aria-label={`Définition : ${titre}`}>
              ?
            </Definition>
          )}
        </Titre>
        {avecOnglets && (
          <Onglets role="tablist" aria-label="Zone affichée">
            {zones.map((zone, index) => (
              <li role="presentation" key={zone.code}>
                <Onglet
                  ref={(element) => {
                    onglets.current[index] = element
                  }}
                  type="button"
                  role="tab"
                  id={`${id}-onglet-${zone.code}`}
                  aria-selected={index === active}
                  aria-controls={`${id}-panneau-${zone.code}`}
                  tabIndex={index === active ? 0 : -1}
                  onClick={() => setActive(index)}
                  onKeyDown={(event) => auClavier(event, index)}>
                  {zone.label}
                </Onglet>
              </li>
            ))}
          </Onglets>
        )}
      </EnTete>
      {zones.map((zone, index) => (
        <div
          key={zone.code}
          id={`${id}-panneau-${zone.code}`}
          role={avecOnglets ? 'tabpanel' : undefined}
          aria-labelledby={
            avecOnglets ? `${id}-onglet-${zone.code}` : undefined
          }
          hidden={index !== active}>
          {children(zone)}
        </div>
      ))}
    </Carte>
  )
}

const Carte = styled.article`
  ${({ theme }) => css`
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    min-width: 0;
    padding: 2rem;
    background: ${theme.colors.white};
    border: 1px solid ${theme.colors.darkGray};
    border-radius: 0.625rem;

    @media (width < ${theme.mediaQueries.mobile}) {
      padding: 1.5rem 1.25rem;
    }
  `}
`

const EnTete = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
`

const Titre = styled.h3`
  ${({ theme }) => css`
    display: flex;
    align-items: center;
    gap: 0.625rem;
    font-size: ${theme.fonts.sizes['2xl']};
    line-height: 1.35;
    font-weight: ${theme.fonts.weights.bold};
    color: ${theme.colors.secondary};
  `}
`

const Definition = styled(Link)`
  ${({ theme }) => css`
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 1.5rem;
    height: 1.5rem;
    border-radius: 50%;
    background: ${theme.colors.secondary};
    color: ${theme.colors.white};
    font-size: 0.8125rem;
    font-weight: ${theme.fonts.weights.bold};
    text-decoration: none;
  `}
`

const Onglets = styled.ul`
  display: flex;
  flex: 1 0 100%;
  flex-wrap: wrap;
  list-style: none;
`

const Onglet = styled.button`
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
  `}
`
