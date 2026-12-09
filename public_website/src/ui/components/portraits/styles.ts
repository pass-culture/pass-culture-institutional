import styled, { css } from 'styled-components'

// Gabarit commun des pages Portraits (maquettes Observatoire V1).

export const Conteneur = styled.div`
  ${({ theme }) => css`
    width: 100%;
    max-width: 77rem;
    margin: 0 auto;
    padding-inline: 2rem;
    box-sizing: border-box;

    @media (width < ${theme.mediaQueries.mobile}) {
      padding-inline: 1.3rem;
    }
  `}
`

export const Surtitre = styled.p`
  ${({ theme }) => css`
    font-size: ${theme.fonts.sizes.l};
    font-weight: ${theme.fonts.weights.medium};
    color: ${theme.colors.primary};
  `}
`

export const TitreSection = styled.h2`
  ${({ theme }) => css`
    font-size: clamp(1.375rem, 3vw, 2.5rem);
    line-height: 1.25;
    font-weight: ${theme.fonts.weights.bold};
    color: ${theme.colors.secondary};
  `}
`

export const visuellementCache = css`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`
