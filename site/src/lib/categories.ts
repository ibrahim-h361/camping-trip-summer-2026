import type { Campsite } from '../types'
import { ARRIVAL_DATES, freeCount, hasBoatHire, isBeach, isForest, isLake, isMountain, operatorGroup, tripCost } from './format'

// The category row under the search bar. Pure data + predicates; icons live in components/CategoryBar.tsx.
export type CategoryKey =
  | 'all'
  | 'lakes'
  | 'beach'
  | 'forest'
  | 'mountains'
  | 'kids'
  | 'free'
  | 'doc'
  | 'cheapest'
  | 'kayak'
  | 'saved'

export interface Category {
  key: CategoryKey
  label: string
  test: (c: Campsite, saved: Set<string>) => boolean
}

/** "Cheapest" = a 2-night total for the whole group at or under this many NZD. */
export const CHEAP_LIMIT = 300

export const CATEGORIES: Category[] = [
  { key: 'all', label: 'All', test: () => true },
  { key: 'lakes', label: 'Lakes', test: isLake },
  { key: 'beach', label: 'Beach', test: isBeach },
  { key: 'forest', label: 'Forest', test: isForest },
  { key: 'mountains', label: 'Mountains', test: isMountain },
  { key: 'kids', label: 'Great for kids', test: (c) => c.kid_friendly?.rating === 'great' },
  { key: 'free', label: 'Free any 2 nights', test: (c) => freeCount(c) === ARRIVAL_DATES.length },
  { key: 'doc', label: 'DOC', test: (c) => operatorGroup(c) === 'DOC' },
  { key: 'cheapest', label: 'Cheapest', test: (c) => (tripCost(c) ?? Infinity) <= CHEAP_LIMIT },
  { key: 'kayak', label: 'Kayak hire', test: hasBoatHire },
  { key: 'saved', label: 'Saved', test: (c, saved) => saved.has(c.id) },
]

export const CATEGORY_KEYS = CATEGORIES.map((c) => c.key)
export const categoryOf = (k: CategoryKey) => CATEGORIES.find((c) => c.key === k) ?? CATEGORIES[0]
