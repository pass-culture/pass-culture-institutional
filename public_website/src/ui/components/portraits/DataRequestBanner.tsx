import React from 'react'
import styled, { css } from 'styled-components'

import { Container, screenOnly, SectionTitle, visuallyHidden } from './styles'
import { DATA_REQUEST } from '@/lib/portraits/glossary'
import { Button } from '@/ui/components/button/Button'
import { OutlinedText } from '@/ui/components/OutlinedText'

// Bandeau « Demande spécifique de data », en bas des pages Portraits : lilas sur les
// fiches, violet très pâle sur l'accueil et le lexique.
export function DataRequestBanner(props: { onPortrait?: boolean }) {
  const { onPortrait = false } = props
  const { eyebrow, title, label, href } = DATA_REQUEST
  // Un formulaire en ligne s'ouvre dans un nouvel onglet ; un e-mail, sur place
  // (le Link du site ouvrirait aussi le mailto dans un nouvel onglet).
  const external = href.startsWith('http')
  return (
    <Band aria-labelledby="demande-data-title" $onPortrait={onPortrait}>
      <Inner>
        <Text>
          <Eyebrow>{eyebrow}</Eyebrow>
          <Title id="demande-data-title">{title}</Title>
          <Button href={href} target={external ? '_blank' : '_self'}>
            {label}
            {external && (
              <React.Fragment>
                <ExternalIcon />
                <HiddenText> (nouvelle fenêtre)</HiddenText>
              </React.Fragment>
            )}
          </Button>
        </Text>
        <Illustration aria-hidden="true">
          <Envelope>📩</Envelope>
        </Illustration>
      </Inner>
    </Band>
  )
}

function ExternalIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  )
}

const Band = styled.section<{ $onPortrait: boolean }>`
  ${({ theme, $onPortrait }) => css`
    margin: 5.5rem 0 6.25rem;
    background: ${$onPortrait ? theme.colors.lightLila : '#f3edff'};
    ${screenOnly}
  `}
`

const Inner = styled(Container)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2.5rem 5.625rem;
  padding-block: 4.5rem;
`

const Text = styled.div`
  display: flex;
  flex: 1.25 1 22.5rem;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;

  a > span {
    display: inline-flex;
    align-items: center;
    gap: 0.625rem;
  }
`

const Eyebrow = styled.p`
  ${({ theme }) => css`
    font-size: ${theme.fonts.sizes.l};
    font-weight: ${theme.fonts.weights.semiBold};
    color: ${theme.colors.secondary};
  `}
`

const Title = styled(SectionTitle)`
  margin-bottom: 1rem;
`

const Illustration = styled.div`
  display: flex;
  flex: 1 1 15rem;
  align-items: center;
  justify-content: center;
  min-height: 12.5rem;

  @media (width < ${({ theme }) => theme.mediaQueries.mobile}) {
    min-height: 8rem;
  }
`

const Envelope = styled(OutlinedText)`
  font-size: 6rem;
  transform: rotate(-10deg);
`

const HiddenText = styled.span`
  ${visuallyHidden}
`
