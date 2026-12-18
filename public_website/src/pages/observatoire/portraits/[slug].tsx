import React from 'react'
import type { GetStaticPaths, GetStaticProps } from 'next'
import Head from 'next/head'

import type { PortraitPageProps, Territory } from '@/lib/portraits/contract'
import {
  loadTerritories,
  portraitProps,
  portraitsEnabled,
} from '@/lib/portraits/source'
import { introSentence, PORTRAITS_PATH } from '@/lib/portraits/texts'
import { PageWrapper } from '@/theme/style'
import { BeneficiariesSection } from '@/ui/components/portraits/BeneficiariesSection'
import { Breadcrumb } from '@/ui/components/portraits/Breadcrumb'
import { CollectiveSection } from '@/ui/components/portraits/CollectiveSection'
import { DataRequestBanner } from '@/ui/components/portraits/DataRequestBanner'
import { KeyFigures } from '@/ui/components/portraits/KeyFigures'
import { PartnersSection } from '@/ui/components/portraits/PartnersSection'
import { PortraitHeader } from '@/ui/components/portraits/PortraitHeader'
import { PracticesSection } from '@/ui/components/portraits/PracticesSection'
import { PrintStyles } from '@/ui/components/portraits/PrintStyles'
import { fetchLayoutData } from '@/utils/fetchCMS'

const portraitHref = (territory: Territory) =>
  `${PORTRAITS_PATH}/${territory.slug}`

function backLink(territory: Territory, parent: Territory | null) {
  if (territory.level === 'country')
    return { label: 'Retour à la carte', href: PORTRAITS_PATH }
  if (territory.level === 'department' && parent)
    return { label: parent.label, href: portraitHref(parent) }
  return { label: 'Retour à la France', href: `${PORTRAITS_PATH}/france` }
}

export default function PortraitPage(props: PortraitPageProps) {
  const { territory, parent, zones, keyFigures, blocks, map, lastMonthLabel } =
    props
  const territoryBlocks = blocks[territory.code]
  if (!territoryBlocks) return null

  // La France n'apparaît pas dans le fil : la page d'accueil Portraits porte la carte nationale.
  const ancestors = parent && parent.level !== 'country' ? [parent] : []

  return (
    <PageWrapper>
      <PrintStyles />
      <Head>
        <title>{`${territory.label} · Portrait de territoire · Observatoire du pass Culture`}</title>
        <meta
          name="description"
          content={introSentence(territory, parent, territoryBlocks)}
        />
      </Head>
      <PortraitHeader
        breadcrumb={
          <Breadcrumb
            links={[
              { label: 'Accueil', href: '/' },
              { label: 'Observatoire', href: '/observatoire' },
              { label: 'Portrait de territoire', href: PORTRAITS_PATH },
              ...ancestors.map((t) => ({
                label: t.label,
                href: portraitHref(t),
              })),
            ]}
            current={territory.label}
          />
        }
        territory={territory}
        parent={parent}
        backLink={backLink(territory, parent)}
        blocks={territoryBlocks}
        map={map}
        lastMonthLabel={lastMonthLabel}
      />
      <KeyFigures
        territory={territory}
        figures={keyFigures}
        blocks={territoryBlocks}
      />
      <BeneficiariesSection zones={zones} blocks={blocks} />
      <PartnersSection zones={zones} blocks={blocks} />
      <PracticesSection zones={zones} blocks={blocks} />
      <CollectiveSection zones={zones} blocks={blocks} />
      <DataRequestBanner onPortrait />
    </PageWrapper>
  )
}

// Sans PORTRAITS_ENABLED=true au build, aucune fiche n'est générée.
export const getStaticPaths: GetStaticPaths = async () => {
  if (!portraitsEnabled()) return { paths: [], fallback: false }
  const territories = await loadTerritories()
  return {
    paths: territories.map((t) => ({ params: { slug: t.slug } })),
    fallback: false,
  }
}

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const [portrait, layout] = await Promise.all([
    portraitProps(String(params?.['slug'])),
    fetchLayoutData(),
  ])
  return { props: { ...portrait, ...layout } }
}
