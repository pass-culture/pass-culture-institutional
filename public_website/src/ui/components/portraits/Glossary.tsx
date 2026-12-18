import React, { useEffect, useRef } from 'react'
import styled, { css } from 'styled-components'

import {
  Container,
  Eyebrow,
  screenOnly,
  SectionTitle,
  visuallyHidden,
} from './styles'
import {
  CONTACT_EMAIL,
  DATA_SOURCES,
  DATA_SOURCES_INTRODUCTION,
  EXTERNAL_REFERENCES,
  GLOSSARY_TERMS,
  METHOD,
  type ReferenceItem,
  TIMELINE,
} from '@/lib/portraits/glossary'
import { Link } from '@/ui/components/Link'
import { OutlinedText } from '@/ui/components/OutlinedText'
import arrowUrl from '@/ui/image/arrowd.svg'

// Sections de la page Lexique et références (maquette « Portrait de territoire –
// Lexique et références »), dans l'ordre de la page.

export function GlossaryHeader(props: { breadcrumb: React.ReactNode }) {
  return (
    <Intro as="section">
      <PageEyebrow>Portrait de territoire</PageEyebrow>
      <Title>
        Lexique et <mark>références</mark>
      </Title>
      <Paragraph $maxWidth="43rem">
        Les définitions utilisées dans les fiches territoriales, les sources des
        données et la façon dont elles sont calculées et protégées.
      </Paragraph>
      <Crumbs>{props.breadcrumb}</Crumbs>
    </Intro>
  )
}

// Une définition par terme, repliée. Les liens « ? » des fiches arrivent sur
// /lexique#ancre : la définition visée s'ouvre. À l'impression, toutes s'ouvrent.
export function GlossaryTerms() {
  const list = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const openFromHash = () => {
      const anchor = decodeURIComponent(window.location.hash.slice(1))
      const term = anchor ? document.getElementById(anchor) : null
      if (!(term instanceof HTMLDetailsElement)) return
      term.open = true
      term.scrollIntoView()
    }

    let closedBeforePrint: HTMLDetailsElement[] = []
    const openForPrint = () => {
      const terms = Array.from(list.current?.querySelectorAll('details') ?? [])
      closedBeforePrint = terms.filter((term) => !term.open)
      closedBeforePrint.forEach((term) => (term.open = true))
    }
    const closeAfterPrint = () => {
      closedBeforePrint.forEach((term) => (term.open = false))
      closedBeforePrint = []
    }

    openFromHash()
    window.addEventListener('hashchange', openFromHash)
    window.addEventListener('beforeprint', openForPrint)
    window.addEventListener('afterprint', closeAfterPrint)
    return () => {
      window.removeEventListener('hashchange', openFromHash)
      window.removeEventListener('beforeprint', openForPrint)
      window.removeEventListener('afterprint', closeAfterPrint)
    }
  }, [])

  return (
    <TermsSection as="section" aria-labelledby="lexique-title">
      <Heading>
        <SectionTitle id="lexique-title">Lexique</SectionTitle>
        <Paragraph>
          Les définitions des indicateurs présentés dans les fiches
          territoriales.
        </Paragraph>
      </Heading>
      <div ref={list}>
        {GLOSSARY_TERMS.map((term) => (
          <Term key={term.anchor} id={term.anchor}>
            <summary>{term.term}</summary>
            <TermBody>
              <Paragraph>{term.definition}</Paragraph>
              {term.note && <Note>{term.note}</Note>}
            </TermBody>
          </Term>
        ))}
      </div>
    </TermsSection>
  )
}

export function Timeline() {
  return (
    <WholeSection aria-labelledby="chronologie-title" id="chronologie">
      <TimelineLayout>
        <TimelineHeading>
          <SectionTitle id="chronologie-title">
            Chronologie du pass Culture
          </SectionTitle>
          <SmallParagraph>
            Les grandes étapes du dispositif, utiles pour lire les évolutions
            dans les graphiques.
          </SmallParagraph>
        </TimelineHeading>
        <Steps>
          {TIMELINE.map((step) => (
            <Step key={step.date}>
              <Emojis>
                <FirstEmoji>{step.emojis[0]}</FirstEmoji>
                <SecondEmoji>{step.emojis[1]}</SecondEmoji>
              </Emojis>
              <StepText>
                <StepDate>{step.date}</StepDate>
                <Paragraph $lineHeight="2rem">{step.event}</Paragraph>
              </StepText>
            </Step>
          ))}
        </Steps>
      </TimelineLayout>
    </WholeSection>
  )
}

export function DataSources() {
  return (
    <WholeSection aria-labelledby="sources-title" id="sources">
      <Paragraph $maxWidth="48rem">{DATA_SOURCES_INTRODUCTION}</Paragraph>
      <ReferenceList
        id="sources-title"
        title="Sources des données"
        items={DATA_SOURCES}
      />
    </WholeSection>
  )
}

