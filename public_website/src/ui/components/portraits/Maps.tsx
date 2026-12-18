import React, { useState } from 'react'
import Link from 'next/link'
import styled, { css } from 'styled-components'

import { DIVIDER, screenOnly } from './styles'
import type { Code, Territory } from '@/lib/portraits/contract'
import type { FranceShapes, MapShape } from '@/lib/portraits/maps'
import { PORTRAITS_PATH } from '@/lib/portraits/texts'

// Couleurs des maquettes, propres aux cartes.
const FILL = '#CFC1FB'
const CURRENT_FILL = '#25026C'
const HOVER_FILL = '#8456E1'
const FOCUS_OUTLINE = '#25026C'

// Hauteur maximale d'une carte : une région tout en hauteur (la Corse) reste lisible
// sans repousser la suite de la page.
const MAX_HEIGHT = '34rem'

type Highlight = { hovered: Code | null; focused: Code | null }
type Listeners = (code: Code) => {
  onMouseEnter: () => void
  onMouseLeave: () => void
  onFocus: (event: React.FocusEvent<Element>) => void
  onBlur: () => void
}

// Comme dans les maquettes : survoler une forme ou son étiquette remplit la forme ;
// le focus clavier sur l'étiquette entoure la forme. Un clic donne aussi le focus à
// l'étiquette, mais le navigateur ne le compte pas en :focus-visible : pas de contour.
function useHighlight() {
  const [hovered, setHovered] = useState<Code | null>(null)
  const [focused, setFocused] = useState<Code | null>(null)
  const listeners: Listeners = (code) => ({
    onMouseEnter: () => setHovered(code),
    onMouseLeave: () => setHovered(null),
    onFocus: (event) => {
      if (event.currentTarget.matches(':focus-visible')) setFocused(code)
    },
    onBlur: () => setFocused(null),
  })
  return { highlight: { hovered, focused }, listeners }
}

const portraitHref = (territory: Territory) =>
  `${PORTRAITS_PATH}/${territory.slug}`

const dimensions = (viewBox: string) => {
  const [, , width = 1, height = 1] = viewBox.split(' ').map(Number)
  return { width, height }
}

type FranceMapProps = {
  map: FranceShapes
  territories: Territory[] // enfants de la France présents dans territories.json
}

/**
 * Carte des régions et encarts des DROM. Les liens accessibles sont les étiquettes
 * (une liste, lue dans l'ordre) ; les formes du SVG en sont le double, pour la souris.
 * Sur petit écran, les étiquettes quittent la carte et deviennent une liste de pastilles.
 */
export function FranceMap(props: FranceMapProps) {
  const { map, territories } = props
  const { highlight, listeners } = useHighlight()
  const byCode = new Map(territories.map((t) => [t.code, t]))

  const insets = map.overseas.flatMap((inset) => {
    const territory = inset.zones[0] && byCode.get(inset.zones[0].code)
    return territory ? [{ inset, territory }] : []
  })
  const com = territories.find((t) => t.level === 'com')

  return (
    <Root>
      <LabeledMap
        map={map.mainland}
        byCode={byCode}
        label="Régions"
        highlight={highlight}
        listeners={listeners}
      />
      {(insets.length > 0 || com) && (
        <Overseas aria-label="Outre-mer">
          {insets.map(({ inset, territory }) => (
            <Inset key={territory.code}>
              <Shapes
                map={inset}
                byCode={byCode}
                highlight={highlight}
                listeners={listeners}
              />
              <InsetDot
                href={portraitHref(territory)}
                {...listeners(territory.code)}>
                {territory.label}
              </InsetDot>
            </Inset>
          ))}
          {com && (
            <Inset $withoutMap>
              <Dot href={portraitHref(com)}>{com.label}</Dot>
            </Inset>
          )}
        </Overseas>
      )}
      <Legend>Sélectionnez une région pour consulter sa page.</Legend>
    </Root>
  )
}

type RegionMapProps = {
  map: MapShape
  territories: Territory[] // départements de la région présents dans territories.json
  current: Code | null // sur une fiche département : le département affiché
}

/** Carte d'une région et de ses départements, en tête des fiches région et département. */
export function RegionMap(props: RegionMapProps) {
  const { map, territories, current } = props
  const { highlight, listeners } = useHighlight()
  return (
    <Root>
      <LabeledMap
        map={map}
        byCode={new Map(territories.map((t) => [t.code, t]))}
        label="Départements"
        highlight={highlight}
        listeners={listeners}
        current={current}
      />
      <Legend>Sélectionnez un département pour consulter sa page.</Legend>
    </Root>
  )
}

type LabeledMapProps = {
  map: MapShape
  byCode: Map<Code, Territory>
  label: string
  highlight: Highlight
  listeners: Listeners
  current?: Code | null
}

