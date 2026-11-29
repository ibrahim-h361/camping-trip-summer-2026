import { Badge, Flex, Text, Tooltip } from '@radix-ui/themes'
import type { AvailabilityStatus, Campsite } from '../types'
import { AMENITIES, KID_META, STATUS_META, hasAmenity, hasBoatHire } from '../lib/format'

// Phones: badges carry content (status, amenities), so they use 14px text (Radix size 3) below md.
export const BADGE_SIZE = { initial: '3', md: '1' } as const

export function StatusBadge({ status, size }: { status: AvailabilityStatus; size?: '1' | '2' | '3' }) {
  const m = STATUS_META[status]
  return (
    <Badge color={m.color} variant="soft" size={size ?? BADGE_SIZE} radius="full">
      <span className={`status-dot pin--${status}`} aria-hidden />
      {m.label}
    </Badge>
  )
}

export function KidBadge({ c, short = false, size }: { c: Campsite; short?: boolean; size?: '1' | '2' | '3' }) {
  const r = c.kid_friendly?.rating
  if (!r) return null
  const m = KID_META[r]
  const badge = (
    <Badge color={m.color} variant="outline" radius="full" size={size ?? BADGE_SIZE}>
      {short ? `Kids: ${m.short}` : m.label}
    </Badge>
  )
  return c.kid_friendly?.why ? <Tooltip content={c.kid_friendly.why}>{badge}</Tooltip> : badge
}

/** Compact amenity chips for cards: only the amenities the campsite has, plus key extras. */
export function AmenityChips({ c, max = 6 }: { c: Campsite; max?: number }) {
  const chips: string[] = AMENITIES.filter((a) => hasAmenity(c, a.key)).map((a) => a.label)
  if (c.hikes.length) chips.push(`${c.hikes.length} hike${c.hikes.length > 1 ? 's' : ''}`)
  if (hasBoatHire(c)) chips.push('Kayak/boat hire')
  else if (c.water_activities.length) chips.push('Water activities')
  if (c.dogs_allowed === true) chips.push('Dogs OK')
  if (chips.length === 0) {
    return (
      <Text size={{ initial: '2', md: '1' }} color="gray">
        Facilities not listed
      </Text>
    )
  }
  const shown = chips.slice(0, max)
  const rest = chips.length - shown.length
  return (
    <Flex gap="1" wrap="wrap">
      {shown.map((label) => (
        <Badge key={label} color="gray" variant="surface" size={BADGE_SIZE}>
          {label}
        </Badge>
      ))}
      {rest > 0 && (
        <Tooltip content={chips.slice(max).join(', ')}>
          <Badge color="gray" variant="surface" size={BADGE_SIZE}>
            +{rest}
          </Badge>
        </Tooltip>
      )}
    </Flex>
  )
}
