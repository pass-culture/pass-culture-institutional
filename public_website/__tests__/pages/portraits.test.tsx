import { afterEach, describe, expect, it, vi } from 'vitest'

import { getStaticPaths } from '@/pages/observatoire/portraits/[slug]'
import { getStaticProps } from '@/pages/observatoire/portraits/index'
import { getStaticProps as getGlossaryStaticProps } from '@/pages/observatoire/portraits/lexique'

describe('Portrait pages', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('generates no portrait without PORTRAITS_ENABLED', async () => {
    vi.stubEnv('PORTRAITS_ENABLED', '')

    expect(await getStaticPaths({})).toEqual({ paths: [], fallback: false })
  })

  it('generates one portrait per territory when the flag is on', async () => {
    vi.stubEnv('PORTRAITS_ENABLED', 'true')

    const { paths } = await getStaticPaths({})
    expect(paths).toEqual([
      { params: { slug: 'france' } },
      { params: { slug: 'auvergne-rhone-alpes' } },
      { params: { slug: 'rhone' } },
    ])
  })
})

describe('Portraits home', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('is not generated without PORTRAITS_ENABLED', async () => {
    vi.stubEnv('PORTRAITS_ENABLED', '')

    expect(await getStaticProps({})).toEqual({ notFound: true })
  })
})

describe('Glossary page', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('is not generated without PORTRAITS_ENABLED', async () => {
    vi.stubEnv('PORTRAITS_ENABLED', '')

    expect(await getGlossaryStaticProps({})).toEqual({ notFound: true })
  })
})
