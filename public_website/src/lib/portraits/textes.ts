import type { Blocks, Level, SecretStatus, Territoire } from './contrat'
import { formaterComplet, lireChamp } from './valeurs'

// Textes fixes du site, versionnés avec le code (pas dans les fichiers data).

export const PORTRAITS_PATH = '/observatoire/portraits'
export const LEXIQUE_PATH = `${PORTRAITS_PATH}/lexique`

export const NIVEAUX: Record<Level, string> = {
  country: 'national',
  region: 'région',
  department: 'département',
  drom: 'outre-mer',
  com: 'outre-mer',
}

export const INFOBULLES: Record<SecretStatus, string> = {
  secret: 'Valeur masquée (secret statistique)',
  not_available: 'Donnée non disponible pour ce territoire',
}

// Trois emojis par chiffre clé, comme le bloc KeyNumber du site.
export const EMOJIS_CHIFFRES_CLES: Record<string, [string, string, string]> = {
  '19': ['✌️', '🎓', '📱'],
  total_actual_beneficiaries: ['📱', '🎟️', '✨'],
  total_active_partners_global: ['🏛️', '🎭', '📚'],
  share_3plus_category_booked_beneficiaries: ['🎨', '🎬', '🎶'],
  avg_actual_amount_spent_at_expiration: ['💶', '🛍️', '📖'],
  share_engaged_institutions: ['🏫', '🎒', '✏️'],
}

export const DEFINITION_BENEFICIAIRES =
  'Un bénéficiaire est un jeune qui a créé son compte et débloqué son crédit individuel. Son territoire est celui de l’adresse déclarée à l’inscription : certains jeunes indiquent le domicile de leurs parents plutôt que leur lieu d’études.'

const complet = (blocks: Blocks, bloc: keyof Blocks, champ: string) => {
  const { valeur, unite } = lireChamp(blocks, bloc, champ)
  return valeur === null ? null : formaterComplet(valeur, unite)
}

// Phrase d'introduction de l'en-tête. Une valeur manquante retire la phrase chiffrée.
export function phraseIntroduction(
  territoire: Territoire,
  parent: Territoire | null,
  blocks: Blocks
): string {
  const actuels = complet(blocks, 'beneficiary', 'total_actual_beneficiaries')
  const partenaires = complet(
    blocks,
    'cultural_partner',
    'total_active_partners_global'
  )
  const chiffres =
    actuels && partenaires
      ? `${actuels} jeunes y ont aujourd’hui du crédit à dépenser et ${partenaires} lieux culturels y proposent des offres.`
      : ''

  if (territoire.level === 'country') {
    const credites = complet(blocks, 'beneficiary', 'total_beneficiaries')
    const engages = complet(
      blocks,
      'institution_activity',
      'share_engaged_institutions'
    )
    const annee = blocks.institution_activity.scholar_year
    if (!credites || !partenaires || !engages)
      return 'Le bilan national du pass Culture.'
    return `Le bilan national du pass Culture : ${credites} jeunes crédités depuis 2021, ${partenaires} lieux culturels actifs et ${engages} des établissements scolaires crédités engagés en ${annee}.`
  }

  if (territoire.level === 'region') {
    const situation = `${territoire.label} réunit ${territoire.children.length} départements.`
    const suite = chiffres && 'Découvrez comment ils utilisent le pass Culture.'
    return [situation, chiffres, suite].filter(Boolean).join(' ')
  }
  const situation =
    territoire.level === 'department' && parent
      ? `Le département fait partie de la région ${parent.label}.`
      : ''
  return [situation, chiffres].filter(Boolean).join(' ')
}
