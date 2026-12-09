import { afterEach, describe, expect, it, vi } from 'vitest'

import { getStaticPaths } from '@/pages/observatoire/portraits/[slug]'

describe('Fiches Portraits', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('ne génère aucune fiche sans PORTRAITS_ENABLED', async () => {
    vi.stubEnv('PORTRAITS_ENABLED', '')

    expect(await getStaticPaths({})).toEqual({ paths: [], fallback: false })
  })

  it('génère une fiche par territoire quand le drapeau est actif', async () => {
    vi.stubEnv('PORTRAITS_ENABLED', 'true')

    const { paths } = await getStaticPaths({})
    expect(paths).toEqual([
      { params: { slug: 'france' } },
      { params: { slug: 'auvergne-rhone-alpes' } },
      { params: { slug: 'rhone' } },
    ])
  })
})