export function Method() {
  return (
    <ColumnSection aria-labelledby="methode-title" id="methode">
      <SectionTitle id="methode-title">Méthode et confidentialité</SectionTitle>
      <MethodText>
        {METHOD.paragraphs.map((paragraph) => (
          <Paragraph key={paragraph}>{paragraph}</Paragraph>
        ))}
        <Note>{METHOD.note}</Note>
      </MethodText>
    </ColumnSection>
  )
}

export function ExternalReferences() {
  return (
    <Section aria-labelledby="referentiels-title" id="referentiels">
      <ReferenceList
        id="referentiels-title"
        title="Référentiels externes"
        items={EXTERNAL_REFERENCES}
      />
    </Section>
  )
}

export function Contact() {
  return (
    <ColumnSection aria-labelledby="contact-title" id="contact">
      <SectionTitle id="contact-title">Contact</SectionTitle>
      <Paragraph $maxWidth="48rem">
        Pour toute question sur ces données, écrivez à l’équipe en charge des
        collectivités :{' '}
        <MailLink href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</MailLink>
      </Paragraph>
    </ColumnSection>
  )
}

// Encadré gris à emojis (Sources des données, Référentiels externes).
function ReferenceList(props: {
  id: string
  title: string
  items: ReferenceItem[]
}) {
  const { id, title, items } = props
  return (
    <Box>
      <BoxTitle id={id}>{title}</BoxTitle>
      <References>
        {items.map((item) => (
          <Reference key={item.title}>
            <ReferenceEmoji>{item.emoji}</ReferenceEmoji>
            <ReferenceTitle>
              {item.url ? (
                <ReferenceLink href={item.url}>
                  {item.title} <span aria-hidden="true">↗</span>
                  <HiddenText> (nouvelle fenêtre)</HiddenText>
                </ReferenceLink>
              ) : (
                item.title
              )}
            </ReferenceTitle>
            <ReferenceDescription>{item.description}</ReferenceDescription>
          </Reference>
        ))}
      </References>
    </Box>
  )
}

const Intro = styled(Container)`
  padding-top: 2.5rem;
`

const Crumbs = styled.div`
  margin-top: 4rem;
  ${screenOnly}
`

const PageEyebrow = styled(Eyebrow)`
  ${({ theme }) => css`
    margin-bottom: 1rem;
    font-size: ${theme.fonts.sizes['2xl']};
    color: ${theme.colors.secondary};
  `}
`

const Title = styled.h1`
  ${({ theme }) => css`
    margin-bottom: 2rem;
    font-size: clamp(1.875rem, 4vw, 3.5rem);
    line-height: 1.3;
    font-weight: ${theme.fonts.weights.bold};
    color: ${theme.colors.secondary};
  `}
`

const Paragraph = styled.p<{ $maxWidth?: string; $lineHeight?: string }>`
  ${({ theme, $maxWidth, $lineHeight }) => css`
    max-width: ${$maxWidth ?? 'none'};
    font-size: ${theme.fonts.sizes.m};
    line-height: ${$lineHeight ?? '1.875rem'};
    font-weight: ${theme.fonts.weights.medium};
  `}
`

const SmallParagraph = styled(Paragraph)`
  ${({ theme }) => css`
    font-size: ${theme.fonts.sizes.s};
  `}
`

const Note = styled.p`
  ${({ theme }) => css`
    padding: 1rem 1.25rem;
    border-radius: ${theme.radius.sm};
    background: ${theme.colors.lightBlue};
    font-size: ${theme.fonts.sizes.s};
    line-height: 1.625rem;
    font-weight: ${theme.fonts.weights.medium};
    color: #4d4d4d;
  `}
`

const Section = styled(Container).attrs({ as: 'section' })`
  padding-top: 6.25rem;
`

// Sur papier, la chronologie et les sources tiennent chacune sur une page.
const WholeSection = styled(Section)`
  @media print {
    break-inside: avoid;
  }
`

const ColumnSection = styled(Section)`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`

const TermsSection = styled(Container)`
  padding-top: 4rem;
`

const Heading = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;

  ${Paragraph} {
    max-width: 48rem;
  }
`

const Term = styled.details`
  ${({ theme }) => css`
    padding-block: 2rem;
    border-bottom: 1px solid ${theme.colors.black}20;
    scroll-margin-top: 1.5rem;

    summary {
      display: block;
      position: relative;
      padding-right: 4rem;
      font-size: ${theme.fonts.sizes.xl};
      line-height: normal;
      font-weight: ${theme.fonts.weights.bold};
      list-style: none;
      cursor: pointer;

      &::-webkit-details-marker {
        display: none;
      }

      &::after {
        content: url('${arrowUrl.src}');
        position: absolute;
        top: 50%;
        right: 2rem;
        line-height: 0;
      }

      &:focus-visible {
        outline: 2px solid ${theme.colors.secondary};
        outline-offset: 0.25rem;
      }
    }

    &[open] summary::after {
      transform: rotate(180deg);
    }

    @media print {
      break-inside: avoid;

      summary::after {
        content: none;
      }
    }
  `}
