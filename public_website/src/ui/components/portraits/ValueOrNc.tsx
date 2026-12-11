import React from 'react'

import { TOOLTIPS } from '@/lib/portraits/texts'
import { type DisplayedValue, formatShort } from '@/lib/portraits/values'

// Valeur courte, ou « n.c. » avec l'explication du statut (décision 1 du contrat).
export function ValueOrNc(props: {
  data: DisplayedValue
  thousandsThreshold?: number
}) {
  const { value, status, unit } = props.data
  if (value === null || status !== 'ok') {
    const explanation = TOOLTIPS[status === 'ok' ? 'not_available' : status]
    return (
      <abbr title={explanation} aria-label={`n.c. : ${explanation}`}>
        n.c.
      </abbr>
    )
  }
  return (
    <React.Fragment>
      {formatShort(value, unit, props.thousandsThreshold)}
    </React.Fragment>
  )
}
