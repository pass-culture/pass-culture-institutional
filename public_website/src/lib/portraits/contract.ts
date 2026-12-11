// Types du contrat de données des portraits de territoire (version 1.0.0, en cours de gel).
// La référence est portraits.schema.json, côté data (data-gcp) : à générer depuis le schéma
// quand il sera livré. Le site lit ces fichiers et les assemble, sans calculer de valeur.

import type { FranceShapes, HeaderMap } from './maps'

export type Code = string // FR, R84, D69, D2A, COM…
export type Level = 'country' | 'region' | 'department' | 'drom' | 'com'
export type Value = number | null // null : voir field_status ou secret_status du bloc
export type SecretStatus = 'secret' | 'not_available'

export interface Territory {
  code: Code
  level: Level
  slug: string
  label: string
  label_in: string
  parent: Code | null
  children: Code[]
}

export interface KeyFigure {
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
  key_figures: KeyFigure[]
  home_key_figures: KeyFigure[]
}

export interface BreakdownRow {
  code: string
  label: string
  value: Value
  share: Value
}

export type Point = [months: string, value: Value]

export interface Series {
  code: string
  label: string
  last_value: Value
  points: Point[]
}

// secret_status : tout le bloc est masqué. field_status : seulement certains champs.
type Block<T> = T & {
  secret_status?: SecretStatus
  field_status?: Record<string, SecretStatus>
}

export interface Blocks {
  beneficiary: Block<{
    total_beneficiaries: Value
    total_actual_beneficiaries: Value
    share_actual_beneficiaries: Value
    share_in_qpv: Value
    share_rural: Value
  }>
  beneficiary_by_age: Block<{ series: Series[] }>
  beneficiary_coverage: Block<{ series: Series[] }> // code 19 = « 18 ans », 18 = « 17 ans »
  cultural_partner: Block<{
    total_active_partners_global: Value
    total_cumulative_activated_partners_global: Value
    share_active_partners_collective: Value
    breakdown: BreakdownRow[]
  }>
  cultural_partner_by_type: Block<{ breakdown: BreakdownRow[] }>
  booking_venue: Block<{
    total_bookings: Value
    total_revenue_amount: Value
    total_collective_bookings: Value
    total_collective_amount_spent: Value
  }>
  booking_beneficiary: Block<{
    total_used_bookings: Value
    breakdown: BreakdownRow[]
  }>
  diversity: Block<{
    total_expired_deposit_beneficiaries: Value
    share_3plus_category_booked_beneficiaries: Value
  }>
  diversity_by_category: Block<{ breakdown: BreakdownRow[] }>
  diversity_amount: Block<{ series: Series[] }>
  institution_activity: Block<{
    scholar_year: string
    total_institutions: Value
    total_engaged_institutions: Value
    share_engaged_institutions: Value
    total_ever_credited_institutions: Value
    total_collective_bookings: Value
    total_collective_amount_spent: Value
    share_deposit_spent: Value
    series: Series[]
  }>
  student_coverage: Block<{
    total_engaged_students: Value
    share_engaged_students: Value
  }>
  institution_booking_collective_by_domain: Block<{
    total_collective_bookings: Value
    breakdown: BreakdownRow[]
  }>
  institution_booking_collective_by_format: Block<{
    total_collective_bookings: Value
    breakdown: BreakdownRow[]
  }>
}

export interface TerritoryFile {
  schema_version: string
  last_month: string
  code: Code
  blocks: Blocks
}

// Ce que reçoit une fiche : assemblé au build, sans calcul.
export interface PortraitPageProps {
  territory: Territory
  parent: Territory | null
  zones: Territory[] // [département, région, France] : ordre du sélecteur de zone
  lastMonthLabel: string
  keyFigures: KeyFigure[]
  blocks: Record<Code, Blocks>
  map: HeaderMap | null
}

// Ce que reçoit la page d'accueil des Portraits (carte de France).
export interface PortraitsHomeProps {
  france: Territory
  territories: Territory[] // enfants de la France : régions, DROM, COM
  figures: KeyFigure[] // manifest.home_key_figures
  blocks: Blocks // blocs de la France
  map: FranceShapes
}
