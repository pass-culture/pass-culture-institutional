import React, { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import styled, { css } from 'styled-components'

import { ChartTooltip, cssNumber, visuallyHidden } from './styles'
import type { Point, Value } from '@/lib/portraits/contract'
import {
  formatFull,
  formatShort,
  isQuarter,
  monthName,
  periodLabel,
  periodRange,
  SCHOOL_MONTHS,
  type Unit,
} from '@/lib/portraits/values'

// dashed : la seconde courbe d'un graphique est en pointillés, pour la distinguer
// autrement que par la couleur.
type PlottedSeries = {
  code: string
  label: string
  color: string
  dashed?: boolean
  points: Point[]
}

// width : largeur du dessin avant la première mesure (rendu statique), à donner
// pour une demi-carte. Ensuite, le dessin prend la largeur réelle de sa carte.
// fromZero : axe des pourcentages de 0 à 100 % par pas de 25, au lieu de partir près des valeurs.
// schoolYear : axe de septembre à août, où les courbes des années scolaires se superposent.
type Props = {
  title: string
  series: PlottedSeries[]
  unit: Unit
  width?: number
  fromZero?: boolean
  schoolYear?: boolean
}

// Abscisses : une position (key) par période livrée, ou par mois de l'année scolaire.
type Axis = {
  keys: string[]
  keyOf: (period: string) => string
  label: (key: string, shape: 'short' | 'long') => string
  heading: string
}

function axisFor(series: PlottedSeries[], schoolYear: boolean): Axis {
  if (schoolYear)
    return {
      keys: SCHOOL_MONTHS,
      keyOf: (period) => period.slice(5),
      label: monthName,
      heading: 'Mois',
    }
  const periods = periodRange(
    series.flatMap((line) => line.points.map(([period]) => period))
  )
  return {
    keys: periods,
    keyOf: (period) => period,
    label: periodLabel,
    heading: isQuarter(periods[0] ?? '') ? 'Trimestre' : 'Mois',
  }
}

// Courbe par mois ou par trimestre, en SVG fait main : lisible sans JS, sans dépendance.
// Le tableau caché donne les mêmes valeurs aux lecteurs d'écran.
const FULL_WIDTH = 1126
const HEIGHT = 240
const LEFT = 50
const RIGHT = 12
const TOP = 10
const BOTTOM = 216
const MAX_LABELS = 7
const LABEL_SPACE = 64 // une période (« sept. 25 ») et l'espace qui la sépare de la suivante

// Largeur d'une courbe sur une page A4, si le navigateur ne laisse pas mesurer la page imprimée.
const PRINT_WIDTH = 660

// Survol : la zone sensible déborde un peu du tracé pour attraper la première et la dernière période.
const HOVER_MARGIN = 20
const TOOLTIP_EASING = 'cubic-bezier(.22,.61,.36,1)'

// Période survolée (null hors du dessin), dernière période survolée pour que la bulle
// s'efface sur place, et apparition : la bulle ne glisse qu'entre deux périodes.
type Hover = { index: number | null; last: number; entering: boolean }

// Une unité du dessin vaut un pixel : les graduations gardent leurs 11 px en
// mobile comme en grand écran, au lieu de rétrécir avec la carte.
function useMeasuredWidth(initial: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(initial)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const measure = () => Math.round(element.getBoundingClientRect().width)
    // Un onglet masqué mesure 0 : on garde le dernier dessin.
    const redraw = (measured: number) => {
      if (measured > 0) flushSync(() => setWidth(measured))
    }

    const observer =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(([entry]) => {
            const measured = Math.round(entry?.contentRect.width ?? 0)
            if (measured > 0) setWidth(measured)
          })
    observer?.observe(element)

    // La page imprimée est plus étroite que l'écran : on redessine à sa largeur avant
    // la mise en pages, puis à celle de l'écran au retour. Chrome laisse mesurer la page
    // dès que la media query print s'active ; sinon, on prend la largeur A4 type.
    const print =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('print')
        : null
    const onPrintChange = () => redraw(measure())
    const onBeforePrint = () => redraw(print?.matches ? measure() : PRINT_WIDTH)
    print?.addEventListener('change', onPrintChange)
    window.addEventListener('beforeprint', onBeforePrint)
    window.addEventListener('afterprint', onPrintChange)

    return () => {
      observer?.disconnect()
      print?.removeEventListener('change', onPrintChange)
      window.removeEventListener('beforeprint', onBeforePrint)
      window.removeEventListener('afterprint', onPrintChange)
    }
  }, [])
  return [ref, width] as const
}