`

const TermBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-top: 1.0625rem;
`

const TimelineLayout = styled.div`
  ${({ theme }) => css`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3rem 0;

    @media screen and (width < ${theme.mediaQueries.mobile}) {
      grid-template-columns: 1fr;
    }
  `}
`

const TimelineHeading = styled.div`
  ${({ theme }) => css`
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    padding-right: 6rem;

    @media screen and (width < ${theme.mediaQueries.mobile}) {
      padding-right: 0;
    }
  `}
`

const Steps = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  list-style: none;
`

const Step = styled.li`
  ${({ theme }) => css`
    display: flex;
    gap: 2rem;
    break-inside: avoid;

    @media screen and (width < ${theme.mediaQueries.mobile}) {
      gap: 1rem;
    }
  `}
`

const Emojis = styled.div`
  ${({ theme }) => css`
    position: relative;
    flex: none;
    width: 8rem;
    min-height: 3.5rem;

    @media screen and (width < ${theme.mediaQueries.mobile}) {
      width: 6rem;
    }

    /* Sur papier, des emojis en position absolue débordent sur la page précédente. */
    @media print {
      display: flex;
      justify-content: center;
      gap: 0.25rem;
    }
  `}
`

const emoji = css`
  ${({ theme }) => css`
    position: absolute;
    top: 0;
    font-size: ${theme.fonts.sizes['7xl']};
    line-height: 1;

    /* L'ombre portée déborde sur la page précédente : le papier s'en passe. */
    @media print {
      position: static;
      filter: none;
    }
  `}
`

const FirstEmoji = styled(OutlinedText)`
  ${emoji}
  left: 1.625rem;
  transform: rotate(-3deg);

  @media screen and (width < ${({ theme }) => theme.mediaQueries.mobile}) {
    left: 0;
  }
`

const SecondEmoji = styled(OutlinedText)`
  ${emoji}
  right: 1rem;
  transform: rotate(4deg);

  @media screen and (width < ${({ theme }) => theme.mediaQueries.mobile}) {
    right: 0;
  }
`

const StepText = styled.div`
  ${({ theme }) => css`
    flex: 1;
    padding-bottom: 1.5rem;
    border-bottom: 1px solid ${theme.colors.black}20;
  `}
`

const StepDate = styled.p`
  ${({ theme }) => css`
    font-size: ${theme.fonts.sizes.m};
    line-height: 2rem;
    font-weight: ${theme.fonts.weights.bold};
  `}
`

const Box = styled.div`
  ${({ theme }) => css`
    margin-top: 2rem;
    padding: 3.25rem 3rem;
    border-radius: ${theme.radius.sm};
    background: ${theme.colors.lightGray};
    break-inside: avoid;

    &:first-child {
      margin-top: 0;
    }

    @media screen and (width < ${theme.mediaQueries.mobile}) {
      padding: 2.5rem 2rem;
    }
  `}
`

const BoxTitle = styled.h2`
  ${({ theme }) => css`
    margin-bottom: 2.5rem;
    font-size: ${theme.fonts.sizes['2xl']};
    line-height: 1.625rem;
    font-weight: ${theme.fonts.weights.bold};
    color: ${theme.colors.secondary};
  `}
`

const References = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  list-style: none;
`

const Reference = styled.li`
  ${({ theme }) => css`
    display: grid;
    grid-template-columns: 2.25rem 1fr;
    grid-template-areas:
      'emoji title'
      'emoji description';
    align-items: center;
    gap: 0 2.75rem;

    @media screen and (width < ${theme.mediaQueries.mobile}) {
      gap: 0 1.25rem;
    }
  `}
`

const ReferenceEmoji = styled(OutlinedText)`
  ${({ theme }) => css`
    grid-area: emoji;
    font-size: ${theme.fonts.sizes['5xl']};
    line-height: 1;

    @media print {
      filter: none;
    }
  `}
`

const ReferenceTitle = styled.p`
  ${({ theme }) => css`
    grid-area: title;
    font-size: ${theme.fonts.sizes.m};
    line-height: 1.6;
    font-weight: ${theme.fonts.weights.bold};
  `}
`

const ReferenceLink = styled(Link)`
  color: inherit;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`

const HiddenText = styled.span`
  ${visuallyHidden}
`

const ReferenceDescription = styled.p`
  ${({ theme }) => css`
    grid-area: description;
    font-size: ${theme.fonts.sizes.s};
    line-height: 1.5rem;
    font-weight: ${theme.fonts.weights.medium};
  `}
`

const MethodText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-width: 48rem;
`

const MailLink = styled.a`
  ${({ theme }) => css`
    font-weight: ${theme.fonts.weights.bold};
    color: ${theme.colors.secondary};
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  `}
`
