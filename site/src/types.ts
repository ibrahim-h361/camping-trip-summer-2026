// Mirrors data/SCHEMA.md. Every optional field may be null (or missing) in real data.

export type AvailabilityStatus = 'available' | 'partial' | 'full' | 'first-come' | 'unknown'
export type WindowStatus = 'free' | 'on-request' | 'full' | 'unknown'

export interface TwoNightWindow {
  arrive: string // YYYY-MM-DD
  leave: string | null
  status: WindowStatus
}

export type KidRating = 'great' | 'good' | 'ok' | 'not ideal'

export interface Photo {
  url: string
  credit: string | null
  source_page: string | null
}

export interface Hike {
  name: string
  distance_km_from_camp: number | null
  length: string | null
  difficulty: string | null
  kid_friendly: boolean | null
  url: string | null
}

export interface Attraction {
  name: string
  distance_km: number | null
  note: string | null
}

export interface WaterActivity {
  activity: string
  where: string | null
  details: string | null
  url: string | null
}

export interface Campsite {
  id: string
  name: string
  region: string | null
  operator: string | null
  type: string | null
  lat: number | null
  lng: number | null
  drive_from_christchurch: { km: number | null; minutes: number | null; source: string | null } | null
  booking: { url: string | null; method: string | null; phone: string | null; email: string | null } | null
  website: string | null
  cost: {
    currency: string | null
    tent_site_per_night: string | null
    /** NZD for one night for the whole group */
    per_night_for_group: number | null
    /** NZD for 2 nights for the whole group */
    estimated_total_for_trip: number | null
    estimate_basis: string | null
    notes: string | null
  } | null
  availability: {
    status: AvailabilityStatus
    detail: string | null
    checked_at: string | null
    how_checked: string | null
    two_night_windows: TwoNightWindow[]
  }
  site_types: string[]
  max_people_per_site: number | null
  sites_needed: number | null
  amenities: string[]
  dogs_allowed: boolean | null
  kid_friendly: { rating: KidRating | null; why: string | null } | null
  attractions: Attraction[]
  hikes: Hike[]
  water_activities: WaterActivity[]
  photos: Photo[]
  review_summary: {
    rating: string | null
    rating_out_of_5: number | null
    pros: string[]
    cons: string[]
    considerations: string | null
  } | null
  sources: string[]
  tags: string[]
}