function axisScale(values: number[], unit: Unit, fromZero: boolean) {
  const highest = Math.max(...values)
  if (unit === 'percent' && fromZero) return { min: 0, max: 100, step: 25 }
  if (unit === 'percent') {
    const min = Math.min(40, Math.floor(Math.min(...values) / 20) * 20)
    return { min, max: 100, step: 20 }
  }
  if (highest <= 0) return { min: 0, max: 1, step: 1 }
  const raw = highest / 4
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const step =
    [1, 2, 2.5, 5, 10].map((k) => k * magnitude).find((p) => p >= raw) ??
    10 * magnitude
  return { min: 0, max: Math.ceil(highest / step) * step, step }
}

export function LineChart(props: Props) {
  const { title, series, unit, fromZero = false, schoolYear = false } = props
  const [drawingRef, width] = useMeasuredWidth(props.width ?? FULL_WIDTH)
  const [hover, setHover] = useState<Hover>({
    index: null,
    last: 0,
    entering: false,
  })
  const axis = axisFor(series, schoolYear)
  const { keys } = axis
  // Valeur de chaque courbe à chaque position de l'axe ; absente si la data n'en livre pas.
  const lines = series.map((line) => ({
    ...line,
    at: new Map<string, Value>(
      line.points.map(([period, v]) => [axis.keyOf(period), v])
    ),
  }))
  const values = series.flatMap((s) =>
    s.points.flatMap(([, v]) => (v === null ? [] : [v]))
  )
  if (keys.length === 0 || values.length === 0) {
    return <p>Donnée non disponible pour ce territoire</p>
  }

  const { min, max, step } = axisScale(values, unit, fromZero)
  const ticks = Array.from(
    { length: Math.round((max - min) / step) + 1 },
    (_, i) => min + i * step
  )
  const x = (index: number) =>
    keys.length === 1
      ? (LEFT + width - RIGHT) / 2
      : LEFT + (index * (width - LEFT - RIGHT)) / (keys.length - 1)
  const y = (value: number) =>
    BOTTOM - ((value - min) / (max - min)) * (BOTTOM - TOP)
  const labelCount = Math.min(
    MAX_LABELS,
    Math.max(2, Math.floor((width - LEFT - RIGHT) / LABEL_SPACE))
  )
  const labelEvery = Math.ceil(keys.length / labelCount)

  const positioned = (line: (typeof lines)[number]) =>
    keys.map((key, i) => ({ i, v: line.at.get(key) ?? null }))

  const hoverLeft = LEFT - HOVER_MARGIN
  const hoverWidth = width - LEFT - RIGHT + 2 * HOVER_MARGIN
  const onPointerMove = (event: React.PointerEvent<SVGRectElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    if (!box.width) return
    const pointed =
      hoverLeft + ((event.clientX - box.left) / box.width) * hoverWidth
    let nearest = 0
    keys.forEach((_, index) => {
      if (Math.abs(x(index) - pointed) < Math.abs(x(nearest) - pointed))
        nearest = index
    })
    setHover((current) =>
      current.index === nearest
        ? current
        : { index: nearest, last: nearest, entering: current.index === null }
    )
  }
  const onPointerLeave = () =>
    setHover((current) => ({ ...current, index: null, entering: false }))

  // Une bulle par courbe à la période survolée : la plus haute au-dessus de son point,
  // les autres dessous ; aux extrémités, la bulle s'aligne sur le bord du dessin.
  const shown = Math.min(hover.last, keys.length - 1)
  const shownKey = keys[shown] ?? ''
  const markers = lines
    .flatMap((line) => {
      const value = line.at.get(shownKey)
      return value == null ? [] : [{ line, value, top: y(value) }]
    })
    .sort((a, b) => a.top - b.top)
  const horizontal =
    shown === 0
      ? '-14px'
      : shown === keys.length - 1
        ? 'calc(-100% + 14px)'
        : '-50%'
  const visible = hover.index !== null
  const svgTransition = hover.entering ? 'none' : 'transform .16s ease-out'
  const tooltipTransition = hover.entering
    ? 'opacity .15s'
    : ['left', 'top', 'transform']
        .map((property) => `${property} .4s ${TOOLTIP_EASING}`)
        .concat('opacity .15s')
        .join(', ')

  const trace = (line: (typeof lines)[number]) => {
    let penDown = false
    return positioned(line)
      .map(({ v, i }) => {
        if (v === null) {
          penDown = false
          return ''
        }
        const command = penDown ? 'L' : 'M'
        penDown = true
        return `${command}${x(i).toFixed(1)},${y(v).toFixed(1)}`
      })
      .join('')
  }

  return (
    <Figure>
      <Legend aria-hidden="true">
        {series.map((line) => (
          <li key={line.code}>
            <Swatch
              style={
                line.dashed
                  ? { height: 0, borderTop: `3px dashed ${line.color}` }
                  : { background: line.color }
              }
            />
            {line.label}
          </li>
        ))}
      </Legend>
      <Drawing ref={drawingRef}>
        <svg
          viewBox={`0 0 ${width} ${HEIGHT}`}
          aria-hidden="true"
          focusable="false">
          {ticks.map((value) => (
            <g key={value}>
              <line
                x1={LEFT}
                x2={width - RIGHT}
                y1={y(value)}
                y2={y(value)}
                stroke="#eeebf5"
              />
              <AxisLabel x={LEFT - 8} y={y(value) + 4} textAnchor="end">
                {formatFull(value, unit)}
              </AxisLabel>
            </g>
          ))}
          {keys.map((key, index) =>
            index % labelEvery === 0 ? (
              <AxisLabel
                key={key}
                x={x(index)}
                y={HEIGHT - 5}
                // Sur la dernière période, l'étiquette centrée dépasserait du dessin.
                textAnchor={index === keys.length - 1 ? 'end' : 'middle'}>
                {axis.label(key, 'short')}
              </AxisLabel>
            ) : null
          )}
          {lines.map((line) => {
            const placed = positioned(line)
            const defined = placed.filter(
              (p): p is { i: number; v: number } => p.v !== null
            )
            const last = defined[defined.length - 1]
            // Entre deux trous, un point ne trace aucun segment : un rond le montre.
            const isolated = defined.filter(
              ({ i }) =>
                i !== last?.i &&
                placed[i - 1]?.v == null &&
                placed[i + 1]?.v == null
            )
            return (
              <g key={line.code}>
                <path
                  d={trace(line)}
                  fill="none"
                  stroke={line.color}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap={line.dashed ? 'butt' : 'round'}
                  strokeDasharray={line.dashed ? '7 6' : undefined}
                />
                {isolated.map(({ i, v }) => (
                  <circle key={i} cx={x(i)} cy={y(v)} r={3} fill={line.color} />
                ))}
                {last && (
                  <circle
                    cx={x(last.i)}
                    cy={y(last.v)}
                    r={4}
                    fill={line.color}
                    stroke="#fff"
                    strokeWidth={2}
                  />
                )}
              </g>
            )
          })}
          <g
            style={{
              opacity: visible ? 1 : 0,
              transition: 'opacity .12s',
              pointerEvents: 'none',
            }}>
            <line
              x1={0}
              x2={0}
              y1={TOP}
              y2={BOTTOM}
              stroke="#7d7d7d"
              strokeDasharray="3 3"
              style={{
                transform: `translateX(${cssNumber(x(shown))}px)`,
                transition: svgTransition,
              }}
            />
            {markers.map(({ line, top }) => (
              <circle
                key={line.code}
                r={5}
                fill={line.color}
                stroke="#fff"
                strokeWidth={2}
                style={{
                  transform: `translate(${cssNumber(x(shown))}px, ${cssNumber(top)}px)`,
                  transition: svgTransition,
                }}
              />
            ))}
          </g>
          <rect
            x={hoverLeft}
            y={0}
            width={hoverWidth}
            height={HEIGHT}
            fill="transparent"
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
          />
        </svg>
        {markers.map(({ line, value, top }, rank) => (
          <ChartTooltip
            key={line.code}
            aria-hidden="true"
            style={{
              left: `${cssNumber((x(shown) / width) * 100)}%`,
              top: `${cssNumber((top / HEIGHT) * 100)}%`,
              transform: `translate(${horizontal}, ${
                rank === 0 ? 'calc(-100% - 16px)' : '16px'
              })`,
              opacity: visible ? 1 : 0,
              transition: tooltipTransition,
            }}>
            <span>
              {series.length === 1
                ? `${line.label} · ${axis.label(shownKey, 'short')}`
                : line.label}
            </span>
            <span>{formatShort(value, unit)}</span>
          </ChartTooltip>
        ))}
      </Drawing>
      <HiddenTable>
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">{axis.heading}</th>
              {series.map((line) => (
                <th scope="col" key={line.code}>
                  {line.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {keys.map((key) => (
              <tr key={key}>
                <th scope="row">{axis.label(key, 'long')}</th>
                {lines.map((line) => {
                  const value = line.at.get(key)
                  return (
                    <td key={line.code}>
                      {value == null ? 'n.c.' : formatFull(value, unit)}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </HiddenTable>
    </Figure>
  )
}

const Figure = styled.figure`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`

// Hauteur fixe : la mesure de la largeur ne fait pas bouger la page.
const Drawing = styled.div`
  position: relative;
  z-index: 0;

  svg {
    display: block;
    width: 100%;
    height: ${HEIGHT}px;
  }
`

const Legend = styled.ul`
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

const Swatch = styled.span`
  width: 1.125rem;
  height: 3px;
  border-radius: 2px;
`

const AxisLabel = styled.text`
  font-size: 11px;
  font-weight: 500;
  fill: #4d4d4d;
`

// Le masquage s'applique à un bloc : un tableau ignore la largeur de 1 px et
// déborderait de la page avec sa légende sur une ligne.
const HiddenTable = styled.div`
  ${visuallyHidden}
`
