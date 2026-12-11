// Contenus de la page Lexique et références, versionnés avec le code comme les autres
// textes fixes des Portraits.

type GlossaryTerm = {
  // Ancre de la définition : les liens « ? » des fiches y mènent, ne pas la renommer.
  anchor: string
  term: string
  definition: string
  note?: string
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    anchor: 'beneficiaire',
    term: 'Bénéficiaire',
    definition:
      'Jeune qui a téléchargé l’application, créé son compte et fourni les informations attestant de son âge pour débloquer son crédit individuel. Tous les jeunes ayant fait ces démarches sont comptés, qu’ils aient réservé ou non.',
    note: 'Le territoire d’un bénéficiaire est celui de l’adresse déclarée à l’inscription. Elle peut différer de son lieu de vie : certains jeunes déclarent le domicile de leurs parents plutôt que leur lieu d’études.',
  },
  {
    anchor: 'actuel',
    term: 'Bénéficiaire actuel',
    definition:
      'Bénéficiaire qui a encore du crédit individuel disponible et qui n’a pas atteint l’âge limite (la veille de ses 21 ans).',
  },
  {
    anchor: 'couverture',
    term: 'Taux de couverture',
    definition:
      'Part d’une population d’un âge donné inscrite sur le pass Culture. Le taux de couverture à 18 ans rapporte le nombre de jeunes inscrits ayant eu 19 ans au cours des 12 derniers mois au nombre total de jeunes ayant eu 19 ans sur la même période. Le taux à 17 ans suit la même logique, un an plus tôt.',
    note: 'La population est une estimation de l’INSEE. À l’échelle d’un département, la marge d’erreur est plus forte et le taux peut dépasser 100 %.',
  },
  {
    anchor: 'qpv',
    term: 'QPV',
    definition:
      'Quartier prioritaire de la politique de la ville. La part de bénéficiaires en QPV est calculée à partir de l’adresse déclarée à l’inscription.',
  },
  {
    anchor: 'rural',
    term: 'Zone rurale',
    definition:
      'Commune classée rurale selon la grille communale de densité de l’INSEE. La part de bénéficiaires en zone rurale est calculée à partir de l’adresse déclarée à l’inscription.',
  },
  {
    anchor: 'partenaire',
    term: 'Partenaire culturel actif',
    definition:
      'Acteur culturel inscrit sur le pass Culture, identifié par son lieu, ayant au moins une offre réservable au cours des 12 derniers mois. L’inscription est validée par le pass Culture ou les services académiques.',
    note: 'Un partenaire est actif sur le volet individuel, sur le volet collectif ou sur les deux. Les offres peuvent être saisies à la main ou synchronisées depuis les outils du lieu (catalogue de librairie, billetterie).',
  },
  {
    anchor: 'cohorte',
    term: 'Cohorte sortante',
    definition:
      'Ensemble des bénéficiaires dont le crédit expire au cours d’un même mois.',
    note: 'Montant moyen octroyé : ce qu’un jeune de la cohorte a reçu sur toute sa vie pass Culture (crédits à 15, 16, 17 et 18 ans selon son âge d’entrée). Montant moyen dépensé : ce qu’il a réellement dépensé sur le volet individuel. Il est toujours inférieur ou égal au montant octroyé.',
  },
  {
    anchor: 'diversite',
    term: 'Diversité',
    definition:
      'Part des jeunes dont le crédit a expiré qui ont réservé dans au moins trois catégories d’offres différentes.',
  },
  {
    anchor: 'categorie',
    term: 'Catégorie d’offre',
    definition:
      'Famille culturelle d’une offre individuelle : livre, cinéma, musique enregistrée, concert et festival, spectacle vivant, musée et patrimoine, beaux-arts, pratique artistique, instrument, jeu, conférence, presse et médias.',
  },
  {
    anchor: 'individuel',
    term: 'Volet individuel',
    definition:
      'Action du pass Culture en direction des jeunes, hors temps scolaire : un crédit et une application géolocalisée pour découvrir et réserver des propositions culturelles dans leur territoire ou ailleurs.',
  },
  {
    anchor: 'collectif',
    term: 'Volet collectif',
    definition:
      'Action du pass Culture sur le temps scolaire. Les établissements reçoivent un crédit pour mener des projets culturels avec leurs enseignants et des acteurs culturels. Soit l’acteur culturel se rend dans l’établissement, soit les élèves se déplacent ; le transport n’est pas compté dans le prix de la réservation.',
    note: 'Les réservations comptées ont eu lieu ou sont prévues plus tard dans l’année mais ne peuvent plus être annulées. Les domaines artistiques sont ceux déclarés pour chaque offre.',
  },
]

type TimelineStep = {
  emojis: [string, string]
  date: string
  event: string
}

