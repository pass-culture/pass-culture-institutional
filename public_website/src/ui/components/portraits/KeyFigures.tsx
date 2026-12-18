import React, { useState } from 'react'
import styled, { css } from 'styled-components'

import { StatTiles } from './StatTiles'
import { Container, PrintOnly, screenOnly, SectionTitle } from './styles'
import type { Blocks, KeyFigure, Territory } from '@/lib/portraits/contract'
import { KEY_FIGURE_EMOJIS } from '@/lib/portraits/texts'
import { formatShort, readKeyFigure } from '@/lib/portraits/values'
import { OutlinedText } from '@/ui/components/OutlinedText'

type Props = {
  territory: Territory
  figures: KeyFigure[]
  blocks: Blocks
  home?: boolean // accueil : « La France, c'est… »
}

const VISIBLE = 3

// « Rhône, c'est… » : chiffres clés de manifest.key_figures, trois visibles, les
// flèches avançant d'un chiffre ; jusqu'à trois chiffres (accueil), une simple grille.
// Sous 1 000 px, tous les chiffres sont en grille. Sur papier, ils sont tous en tuiles.
export function KeyFigures(props: Props) {
  const { territory, figures, blocks, home = false } = props
  const [first, setFirst] = useState(0)
  const lastFirst = Math.max(0, figures.length - VISIBLE)
  const titleId = `chiffres-cles-${territory.code}`

  return (
    <React.Fragment>
      <Band aria-labelledby={titleId}>
        <Inner $home={home}>
          <Heading>
            <SectionTitle id={titleId}>
              {home && 'La '}
              <mark>{territory.label}</mark>, c’est…
            </SectionTitle>
            {lastFirst > 0 && (
              <Arrows>
                <Arrow
                  type="button"
                  aria-label="Chiffre précédent"
                  aria-controls={`${titleId}-liste`}
                  aria-disabled={first === 0}
                  onClick={() => setFirst(Math.max(0, first - 1))}>
                  <ArrowIcon d="M19 12H5M12 19l-7-7 7-7" />
                </Arrow>
                <Arrow
                  type="button"
                  aria-label="Chiffre suivant"
                  aria-controls={`${titleId}-liste`}
                  aria-disabled={first === lastFirst}
                  onClick={() => setFirst(Math.min(lastFirst, first + 1))}>
                  <ArrowIcon d="M5 12h14M12 5l7 7-7 7" />
                </Arrow>
              </Arrows>
            )}
          </Heading>
          <Viewport $carousel={lastFirst > 0}>
            <Track
              id={`${titleId}-liste`}
              $carousel={lastFirst > 0}
              style={{
                transform: `translateX(calc(${-first} * (${CARD_WIDTH} + ${CARD_GAP})))`,
              }}>
              {figures.map((figure) => {
                const { value, unit } = readKeyFigure(blocks, figure)
                const emojis = KEY_FIGURE_EMOJIS[figure.series ?? figure.field]
                return (
                  <Card
                    key={`${figure.block}-${figure.series ?? figure.field}`}>
                    {emojis && (
                      <Emojis aria-hidden="true">
                        {emojis.map((emoji) => (
                          <OutlinedText key={emoji}>{emoji}</OutlinedText>
                        ))}
                      </Emojis>
                    )}
                    <Value>
                      {value === null ? 'n.c.' : formatShort(value, unit)}
                    </Value>
                    <Label>{figure.label}</Label>
                  </Card>
                )
              })}
            </Track>
          </Viewport>
        </Inner>
      </Band>
      <PrintOnly>
        <OnPaper>
          <PaperTitle>
            {home && 'La '}
            <strong>{territory.label}</strong>, c’est…
          </PaperTitle>
          <StatTiles
            tiles={figures.map((figure) => ({
              data: readKeyFigure(blocks, figure),
              label: figure.label,
            }))}
          />
        </OnPaper>
      </PrintOnly>
    </React.Fragment>
  )
}

function ArrowIcon(props: { d: string }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false">
      <path d={props.d} />
    </svg>
  )
}

// Sous ce seuil, plus de carrousel : tous les chiffres en grille.
const GRID_BELOW = '62.5rem'

