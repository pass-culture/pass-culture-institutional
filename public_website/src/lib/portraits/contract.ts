// Types du contrat de données des portraits de territoire (version 1.x).
// La référence est observatory.schema.json, dans le job export_observatory de data-gcp.
// Le site lit ces fichiers et les assemble, sans calculer de valeur.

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
  label_in: string // « dans le Rhône », « en Corse-du-Sud », « à Paris »
  parent: Code | null
  children: Code[]
  insee_code: string | null
}

export interface KeyFigure {
  block: keyof Blocks
  series?: string // pointe vers la last_value de cette série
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
  grouped_labels?: string[] // libellés regroupés dans la ligne « Autres »
}

// Types de lieu : des nombres, sans part.
export type CountBreakdownRow = Omit<BreakdownRow, 'share'>

// Période d'un point : un mois (« 2026-12 ») ou un trimestre (« 2026-Q4 »).
export type Point = [period: string, value: Value]

export interface Series {
  code: string
  label: string
  last_value: Value
  points: Point[]
}

// Bloc entier masqué (secret_status) : ses champs peuvent manquer, une fiche vérifie le
// statut avant de les lire. field_status : seulement certains champs, mis à null.
type Block<T> =
  | (T & {
      secret_status?: undefined
      field_status?: Record<string, SecretStatus>
    })
  | (Partial<T> & {
      secret_status: SecretStatus
      field_status?: Record<string, SecretStatus>
    })

export interface Blocks {
  beneficiary: Block<{
    total_beneficiaries: Value
    total_actual_beneficiaries: Value
    share_in_qpv: Value
    share_rural: Value
  }>
  beneficiary_coverage: Block<{ series: Series[] }> // code 19 = « 18 ans », 18 = « 17 ans »
  cultural_partner_activity: Block<{
    total_active_partners_global: Value
    total_cumulative_activated_partners_global: Value
    share_active_partners_collective: Value
    breakdown: BreakdownRow[]
  }>
  cultural_partner_activity_by_type: Block<{ breakdown: CountBreakdownRow[] }>
  cultural_partner_booking: Block<{
    total_bookings: Value
    total_revenue_amount: Value
    total_collective_bookings: Value
    total_collective_amount_spent: Value
  }>
  beneficiary_booking: Block<{
    total_used_bookings: Value
    breakdown: BreakdownRow[]
  }>
  diversity: Block<{
    total_expired_deposit_beneficiaries: Value
    share_3plus_category_booked_beneficiaries: Value
  }>
  diversity_by_category: Block<{ breakdown: BreakdownRow[] }>
  diversity_amount: Block<{ series: Series[] }> // codes deposit et spent, par trimestre
  institution_activity: Block<{
    scholar_year: string | null
    total_institutions: Value
    total_engaged_institutions: Value
    share_engaged_institutions: Value
    total_collective_bookings: Value
    total_collective_amount_spent: Value
    share_deposit_spent: Value
    series: Series[] // une courbe par année scolaire livrée
  }>
  student_coverage: Block<{
    scholar_year: string | null
    total_engaged_students: Value
    share_engaged_students: Value
  }>
  institution_booking_collective_by_domain: Block<{ breakdown: BreakdownRow[] }>
  institution_booking_collective_by_format: Block<{ breakdown: BreakdownRow[] }>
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
