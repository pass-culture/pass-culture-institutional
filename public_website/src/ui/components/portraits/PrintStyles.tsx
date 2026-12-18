import { createGlobalStyle } from 'styled-components'

// Impression des pages Portraits. Le bouton « Télécharger en PDF » ouvre l'impression
// du navigateur, qui propose « Enregistrer au format PDF ».
export const PrintStyles = createGlobalStyle`
  @page {
    size: A4;
    margin: 12mm 12mm 14mm;
  }

  @media print {
    /* Les navigateurs n'impriment pas les fonds par défaut : barres et tuiles disparaîtraient. */
    html {
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    /* Seul le contenu s'imprime : ni liens d'évitement, ni en-tête, ni pied de page du site,
       ni bouton des cookies (Axeptio) ou indicateur de développement de Next. */
    body > :not(#__next),
    #__next > :not(#main-content) {
      display: none !important;
    }

    /* Un titre ne termine jamais une page : il suit ce qu'il annonce. */
    #main-content h2,
    #main-content h3 {
      break-after: avoid;
    }

    #main-content p {
      orphans: 3;
      widows: 3;
    }
  }
`