// Trois cartes et leurs deux écarts remplissent la colonne du Container. Les
// pourcentages se rapportent à la piste, aussi large que cette colonne.
const CARD_GAP = '1.5rem'
const CARD_WIDTH = `((100% - 2 * ${CARD_GAP}) / ${VISIBLE})`

// Le bandeau sert de conteneur de requête : 100cqw est sa largeur, celle de la page
// sans la barre de défilement.
const Band = styled.section`
  ${({ theme }) => css`
    margin-top: 4rem;
    background: ${theme.colors.lightBlue};
    container-type: inline-size;
    ${screenOnly}
  `}
`

const Inner = styled(Container)<{ $home: boolean }>`
  display: flex;
  flex-direction: column;
  gap: ${({ $home }) => ($home ? '2.5rem' : '2rem')};
  padding-block: 3.5rem;
`

const Heading = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
`

const Arrows = styled.div`
  display: flex;
  gap: 0.5rem;

  @media (width < ${GRID_BELOW}) {
    display: none;
  }
`

// Désactivée, la flèche reste focalisable (aria-disabled) : le focus ne se perd pas
// quand on arrive au bout.
const Arrow = styled.button`
  ${({ theme }) => css`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 3.5rem;
    height: 3.5rem;
    border: 1px solid #7d7d7d;
    border-radius: 50%;
    background: ${theme.colors.white};
    box-shadow: 0 0 30px 0 ${theme.colors.darkGray};
    color: ${theme.colors.black};
    cursor: pointer;

    &[aria-disabled='true'] {
      border-color: ${theme.colors.darkGray};
      background: ${theme.colors.lightBlue};
      color: #7d7d7d;
      cursor: default;
    }
  `}
`

// En carrousel, la fenêtre déborde du Container jusqu'aux bords du bandeau : les
// cartes voisines dépassent à gauche et à droite, la première reste alignée sur le titre.
const BLEED = `(max(0px, (100cqw - 77rem) / 2) + 2rem)`

const Viewport = styled.div<{ $carousel: boolean }>`
  min-width: 0;
  overflow: hidden;

  ${({ $carousel }) =>
    $carousel &&
    css`
      @media (width >= ${GRID_BELOW}) {
        margin-inline: calc(-1 * ${BLEED});
        padding-inline: calc(${BLEED});
      }
    `}
`

const Track = styled.ul<{ $carousel: boolean }>`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17.5rem), 1fr));
  gap: ${CARD_GAP};
  list-style: none;

  ${({ $carousel }) =>
    $carousel &&
    css`
      @media (width >= ${GRID_BELOW}) {
        display: flex;
        transition: transform 0.4s ease;

        & > li {
          flex: 0 0 calc(${CARD_WIDTH});
        }
      }

      @media (width < ${GRID_BELOW}) {
        grid-template-columns: repeat(
          auto-fit,
          minmax(min(100%, 16.25rem), 1fr)
        );
        transform: none !important;
      }

      @media (prefers-reduced-motion: reduce) {
        transition: none;
      }
    `}
`

const Card = styled.li`
  ${({ theme }) => css`
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    min-height: 18.75rem;
    padding: 2rem 3rem;
    box-sizing: border-box;
    border-radius: 0.625rem;
    background: ${theme.colors.secondary}20;
  `}
`

const Emojis = styled.p`
  display: flex;
  margin-bottom: 0.5rem;
  font-size: 2.5rem;
  line-height: 1;

  span:nth-child(2) {
    transform: translateY(0.875rem);
  }
`

const Value = styled.p`
  ${({ theme }) => css`
    margin: 1.5rem 0 0.25rem;
    font-size: 2.5rem;
    line-height: 1.25;
    font-weight: ${theme.fonts.weights.semiBold};
    color: ${theme.colors.secondary};
  `}
`

const Label = styled.p`
  ${({ theme }) => css`
    font-size: ${theme.fonts.sizes.s};
    line-height: 1.75rem;
    font-weight: ${theme.fonts.weights.medium};
  `}
`

const OnPaper = styled(Container)`
  padding-top: 2.5rem;
  break-inside: avoid;
`

const PaperTitle = styled.h2`
  ${({ theme }) => css`
    margin-bottom: 1.5rem;
    font-size: ${theme.fonts.sizes['2xl']};
    font-weight: ${theme.fonts.weights.medium};
    color: ${theme.colors.secondary};
  `}
`
