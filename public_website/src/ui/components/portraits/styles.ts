import styled, { css } from 'styled-components'

// Gabarit commun des pages Portraits (maquettes Observatoire V1).

export const Container = styled.div`
  ${({ theme }) => css`
    width: 100%;
    max-width: 77rem;
    margin: 0 auto;
    padding-inline: 2rem;
    box-sizing: border-box;

    @media screen and (width < ${theme.mediaQueries.mobile}) {
      padding-inline: 1.3rem;
    }

    @media print {
      padding-inline: 0;
    }
  `}
`

// Impression (bouton « Télécharger en PDF ») : ce qui ne sert qu'à l'écran disparaît,
// ce qui ne sert qu'au papier n'apparaît qu'à l'impression. Les media queries mobiles
// sont réservées à l'écran : une page A4 (704 px) est plus étroite que le seuil mobile,
// et le papier garde la mise en page large.
export const screenOnly = css`
  @media print {
    display: none !important;
  }
`

export const PrintOnly = styled.div`
  display: none;

  @media print {
    display: block;
  }
`

export const Eyebrow = styled.p`
  ${({ theme }) => css`
    font-size: ${theme.fonts.sizes.l};
    font-weight: ${theme.fonts.weights.medium};
    color: ${theme.colors.primary};
  `}
`

export const SectionTitle = styled.h2`
  ${({ theme }) => css`
    font-size: clamp(1.375rem, 3vw, 2.5rem);
    line-height: 1.25;
    font-weight: ${theme.fonts.weights.bold};
    color: ${theme.colors.secondary};
  `}
`

// Section de fiche (Bénéficiaires, Partenaires culturels…). La dernière ferme la page.
export const PortraitSection = styled(Container).attrs({ as: 'section' })`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding-top: 5.5rem;

  &:last-child {
    padding-bottom: 5.5rem;
  }

  ${Eyebrow} {
    margin-bottom: 0.75rem;
  }

  /* Chaque section commence une page, et son introduction reste avec la première carte. */
  @media print {
    break-before: page;
    padding-top: 0;

    & > :first-child {
      break-after: avoid;
    }

    &:last-child {
      padding-bottom: 0;
    }
  }
`

export const SectionDefinition = styled.p`
  ${({ theme }) => css`
    max-width: 48rem;
    font-size: ${theme.fonts.sizes.l};
    line-height: 2;
    font-weight: ${theme.fonts.weights.medium};
  `}
`

export const DIVIDER = '#E3DFEE'

// Note sous le contenu d'une carte, séparée par un filet.
export const CardNote = styled.p`
  ${({ theme }) => css`
    padding-top: 1rem;
    border-top: 1px solid ${DIVIDER};
    font-size: 0.9375rem;
    line-height: 1.625rem;
    font-weight: ${theme.fonts.weights.medium};
  `}
`

export const visuallyHidden = css`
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

// Bulle du survol des courbes et des donuts. Décorative : les valeurs sont aussi dans
// le tableau caché ou la légende.
export const ChartTooltip = styled.span`
  ${({ theme }) => css`
    position: absolute;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.25rem 0.625rem;
    border-radius: 2rem;
    background: ${theme.colors.white};
    box-shadow: 0 2px 8px rgba(50, 0, 150, 0.18);
    font-size: 0.6875rem;
    line-height: 1.3;
    font-weight: ${theme.fonts.weights.bold};
    color: ${theme.colors.secondary};
    white-space: nowrap;
    pointer-events: none;
    ${screenOnly}

    span:first-child {
      font-weight: ${theme.fonts.weights.semiBold};
      color: ${theme.colors.black};
    }
  `}
`

// Positions des styles en ligne arrondies au centième : le navigateur ne garde que six
// chiffres significatifs, et React verrait sinon un écart entre le HTML du serveur et le client.
export const cssNumber = (value: number) => Math.round(value * 100) / 100
