import React from 'react'
import type { GetStaticProps } from 'next'
import Head from 'next/head'

import type { PortraitsHomeProps } from '@/lib/portraits/contract'
import { homeProps, portraitsEnabled } from '@/lib/portraits/source'
import { homeIntroduction } from '@/lib/portraits/texts'
import { PageWrapper } from '@/theme/style'
import { Breadcrumb } from '@/ui/components/portraits/Breadcrumb'
import { DataRequestBanner } from '@/ui/components/portraits/DataRequestBanner'
import { HomeHeader } from '@/ui/components/portraits/HomeHeader'
import { KeyFigures } from '@/ui/components/portraits/KeyFigures'
import { PortraitContents } from '@/ui/components/portraits/PortraitContents'
import { PrintStyles } from '@/ui/components/portraits/PrintStyles'
import { fetchLayoutData } from '@/utils/fetchCMS'

export default function PortraitsHome(props: PortraitsHomeProps) {
  const { france, territories, figures, blocks, map } = props
  const introduction = homeIntroduction(blocks)
  return (
    <PageWrapper>
      <PrintStyles />
      <Head>
        <title>Portraits de territoires · Observatoire du pass Culture</title>
        <meta name="description" content={introduction} />
      </Head>
      <HomeHeader
        breadcrumb={
          <Breadcrumb
            links={[
              { label: 'Accueil', href: '/' },
              { label: 'Observatoire', href: '/observatoire' },
            ]}
            current="Portrait de territoire"
          />
        }
        france={france}
        territories={territories}
        introduction={introduction}
        map={map}
      />
      <KeyFigures territory={france} figures={figures} blocks={blocks} home />
      <PortraitContents />
      <DataRequestBanner />
    </PageWrapper>
  )
}

// Sans PORTRAITS_ENABLED=true au build, la page n'est pas générée.
export const getStaticProps: GetStaticProps = async () => {
  if (!portraitsEnabled()) return { notFound: true }
  const [home, layout] = await Promise.all([homeProps(), fetchLayoutData()])
  return { props: { ...home, ...layout } }
}
