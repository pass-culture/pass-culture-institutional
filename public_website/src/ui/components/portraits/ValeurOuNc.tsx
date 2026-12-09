import React from 'react'

import { INFOBULLES } from '@/lib/portraits/textes'
import { formaterCourt, type ValeurAffichee } from '@/lib/portraits/valeurs'

// Valeur courte, ou « n.c. » avec l'explication du statut (décision 1 du contrat).
export function ValeurOuNc(props: { donnee: ValeurAffichee }) {
  const { valeur, statut, unite } = props.donnee
  if (valeur === null || statut !== 'ok') {
    const explication = INFOBULLES[statut === 'ok' ? 'not_available' : statut]
    return (
      <abbr title={explication} aria-label={`n.c. : ${explication}`}>
        n.c.
      </abbr>
    )
  }
  return <React.Fragment>{formaterCourt(valeur, unite)}</React.Fragment>
}
