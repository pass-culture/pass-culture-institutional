import React from 'react'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'

import { act, render, screen } from '../../index'
import { CONTACT_EMAIL, GLOSSARY_TERMS } from '@/lib/portraits/glossary'
import { DataRequestBanner } from '@/ui/components/portraits/DataRequestBanner'
import {
  ExternalReferences,
  GlossaryTerms,
} from '@/ui/components/portraits/Glossary'

const COMPONENTS = resolve(__dirname, '../../../src/ui/components/portraits')

afterEach(() => {
  window.history.replaceState(null, '', '/')
})

describe('Glossary terms', () => {
  it('defines every term the portraits link to', () => {
    const linked = [
      'BeneficiariesSection',
      'PartnersSection',
      'PracticesSection',
      'CollectiveSection',
    ].flatMap((name) =>
      Array.from(
        readFileSync(`${COMPONENTS}/${name}.tsx`, 'utf8').matchAll(
          /glossaryAnchor="([^"]+)"/g
        ),
        (match) => match[1]
      )
    )
    const anchors = GLOSSARY_TERMS.map((term) => term.anchor)

    expect(linked.length).toBeGreaterThan(0)
    expect(anchors).toEqual(expect.arrayContaining(linked))
  })

  it('opens the term the address points to', () => {
    window.history.replaceState(null, '', '/#couverture')
    Element.prototype.scrollIntoView = () => {}
    render(<GlossaryTerms />)

    const open = Array.from(document.querySelectorAll('details')).filter(
      (term) => term.open
    )
    expect(open.map((term) => term.id)).toEqual(['couverture'])
  })

  it('opens every term for print, then closes them again', () => {
    render(<GlossaryTerms />)
    const terms = Array.from(document.querySelectorAll('details'))
    terms[0]!.open = true

    act(() => {
      window.dispatchEvent(new Event('beforeprint'))
    })
    expect(terms.every((term) => term.open)).toBe(true)

    act(() => {
      window.dispatchEvent(new Event('afterprint'))
    })
    expect(terms.filter((term) => term.open)).toEqual([terms[0]])
  })

  it('is accessible', async () => {
    const { container } = render(<GlossaryTerms />)

    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('External references', () => {
  it('says the links open a new window', () => {
    render(<ExternalReferences />)

    const link = screen.getByRole('link', {
      name: 'Estimations de population (nouvelle fenêtre)',
    })
    expect(link.getAttribute('target')).toBe('_blank')
    expect(screen.getByText('Jeux de données ouverts').closest('a')).toBeNull()
  })
})

describe('DataRequestBanner', () => {
  it('sends the request by e-mail until the form exists', () => {
    render(<DataRequestBanner />)

    const link = screen.getByRole('link', { name: 'Faire une demande' })
    expect(link.getAttribute('href')).toBe(
      `mailto:${CONTACT_EMAIL}?subject=Demande%20sp%C3%A9cifique%20de%20data`
    )
    expect(link.getAttribute('target')).toBe('_self')
  })
})
