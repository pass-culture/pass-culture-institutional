import React from 'react'
import styled, { css } from 'styled-components'

import { visuellementCache } from './styles'
import type { Point } from '@/lib/portraits/contrat'
import {
  formaterComplet,
  libelleMois,
  type Unite,
} from '@/lib/portraits/valeurs'

type SerieTracee = {
  code: string
  label: string
  couleur: string
  points: Point[]
}

type Props = { titre: string; series: SerieTracee[]; unite: Unite }

// Courbe mensuelle en SVG fait main : lisible sans JS, sans dépendance.
// Le tableau caché donne les mêmes valeurs aux lecteurs d'écran.
const LARGEUR = 1126
const HAUTEUR = 240
const GAUCHE = 50
const DROITE = 12
const HAUT = 10
const BAS = 216
const ETIQUETTES_MAX = 7

function echelle(valeurs: number[], unite: Unite) {
  const plusHaute = Math.max(...valeurs)
  if (unite === 'percent') {
    const min = Math.min(40, Math.floor(Math.min(...valeurs) / 20) * 20)
    return { min, max: 100, pas: 20 }
  }
  if (plusHaute <= 0) return { min: 0, max: 1, pas: 1 }
  const brut = plusHaute / 4
  const ordre = 10 ** Math.floor(Math.log10(brut))
  const pas =
    [1, 2, 2.5, 5, 10].map((k) => k * ordre).find((p) => p >= brut) ??
    10 * ordre
  return { min: 0, max: Math.ceil(plusHaute / pas) * pas, pas }
}

export function CourbeMensuelle(props: Props) {
  const { titre, series, unite } = props
  const mois = Array.from(
    new Set(series.flatMap((s) => s.points.map(([m]) => m)))
  ).sort()
  const valeurs = series.flatMap((s) =>
    s.points.flatMap(([, v]) => (v === null ? [] : [v]))
  )
  if (mois.length === 0 || valeurs.length === 0) {
    return <p>Donnée non disponible pour ce territoire</p>
  }

  const { min, max, pas } = echelle(valeurs, unite)
  const graduations = Array.from(
    { length: Math.round((max - min) / pas) + 1 },
    (_, i) => min + i * pas
  )
  const x = (index: number) =>
    mois.length === 1
      ? (GAUCHE + LARGEUR - DROITE) / 2
      : GAUCHE + (index * (LARGEUR - GAUCHE - DROITE)) / (mois.length - 1)
  const y = (valeur: number) =>
    BAS - ((valeur - min) / (max - min)) * (BAS - HAUT)
  const frequence = Math.ceil(mois.length / ETIQUETTES_MAX)

  const positionnes = (serie: SerieTracee) =>
    serie.points.map(([m, v]) => ({ m, v, i: mois.indexOf(m) }))

  const trace = (serie: SerieTracee) => {
    let enCours = false
    return positionnes(serie)
      .map(({ v, i }) => {
        if (v === null) {
          enCours = false
          return ''
        }
        const commande = enCours ? 'L' : 'M'
        enCours = true
        return `${commande}${x(i).toFixed(1)},${y(v).toFixed(1)}`
      })
      .join('')
  }

  return (
    <Figure>
      <Legende aria-hidden="true">
        {series.map((serie) => (
          <li key={serie.code}>
            <Trait style={{ background: serie.couleur }} />
            {serie.label}
          </li>
        ))}
      </Legende>
      <svg
        viewBox={`0 0 ${LARGEUR} ${HAUTEUR}`}
        aria-hidden="true"
        focusable="false">
        {graduations.map((valeur) => (
          <g key={valeur}>
            <line
              x1={GAUCHE}
              x2={LARGEUR - DROITE}
              y1={y(valeur)}
              y2={y(valeur)}
              stroke="#eeebf5"
            />
            <Texte x={GAUCHE - 8} y={y(valeur) + 4} textAnchor="end">
              {formaterComplet(valeur, unite)}
            </Texte>
          </g>
        ))}
        {mois.map((m, index) =>
          index % frequence === 0 ? (
            <Texte key={m} x={x(index)} y={HAUTEUR - 5} textAnchor="middle">
              {libelleMois(m, 'court')}
            </Texte>
          ) : null
        )}
        {series.map((serie) => {
          const pleins = positionnes(serie).filter(
            (p): p is { m: string; v: number; i: number } => p.v !== null
          )
          const dernier = pleins[pleins.length - 1]
          return (
            <g key={serie.code}>
              <path
                d={trace(serie)}
                fill="none"
                stroke={serie.couleur}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {dernier && (
                <circle
                  cx={x(dernier.i)}
                  cy={y(dernier.v)}
                  r={4}
                  fill={serie.couleur}
                  stroke="#fff"
                  strokeWidth={2}
                />
              )}
              {pleins.map((p) => (
                <circle
                  key={p.m}
                  cx={x(p.i)}
                  cy={y(p.v)}
                  r={8}
                  fill="transparent">
                  <title>{`${libelleMois(p.m, 'long')} · ${serie.label} : ${formaterComplet(p.v, unite)}`}</title>
                </circle>
              ))}
            </g>
          )
        })}
      </svg>
      <TableauCache>
        <caption>{titre}</caption>
        <thead>
          <tr>
            <th scope="col">Mois</th>
            {series.map((serie) => (
              <th scope="col" key={serie.code}>
                {serie.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {mois.map((m) => (
            <tr key={m}>
              <th scope="row">{libelleMois(m, 'long')}</th>
              {series.map((serie) => {
                const valeur = serie.points.find(([pm]) => pm === m)?.[1]
                return (
                  <td key={serie.code}>
                    {valeur == null ? 'n.c.' : formaterComplet(valeur, unite)}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </TableauCache>
    </Figure>
  )
}

const Figure = styled.figure`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;

  svg {
    display: block;
    width: 100%;
    height: auto;
  }
`

const Legende = styled.ul`
  ${({ theme }) => css`
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.25rem;
    list-style: none;
    font-size: 0.8125rem;
    font-weight: ${theme.fonts.weights.medium};

    li {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }
  `}
`

const Trait = styled.span`
  width: 1.125rem;
  height: 3px;
  border-radius: 2px;
`

const Texte = styled.text`
  font-size: 11px;
  font-weight: 500;
  fill: #4d4d4d;
`

const TableauCache = styled.table`
  ${visuellementCache}
`
