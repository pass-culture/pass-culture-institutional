import React from 'react'
import styled, { css, DefaultTheme } from 'styled-components'

import { Container, SectionTitle } from './styles'
import { PORTRAIT_CONTENTS } from '@/lib/portraits/texts'
import { OutlinedText } from '@/ui/components/OutlinedText'

// Fonds des quatre cartes, dans l'ordre des maquettes.
const BACKGROUNDS: (keyof DefaultTheme['colors'])[] = [
  'lightLila',
  'gold',
  'sky',
  'aquamarine',
]

export function PortraitContents() {
  return (
    <Root as="section" aria-labelledby="contenu-fiches">
      <SectionTitle id="contenu-fiches">
        Ce que vous trouverez dans <mark>chaque fiche</mark>
      </SectionTitle>
      <Introduction>
        Chaque fiche présente les chiffres de la région ou du département,
        toujours à côté de la référence nationale. Les graphiques permettent de
        passer d’une zone à l’autre pour comparer. Les données démarrent en
        janvier 2022, année d’ouverture du pass Culture aux 15-17 ans et de la
        généralisation de la part collective.
      </Introduction>
      <Grid>
        {PORTRAIT_CONTENTS.map((part, i) => (
          <Part
            key={part.title}
            $background={BACKGROUNDS[i % BACKGROUNDS.length] ?? 'lila'}>
            <Illustration>
              <TopEmoji>{part.emojis[0]}</TopEmoji>
              <BottomEmoji>{part.emojis[1]}</BottomEmoji>
              <h3>{part.title}</h3>
            </Illustration>
            <p>{part.text}</p>
          </Part>
        ))}
      </Grid>
    </Root>
  )
}

const Root = styled(Container)`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding-block: 6.25rem;

  @media print {
    padding-block: 2.5rem 0;
  }
`

const Introduction = styled.p`
  ${({ theme }) => css`
    max-width: 48rem;
    margin-bottom: 1.5rem;
    font-size: ${theme.fonts.sizes.l};
    line-height: 2;
    font-weight: ${theme.fonts.weights.medium};
  `}
`

const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
  gap: 1.5rem;
  list-style: none;
`

const Part = styled.li<{ $background: keyof DefaultTheme['colors'] }>`
  ${({ theme, $background }) => css`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.5rem;
    min-height: 23.75rem;
    padding: 2rem 1.5rem 3rem;
    box-sizing: border-box;
    border-radius: 0.625rem;
    background: ${theme.colors[$background]};
    text-align: center;
    break-inside: avoid;

    p {
      max-width: 15rem;
      font-size: ${theme.fonts.sizes.s};
      line-height: 1.625rem;
      font-weight: ${theme.fonts.weights.medium};
      color: ${theme.colors.black};
    }

    @media print {
      min-height: 0;
    }
  `}
`

// Le titre penché entre deux emojis, comme une étiquette.
const Illustration = styled.div`
  ${({ theme }) => css`
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 10.625rem;

    h3 {
      font-size: 1.75rem;
      line-height: 1.1;
      font-weight: ${theme.fonts.weights.bold};
      letter-spacing: -0.5px;
      color: ${theme.colors.secondary};
      transform: rotate(-3deg);
    }
  `}
`

const emoji = css`
  position: absolute;
  line-height: 1;
  filter: drop-shadow(-4px 10px 14px rgba(0, 0, 0, 0.3));
`

const TopEmoji = styled(OutlinedText)`
  ${emoji}
  top: 0.5rem;
  right: 0.5rem;
  font-size: 2.5rem;
  transform: rotate(10deg);
`

const BottomEmoji = styled(OutlinedText)`
  ${emoji}
  bottom: 0.25rem;
  left: 0;
  font-size: 2.25rem;
  transform: rotate(-10deg);
`
