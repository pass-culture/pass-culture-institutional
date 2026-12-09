import React from 'react'
import type { GetStaticPaths, GetStaticProps } from 'next'
import Head from 'next/head'

import type { PortraitPageProps, Territoire } from '@/lib/portraits/contrat'
import {
  chargerTerritoires,
  portraitsActives,
  propsFiche,
} from '@/lib/portraits/source'
import { phraseIntroduction, PORTRAITS_PATH } from '@/lib/portraits/textes'
import { PageWrapper } from '@/theme/style'
import { ChiffresCles } from '@/ui/components/portraits/ChiffresCles'
import { EnTeteFiche } from '@/ui/components/portraits/EnTeteFiche'
import { FilAriane } from '@/ui/components/portraits/FilAriane'
import { SectionBeneficiaires } from '@/ui/components/portraits/SectionBeneficiaires'
import { fetchLayoutData } from '@/utils/fetchCMS'

const ficheHref = (territoire: Territoire) =>
  `${PORTRAITS_PATH}/${territoire.slug}`

function lienRetour(territoire: Territoire, parent: Territoire | null) {
  if (territoire.level === 'country')
    return { label: 'Retour à la carte', href: PORTRAITS_PATH }
  if (territoire.level === 'department' && parent)
    return { label: parent.label, href: ficheHref(parent) }
  return { label: 'Retour à la France', href: `${PORTRAITS_PATH}/france` }
}

export default function FichePortrait(props: PortraitPageProps) {
  const { territoire, parent, zones, keyFigures, blocks } = props
  const blocksTerritoire = blocks[territoire.code]
  if (!blocksTerritoire) return null

  // La France n'apparaît pas dans le fil : la page d'accueil Portraits porte la carte nationale.
  const ancetres = parent && parent.level !== 'country' ? [parent] : []

  return (
    <PageWrapper>
      <Head>
        <title>{`${territoire.label} · Portrait de territoire · Observatoire du pass Culture`}</title>
        <meta
          name="description"
          content={phraseIntroduction(territoire, parent, blocksTerritoire)}
        />
      </Head>
      <FilAriane
        liens={[
          { label: 'Accueil', href: '/' },
          { label: 'Observatoire', href: '/observatoire' },
          { label: 'Portrait de territoire', href: PORTRAITS_PATH },
          ...ancetres.map((t) => ({ label: t.label, href: ficheHref(t) })),
        ]}
        courant={territoire.label}
      />
      <EnTeteFiche
        territoire={territoire}
        parent={parent}
        lienRetour={lienRetour(territoire, parent)}
        blocks={blocksTerritoire}
      />
      <ChiffresCles
        territoire={territoire}
        chiffres={keyFigures}
        blocks={blocksTerritoire}
      />
      <SectionBeneficiaires zones={zones} blocks={blocks} />
    </PageWrapper>
  )
}

// Sans PORTRAITS_ENABLED=true au build, aucune fiche n'est générée.
export const getStaticPaths: GetStaticPaths = async () => {
  if (!portraitsActives()) return { paths: [], fallback: false }
  const territoires = await chargerTerritoires()
  return {
    paths: territoires.map((t) => ({ params: { slug: t.slug } })),
    fallback: false,
  }
}

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const [fiche, layout] = await Promise.all([
    propsFiche(String(params?.['slug'])),
    fetchLayoutData(),
  ])
  return { props: { ...fiche, ...layout } }
}
