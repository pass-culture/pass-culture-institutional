import React from 'react'

import { KeyNumberCarousel } from '@/lib/blocks/keyNumberCarousel/keyNumberCarousel'
import type { Blocks, ChiffreCle, Territoire } from '@/lib/portraits/contrat'
import { EMOJIS_CHIFFRES_CLES } from '@/lib/portraits/textes'
import { formaterCourt, lireChiffreCle } from '@/lib/portraits/valeurs'

type Props = {
  territoire: Territoire
  chiffres: ChiffreCle[]
  blocks: Blocks
}

// « Rhône, c'est… » : le carrousel de chiffres clés du site, alimenté par manifest.key_figures.
export function ChiffresCles(props: Props) {
  const { territoire, chiffres, blocks } = props
  const items = chiffres.map((chiffre) => {
    const { valeur, unite } = lireChiffreCle(blocks, chiffre)
    const [firstEmoji, secondEmoji, thirdEmoji] = EMOJIS_CHIFFRES_CLES[
      chiffre.series ?? chiffre.field
    ] ?? ['', '', '']
    return {
      title: valeur === null ? 'n.c.' : formaterCourt(valeur, unite),
      description: chiffre.label,
      firstEmoji,
      secondEmoji,
      thirdEmoji,
    }
  })
  return (
    <KeyNumberCarousel
      title={`**${territoire.label}**, c’est…`}
      items={items}
    />
  )
}