export const TIMELINE: TimelineStep[] = [
  {
    emojis: ['🧪', '🎟️'],
    date: '2019',
    event: 'Expérimentation du volet individuel à 18 ans · crédit de 500 €',
  },
  {
    emojis: ['🚀', '🇫🇷'],
    date: 'Mai 2021',
    event: 'Généralisation du volet individuel à 18 ans · 300 €',
  },
  {
    emojis: ['🎒', '🏫'],
    date: 'Janvier 2022',
    event:
      'Ouverture aux 15-17 ans (20 € à 15 ans, 30 € à 16 et 17 ans) et généralisation du volet collectif (lycées, 3ᵉ, 4ᵉ)',
  },
  {
    emojis: ['📚', '✏️'],
    date: 'Rentrée 2023',
    event: 'Volet collectif élargi aux classes de 6ᵉ et 5ᵉ',
  },
  {
    emojis: ['🔄', '💶'],
    date: 'Mars 2025',
    event: '15-16 ans : offres gratuites · 50 € à 17 ans · 150 € à 18 ans',
  },
]

export type ReferenceItem = {
  emoji: string
  title: string
  description: string
  url?: string
}

export const DATA_SOURCES_INTRODUCTION =
  'Les fiches sont calculées à partir des données de l’application et du portail professionnel du pass Culture, agrégées au département puis sommées à la région et au national.'

export const DATA_SOURCES: ReferenceItem[] = [
  {
    emoji: '👤',
    title: 'Bénéficiaires',
    description:
      'Comptes et crédits des jeunes, par mois, département de résidence, âge, QPV et densité.',
  },
  {
    emoji: '📈',
    title: 'Taux de couverture',
    description:
      'Bénéficiaires sur 12 mois glissants, rapportés aux estimations de population de l’INSEE.',
  },
  {
    emoji: '🏛️',
    title: 'Partenaires culturels',
    description:
      'Lieux inscrits et offres réservables, par mois et département du lieu.',
  },
  {
    emoji: '🎫',
    title: 'Réservations',
    description:
      'Réservations individuelles utilisées et réservations collectives confirmées, par département du lieu ou de l’établissement.',
  },
  {
    emoji: '⏳',
    title: 'Cohortes sortantes et diversité',
    description:
      'Bénéficiaires dont le crédit expire, montants reçus et dépensés, catégories réservées.',
  },
  {
    emoji: '🏫',
    title: 'Établissements et élèves',
    description:
      'Crédits des établissements par année scolaire, réservations, élèves concernés.',
  },
]

export const METHOD = {
  paragraphs: [
    'Les données sont mises à jour deux fois par an, en janvier (données à fin décembre) et en juillet (données à fin juin). Elles démarrent en janvier 2022. Certains chiffres sont arrondis pour faciliter la lecture.',
    'Les comptages sont protégés par la méthode des clés aléatoires (Cell Key Method), technique statistique de perturbation de données recommandée par l’INSEE et Eurostat : les petits effectifs sont légèrement modifiés pour qu’aucune personne ne puisse être identifiée, les grands effectifs et les totaux restent quasiment exacts. Les montants sont masqués quand l’effectif correspondant est inférieur à 5.',
  ],
  note: 'Conséquence : la somme des départements peut différer de quelques unités du total régional ou national.',
}

export const EXTERNAL_REFERENCES: ReferenceItem[] = [
  {
    emoji: '📊',
    title: 'Estimations de population',
    description: 'INSEE, estimations annuelles par âge et département',
    url: 'https://www.insee.fr/fr/statistiques/1893198',
  },
  {
    emoji: '🌾',
    title: 'Grille communale de densité',
    description: 'INSEE, classement rural / urbain des communes',
    url: 'https://www.insee.fr/fr/information/6439600',
  },
  {
    emoji: '🏘️',
    title: 'Quartiers prioritaires de la politique de la ville',
    description:
      'Système d’information géographique de la politique de la ville',
    url: 'https://sig.ville.gouv.fr/',
  },
  {
    emoji: '🗺️',
    title: 'Code officiel géographique',
    description: 'INSEE, découpage en régions et départements',
    url: 'https://www.insee.fr/fr/information/2560452',
  },
  {
    emoji: '📂',
    title: 'Jeux de données ouverts',
    description:
      'Les tables départementales seront publiées sur data.gouv.fr. Lien à venir.',
  },
]

export const CONTACT_EMAIL = 'collectivites@passculture.app'

// L'adresse du formulaire de demande n'est pas encore arrêtée : en attendant, la demande
// part par e-mail à l'équipe collectivités.
export const DATA_REQUEST = {
  eyebrow: 'Vous ne trouvez pas la donnée qu’il vous faut ?',
  title: 'Demande spécifique de data',
  label: 'Faire une demande',
  href: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Demande spécifique de data')}`,
}
