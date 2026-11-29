import { forwardRef } from 'react'
import { Box, Button, Card, Flex, Heading, Inset, Text } from '@radix-ui/themes'
import { ClockIcon, ImageIcon } from '@radix-ui/react-icons'
import type { Campsite } from '../types'
import { formatCost, formatDrive } from '../lib/format'
import { SafeImage } from './SafeImage'
import { campHref } from '../lib/urlState'
import { AmenityChips, KidBadge, StatusBadge } from './Badges'

interface Props {
  c: Campsite
  selected: boolean
  onSelect: (c: Campsite) => void
  onOpenPhoto: (c: Campsite, index: number) => void
  /** The first card's photo is the page's largest paint on phones: load it at once. */
  priority?: boolean
}

export const CampCard = forwardRef<HTMLDivElement, Props>(function CampCard(
  { c, selected, onSelect, onOpenPhoto, priority = false },
  ref,
) {
  const drive = formatDrive(c)
  const cost = formatCost(c.cost?.estimated_total_for_trip, c.cost?.currency)
  const photo = c.photos[0]

  return (
    <Card
      ref={ref}
      className="camp-card"
      data-selected={selected || undefined}
      size="2"
      onClick={() => onSelect(c)}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          onSelect(c)
        }
      }}
      tabIndex={0}
      aria-label={`${c.name}. Show on map`}
    >
      <Inset clip="padding-box" side="top" pb="current">
        <button
          type="button"
          className="camp-card__photo"
          aria-label={photo ? `Open photo of ${c.name}` : `No photo for ${c.name}`}
          disabled={!photo}
          onClick={(e) => {
            e.stopPropagation()
            if (photo) onOpenPhoto(c, 0)
          }}
        >
          <SafeImage
            src={photo?.url}
            alt={c.name}
            className="camp-card__img"
            sizes="(max-width: 639px) 100vw, 400px"
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
          />
          {c.photos.length > 1 && (
            <span className="camp-card__photo-count">
              <ImageIcon /> {c.photos.length}
            </span>
          )}
        </button>
      </Inset>

      <Flex direction="column" gap="2">
        <Flex justify="between" align="start" gap="2">
          <Box minWidth="0">
            <Heading as="h3" size="3" className="clamp-2">
              {c.name}
            </Heading>
            <Text as="p" size={{ initial: '2', md: '1' }} color="gray">
              {[c.region, c.type].filter(Boolean).join(' · ') || 'Region not listed'}
            </Text>
          </Box>
          <StatusBadge status={c.availability.status} />
        </Flex>

        <Flex justify="between" align="end" gap="3" wrap="wrap">
          <Flex direction="column" gap="1">
            <Text size={{ initial: '2', md: '1' }} color="gray">
              Drive from Christchurch
            </Text>
            <Flex align="center" gap="1">
              <ClockIcon />
              <Text size="2" weight="medium">
                {drive ?? 'Not known'}
              </Text>
            </Flex>
          </Flex>
          <Flex direction="column" gap="1" align="end">
            <Text size={{ initial: '2', md: '1' }} color="gray">
              Est. trip cost
            </Text>
            <Text size="4" weight="bold" className="tabular">
              {cost ?? '—'}
            </Text>
          </Flex>
        </Flex>

        <Flex gap="2" wrap="wrap" align="center">
          <KidBadge c={c} />
        </Flex>
        <AmenityChips c={c} />

        <Flex justify="end" mt="1">
          <Button asChild size="2" variant="soft">
            <a href={campHref(c.id)} onClick={(e) => e.stopPropagation()}>
              View details
            </a>
          </Button>
        </Flex>
      </Flex>
    </Card>
  )
})