// Les formes, et par-dessus la liste des étiquettes placées en % du viewBox.
function LabeledMap(props: LabeledMapProps) {
  const { map, byCode, label, highlight, listeners, current = null } = props
  const { width, height } = dimensions(map.viewBox)
  const zones = map.zones.flatMap((zone) => {
    const territory = byCode.get(zone.code)
    return territory ? [{ zone, territory }] : []
  })
  return (
    <MapArea style={{ maxWidth: `calc(${MAX_HEIGHT} * ${width / height})` }}>
      <Shapes
        map={map}
        byCode={byCode}
        highlight={highlight}
        listeners={listeners}
        current={current}
      />
      <MapLabels aria-label={label}>
        {zones.map(({ zone, territory }) => (
          <MapLabel
            key={zone.code}
            style={{
              left: `${(zone.labelPosition[0] / width) * 100}%`,
              top: `${(zone.labelPosition[1] / height) * 100}%`,
            }}>
            <Dot
              href={portraitHref(territory)}
              aria-current={zone.code === current ? 'page' : undefined}
              {...listeners(zone.code)}>
              {territory.label}
            </Dot>
          </MapLabel>
        ))}
      </MapLabels>
    </MapArea>
  )
}

function Shapes(props: {
  map: MapShape
  byCode: Map<Code, Territory>
  highlight: Highlight
  listeners: Listeners
  current?: Code | null
}) {
  const { map, byCode, highlight, listeners, current = null } = props
  const focusedZone = map.zones.find((zone) => zone.code === highlight.focused)
  return (
    <Svg viewBox={map.viewBox} aria-hidden="true">
      {map.zones.map((zone) => {
        const territory = byCode.get(zone.code)
        // Le département affiché garde sa couleur, même survolé.
        const fill =
          zone.code === current
            ? CURRENT_FILL
            : zone.code === highlight.hovered
              ? HOVER_FILL
              : FILL
        if (!territory)
          return (
            <Shape
              key={zone.code}
              d={zone.d}
              fillRule="evenodd"
              $fill={fill}
              $isLink={false}
            />
          )
        const { onMouseEnter, onMouseLeave } = listeners(zone.code)
        return (
          <Link
            key={zone.code}
            href={portraitHref(territory)}
            tabIndex={-1}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}>
            <Shape d={zone.d} fillRule="evenodd" $fill={fill} $isLink />
          </Link>
        )
      })}
      {focusedZone && <Outline d={focusedZone.d} fillRule="evenodd" />}
    </Svg>
  )
}

const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  break-inside: avoid;
`

const MapArea = styled.div`
  position: relative;
  width: 100%;
  margin: 0 auto;
`

const Svg = styled.svg`
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;

  /* Les formes ne se prennent pas au clavier (tabIndex -1) mais au clic, si : sans ceci,
     le navigateur dessine son cadre de focus, à moitié caché par les formes voisines. */
  a {
    outline: none;
  }
`

const Shape = styled.path<{ $fill: string; $isLink: boolean }>`
  ${({ $fill, $isLink }) => css`
    fill: ${$fill};
    stroke: #fff;
    stroke-width: 1;
    vector-effect: non-scaling-stroke;
    transition: fill 0.2s;
    cursor: ${$isLink ? 'pointer' : 'default'};
  `}
`

const Outline = styled.path`
  fill: none;
  stroke: ${FOCUS_OUTLINE};
  stroke-width: 2;
  vector-effect: non-scaling-stroke;
  pointer-events: none;
`

const Dot = styled(Link)`
  ${({ theme }) => css`
    display: block;
    max-width: 8.125rem;
    padding: 0.25rem 0.625rem;
    border-radius: 2rem;
    background: ${theme.colors.white};
    box-shadow: 0 2px 8px rgba(50, 0, 150, 0.18);
    font-size: 0.6875rem;
    line-height: 1.3;
    font-weight: ${theme.fonts.weights.bold};
    text-align: center;
    text-decoration: none;
    color: ${theme.colors.secondary};

    &:hover {
      color: ${theme.colors.primary};
    }

    &:focus-visible {
      outline: 2px solid ${theme.colors.secondary};
      outline-offset: 2px;
    }

    /* Les lecteurs PDF dessinent une ombre floue comme un rectangle gris : un filet la remplace. */
    @media print {
      box-shadow: none;
      border: 1px solid ${DIVIDER};
    }
  `}
`

const MapLabels = styled.ul`
  list-style: none;

  @media (width >= 40rem) {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  @media (width < 40rem) {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.25rem;
  }
`

const MapLabel = styled.li`
  @media (width >= 40rem) {
    position: absolute;
    transform: translate(-50%, -50%);
    pointer-events: auto;
  }

  @media (width < 40rem) {
    /* Les positions calculées sur la carte ne servent qu'au grand écran. */
    left: auto !important;
    top: auto !important;

    ${Dot} {
      max-width: none;
      padding: 0.375rem 0.75rem;
      font-size: 0.8125rem;
    }
  }
`

const Overseas = styled.ul`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem 0.5rem;
  list-style: none;
`

// L'étiquette d'un DROM chevauche le bas de son encart, comme dans les maquettes.
const Inset = styled.li<{ $withoutMap?: boolean }>`
  position: relative;
  display: flex;
  flex: 1 1 6rem;
  align-items: flex-end;
  justify-content: center;
  max-width: 7.5rem;
  padding-bottom: ${({ $withoutMap }) => ($withoutMap ? 0 : '0.75rem')};
`

const InsetDot = styled(Dot)`
  position: absolute;
  bottom: 0;
  left: 50%;
  max-width: none;
  transform: translateX(-50%);
  white-space: nowrap;
`

const Legend = styled.p`
  ${({ theme }) => css`
    align-self: flex-end;
    font-size: 0.8125rem;
    font-weight: ${theme.fonts.weights.medium};
    font-style: italic;
    color: #4d4d4d;
  `}
  ${screenOnly}
`
