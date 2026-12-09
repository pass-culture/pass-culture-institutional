// Types du contrat de données des portraits de territoire (version 1.0.0, en cours de gel).
// La référence est portraits.schema.json, côté data (data-gcp) : à générer depuis le schéma
// quand il sera livré. Le site lit ces fichiers et les assemble, sans calculer de valeur.

export type Code = string // FR, R84, D69, D2A, COM…
export type Level = 'country' | 'region' | 'department' | 'drom' | 'com'
export type Valeur = number | null // null : voir field_status ou secret_status du bloc
export type SecretStatus = 'secret' | 'not_available'

export interface Territoire {
  code: Code
  level: Level
  slug: string
  label: string
  label_in: string
  parent: Code | null
  children: Code[]
}

export interface ChiffreCle {
  block: keyof Blocks
  series?: string // pointe vers la last_value d'une série (proposition, à valider)
  field: string
  label: string
}

export interface Manifest {
  schema_version: string
  period: string
  last_month: string
  last_month_label: string
  generated_at: string
  key_figures: ChiffreCle[]
  home_key_figures: ChiffreCle[]
}

export interface Ligne {
  code: string
  label: string
  value: Valeur
  share: Valeur
}

export type Point = [mois: string, valeur: Valeur]

export interface Serie {
  code: string
  label: string
  last_value: Valeur
  points: Point[]
}

// secret_status : tout le bloc est masqué. field_status : seulement certains champs.
type Bloc<T> = T & {
  secret_status?: SecretStatus
  field_status?: Record<string, SecretStatus>
}

export interface Blocks {
  beneficiary: Bloc<{
    total_beneficiaries: Valeur
    total_actual_beneficiaries: Valeur
    share_actual_beneficiaries: Valeur
    share_in_qpv: Valeur
    share_rural: Valeur
  }>
  beneficiary_by_age: Bloc<{ series: Serie[] }>
  beneficiary_coverage: Bloc<{ series: Serie[] }> // code 19 = « 18 ans », 18 = « 17 ans »
  cultural_partner: Bloc<{
    total_active_partners_global: Valeur
    total_cumulative_activated_partners_global: Valeur
    share_active_partners_collective: Valeur
    breakdown: Ligne[]
  }>
  cultural_partner_by_type: Bloc<{ breakdown: Ligne[] }>
  booking_venue: Bloc<{
    total_bookings: Valeur
    total_revenue_amount: Valeur
    total_collective_bookings: Valeur
    total_collective_amount_spent: Valeur
  }>
  booking_beneficiary: Bloc<{ total_used_bookings: Valeur; breakdown: Ligne[] }>
  diversity: Bloc<{
    total_expired_deposit_beneficiaries: Valeur
    share_3plus_category_booked_beneficiaries: Valeur
  }>
  diversity_by_category: Bloc<{ breakdown: Ligne[] }>
  diversity_amount: Bloc<{ series: Serie[] }>
  institution_activity: Bloc<{
    scholar_year: string
    total_institutions: Valeur
    total_engaged_institutions: Valeur
    share_engaged_institutions: Valeur
    total_ever_credited_institutions: Valeur
    total_collective_bookings: Valeur
    total_collective_amount_spent: Valeur
    share_deposit_spent: Valeur
    series: Serie[]
  }>
  student_coverage: Bloc<{
    total_engaged_students: Valeur
    share_engaged_students: Valeur
  }>
  institution_booking_collective_by_domain: Bloc<{
    total_collective_bookings: Valeur
    breakdown: Ligne[]
  }>
  institution_booking_collective_by_format: Bloc<{
    total_collective_bookings: Valeur
    breakdown: Ligne[]
  }>
}

export interface FichierTerritoire {
  schema_version: string
  last_month: string
  code: Code
  blocks: Blocks
}

// Ce que reçoit une fiche : assemblé au build, sans calcul.
export interface PortraitPageProps {
  territoire: Territoire
  parent: Territoire | null
  zones: Territoire[] // [département, région, France] : ordre du sélecteur de zone
  lastMonthLabel: string
  keyFigures: ChiffreCle[]
  blocks: Record<Code, Blocks>
}
