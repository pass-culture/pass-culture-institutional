import React from 'react'
import styled, { css } from 'styled-components'

type Props = {
  fraction: number | null // part du cercle remplie, entre 0 et 1
  color: string
  value: React.ReactNode // écrite au centre
  caption: string
  note?: string
}

// Géométrie de la maquette : cercle de rayon 46 et trait de 12 dans un carré de 120.
const RADIUS = 46
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

// Jauge circulaire suivie de son texte. La valeur est écrite en HTML :
// avec le texte, elle forme la phrase lue par les lecteurs d'écran.
export function Gauge(props: Props) {
  const { fraction, color, value, caption, note } = props
  const filled = Math.min(Math.max(fraction ?? 0, 0), 1)

  return (
    <Layout>
      <Dial>
        <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
          <circle
            cx={60}
            cy={60}
            r={RADIUS}
            fill="none"
            stroke="#eeebf5"
            strokeWidth={12}
          />
          {filled > 0 && (
            <circle
              cx={60}
              cy={60}
              r={RADIUS}
              fill="none"
              stroke={color}
              strokeWidth={12}
              strokeLinecap="round"
              strokeDasharray={`${filled * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
              transform="rotate(-90 60 60)"
            />
          )}
        </svg>
        <Value>{value}</Value>
      </Dial>
      <Captions>
        <Caption>{caption}</Caption>
        {note && <Note>{note}</Note>}
      </Captions>
    </Layout>
  )
}

const Layout = styled.div`
  display: flex;
  align-items: center;
  gap: 1.5rem;
`

const Dial = styled.div`
  position: relative;
  flex: none;
  width: 7.5rem;

  svg {
    display: block;
    width: 100%;
    height: auto;
  }
`

const Value = styled.p`
  ${({ theme }) => css`
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.375rem;
    font-weight: ${theme.fonts.weights.bold};
    color: ${theme.colors.secondary};
  `}
`

const Captions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
`

const Caption = styled.p`
  ${({ theme }) => css`
    font-size: ${theme.fonts.sizes.l};
    font-weight: ${theme.fonts.weights.bold};
    color: ${theme.colors.black};
  `}
`

const Note = styled.p`
  ${({ theme }) => css`
    font-size: ${theme.fonts.sizes.xs};
    font-weight: ${theme.fonts.weights.medium};
    color: #4d4d4d;
  `}
`
