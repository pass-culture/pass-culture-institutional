import type { Blocks, Level, SecretStatus, Territory } from './contract'
import { formatFull, readField } from './values'

// Textes fixes du site, versionnés avec le code (pas dans les fichiers data).

export const PORTRAITS_PATH = '/observatoire/portraits'
export const GLOSSARY_PATH = `${PORTRAITS_PATH}/lexique`
// Adresse publique du site, pour la mention imprimée en tête des fiches.
export const SITE_URL =
  process.env['NEXT_PUBLIC_WEBSITE_URL'] || 'https://pass.culture.fr'

export const LEVELS: Record<Level, string> = {
  country: 'bilan national',
  region: 'région',
  department: 'département',
  drom: 'outre-mer',
  com: 'outre-mer',
}

export const TOOLTIPS: Record<SecretStatus, string> = {
  secret: 'Valeur masquée (secret statistique)',
  not_available: 'Donnée non disponible pour ce territoire',
}

// Trois emojis par chiffre clé, comme le bloc KeyNumber du site.
export const KEY_FIGURE_EMOJIS: Record<string, [string, string, string]> = {
  '19': ['✌️', '🎓', '📱'],
  total_beneficiaries: ['📱', '🎟️', '✨'],
  total_actual_beneficiaries: ['📱', '🎟️', '✨'],
  total_active_partners_global: ['🏛️', '🎭', '📚'],
  share_3plus_category_booked_beneficiaries: ['🎨', '🎬', '🎶'],
  spent: ['💶', '🛍️', '📖'],
  share_engaged_institutions: ['🏫', '🎒', '✏️'],
}

export const BENEFICIARIES_DEFINITION =
  'Un bénéficiaire est un jeune qui a créé son compte et débloqué son crédit individuel. Son territoire est celui de l’adresse déclarée à l’inscription : certains jeunes indiquent le domicile de leurs parents plutôt que leur lieu d’études.'

// La maquette v5 finit par « en France » ; la phrase sert aussi aux fiches régions et
// départements, d'où « du même âge » seul, en attendant la réponse de la design.
export const COVERAGE_DESCRIPTION =
  'Part des jeunes inscrits sur le pass Culture parmi l’ensemble des jeunes du même âge.'

export const PARTNERS_DEFINITION =
  'Les partenaires culturels sont les lieux inscrits sur le pass Culture. Un partenaire est actif s’il a au moins une offre réservable sur les 12 derniers mois, pour les jeunes (volet individuel), pour les établissements scolaires (volet collectif) ou pour les deux.'

export const PRACTICES_DEFINITION =
  'Ce que les jeunes réservent avec leur crédit, et ce qu’ils en ont fait quand il arrive à expiration : combien ils ont dépensé et dans combien de domaines culturels différents.'

export const JOURNEY_INTRODUCTION =
  'Ces deux graphiques suivent les jeunes dont le crédit a expiré : la diversité de leurs réservations sur tout leur parcours, et le montant qu’ils ont dépensé.'

// Sous les barres des domaines et des formats : les parts se rapportent aux domaines
// (ou formats) réservés, pas aux réservations.
export const MULTIPLE_DOMAINS_NOTE =
  'Une réservation peut relever de plusieurs domaines.'
export const MULTIPLE_FORMATS_NOTE =
  'Une réservation peut relever de plusieurs formats.'

export const COLLECTIVE_DEFINITION =
  'Sur le temps scolaire, les établissements reçoivent un crédit pour financer des projets culturels avec leurs élèves. Les réservations comptées ici ont eu lieu ou ne peuvent plus être annulées. Le territoire est celui de l’établissement.'

// Page d'accueil des Portraits : les quatre parties de chaque fiche, avec leurs deux
// emojis (en haut à droite, en bas à gauche).
export const PORTRAIT_CONTENTS = [
  {
    title: 'Bénéficiaires',
    emojis: ['🎟️', '📱'],
    text: 'Combien de jeunes ont reçu un crédit, combien peuvent encore l’utiliser, et quelle part des jeunes de 17 et 18 ans est inscrite.',
  },
  {
    title: 'Partenaires culturels',
    emojis: ['🏛️', '🎭'],
    text: 'Les lieux qui proposent des offres sur le pass, sur le volet individuel, le volet collectif ou les deux, et les réservations qu’ils reçoivent.',
  },
  {
    title: 'Pratiques culturelles',
    emojis: ['🎬', '📚'],
    text: 'Ce que réservent les jeunes, par catégorie, et ce qu’ils ont dépensé quand leur crédit arrive à expiration.',
  },
  {
    title: 'Volet collectif',
    emojis: ['🏫', '🎒'],
    text: 'Les établissements scolaires crédités, la part qui a réservé, le crédit consommé et les domaines artistiques choisis.',
  },
] as const

// « plus de 5 millions » : arrondi au million inférieur, pour que le texte reste vrai.
export function homeIntroduction(blocks: Blocks): string {
  const { value } = readField(blocks, 'beneficiary', 'total_beneficiaries')
  const millions = value === null ? 0 : Math.floor(value / 1_000_000)
  const howMany =
    millions >= 2
      ? `plus de ${millions} millions de jeunes`
      : 'des millions de jeunes'
  return `Le pass Culture a été utilisé par ${howMany} en France depuis sa généralisation en mai 2021. Par région et département, quel est le nombre de jeunes qui l’utilisent ? Par rapport au nombre de jeunes estimé par l’INSEE et en fonction des lieux de résidence ? Combien y a-t-il d’acteurs culturels qui proposent des offres sur l’application et dans le pass Culture à l’école ? Et qu’est-ce que les bénéficiaires réservent ?`
}

const fullValue = (blocks: Blocks, block: keyof Blocks, field: string) => {
  const { value, unit } = readField(blocks, block, field)
  return value === null ? null : formatFull(value, unit)
}

// Phrase d'introduction de l'en-tête. Une valeur manquante retire la phrase chiffrée.
export function introSentence(
  territory: Territory,
  parent: Territory | null,
  blocks: Blocks
): string {
  const activeBeneficiaries = fullValue(
    blocks,
    'beneficiary',
    'total_actual_beneficiaries'
  )
  const partners = fullValue(
    blocks,
    'cultural_partner_activity',
    'total_active_partners_global'
  )
  const figures =
    activeBeneficiaries && partners
      ? `${activeBeneficiaries} jeunes y ont aujourd’hui du crédit à dépenser et ${partners} lieux culturels y proposent des offres.`
      : ''

  if (territory.level === 'country') {
    const credited = fullValue(blocks, 'beneficiary', 'total_beneficiaries')
    const engaged = fullValue(
      blocks,
      'institution_activity',
      'share_engaged_institutions'
    )
    const schoolYear = blocks.institution_activity.scholar_year
    if (!credited || !partners || !engaged)
      return 'Le bilan national du pass Culture.'
    return `Le bilan national du pass Culture : ${credited} jeunes crédités depuis 2021, ${partners} lieux culturels actifs et ${engaged} des établissements scolaires crédités engagés en ${schoolYear}.`
  }

  if (territory.level === 'region') {
    const overview = `${territory.label} réunit ${territory.children.length} départements.`
    const closing =
      figures && 'Découvrez comment ils utilisent le pass Culture.'
    return [overview, figures, closing].filter(Boolean).join(' ')
  }
  const overview =
    territory.level === 'department' && parent
      ? `Le département fait partie de la région ${parent.label}.`
      : ''
  return [overview, figures].filter(Boolean).join(' ')
}
