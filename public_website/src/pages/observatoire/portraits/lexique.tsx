import React from 'react'
import type { GetStaticProps } from 'next'
import Head from 'next/head'

import { portraitsEnabled } from '@/lib/portraits/source'
import { PORTRAITS_PATH } from '@/lib/portraits/texts'
import { PageWrapper } from '@/theme/style'
import { Breadcrumb } from '@/ui/components/portraits/Breadcrumb'
import { DataRequestBanner } from '@/ui/components/portraits/DataRequestBanner'
import {
  Contact,
  DataSources,
  ExternalReferences,
  GlossaryHeader,
  GlossaryTerms,
  Method,
  Timeline,
} from '@/ui/components/portraits/Glossary'
import { PrintStyles } from '@/ui/components/portraits/PrintStyles'
import { fetchLayoutData } from '@/utils/fetchCMS'

export default function GlossaryPage() {
  return (
    <PageWrapper>
      <PrintStyles />
      <Head>
        <title>
          Lexique et références · Portrait de territoire · Observatoire du pass
          Culture
        </title>
        <meta
          name="description"
          content="Les définitions utilisées dans les fiches territoriales, les sources des données et la façon dont elles sont calculées et protégées."
        />
      </Head>
      <GlossaryHeader
        breadcrumb={
          <Breadcrumb
            links={[
              { label: 'Accueil', href: '/' },
              { label: 'Observatoire', href: '/observatoire' },
              { label: 'Portrait de territoire', href: PORTRAITS_PATH },
            ]}
            current="Lexique et références"
          />
        }
      />
      <GlossaryTerms />
      <Timeline />
      <DataSources />
      <Method />
      <ExternalReferences />
      <Contact />
      <DataRequestBanner />
    </PageWrapper>
  )
}

// Sans PORTRAITS_ENABLED=true au build, la page n'est pas générée.
export const getStaticProps: GetStaticProps = async () => {
  if (!portraitsEnabled()) return { notFound: true }
  return { props: await fetchLayoutData() }
}
