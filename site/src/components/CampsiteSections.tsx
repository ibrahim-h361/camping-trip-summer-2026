import type { ReactNode } from 'react'
import { Badge, Box, Button, Callout, DataList, Flex, Grid, Heading, Link, Table, Text } from '@radix-ui/themes'
import { CheckCircledIcon, CrossCircledIcon, ExternalLinkIcon, InfoCircledIcon } from '@radix-ui/react-icons'
import type { Campsite } from '../types'
import { formatCost, formatDate, formatDrive, isSafeUrl } from '../lib/format'
import { SafeImage } from './SafeImage'
import { BADGE_SIZE, StatusBadge } from './Badges'

// Building blocks of the campsite detail page. Each one tolerates null / empty data.

export function Section({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  return (
    <Box asChild>
      <section className="detail-section" aria-labelledby={id}>
        <Heading as="h2" size="4" mb="3" id={id}>
          {title}
        </Heading>
        {children}
      </section>
    </Box>
  )
}

export const Missing = ({ children = 'Not known' }: { children?: ReactNode }) => (
  <Text size="2" color="gray">
    {children}
  </Text>
)

function ExtLink({ href, children }: { href: string | null; children: ReactNode }) {
  if (!isSafeUrl(href)) return <>{children}</>
  return (
    <Link href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </Link>
  )
}

function hostname(u: string) {
  try {
    const url = new URL(u)
    return url.hostname.replace(/^www\./, '') + url.pathname.replace(/\/$/, '')
  } catch {
    return u
  }
}

export function Gallery({ c, onOpenPhoto }: { c: Campsite; onOpenPhoto: (c: Campsite, index: number) => void }) {
  if (c.photos.length === 0) {
    return <SafeImage src={null} alt={c.name} className="gallery__img gallery__img--empty" placeholderLabel="No photos yet" />
  }
  const shown = c.photos.slice(0, 5)
  return (
    <Box
      className={`gallery${shown.length === 1 ? ' gallery--single' : ''}`}
      // data-driven: how many thumbnails sit beside the lead photo
      style={{ ['--thumbs' as string]: Math.max(1, shown.length - 1), ['--thumb-cols' as string]: Math.max(3, shown.length - 1) }}
    >
      {shown.map((p, i) => (
        <button
          key={p.url + i}
          type="button"
          className={`gallery__item${i === 0 ? ' gallery__item--lead' : ''}`}
          onClick={() => onOpenPhoto(c, i)}
          aria-label={`Open photo ${i + 1} of ${c.photos.length}`}
        >
          <SafeImage
            src={p.url}
            alt={`${c.name}, photo ${i + 1}`}
            className="gallery__img"
            loading={i === 0 ? 'eager' : 'lazy'}
            fetchPriority={i === 0 ? 'high' : undefined}
            sizes={i === 0 ? '(max-width: 767px) 100vw, 800px' : '(max-width: 767px) 33vw, 400px'}
          />
        </button>
      ))}
    </Box>
  )
}

export function BookingButtons({ c, size = '3', bar = false }: { c: Campsite; size?: '2' | '3'; bar?: boolean }) {
  return (
    <Flex gap={bar ? '2' : '3'} wrap={bar ? 'nowrap' : 'wrap'} align="center" className={bar ? 'booking-bar__buttons' : undefined}>
      {isSafeUrl(c.booking?.url) ? (
        <Button asChild size={size}>
          <a href={c.booking!.url!} target="_blank" rel="noopener noreferrer">
            {bar ? 'Check & book' : 'Book / check availability'} <ExternalLinkIcon />
          </a>
        </Button>
      ) : (
        <Button size={size} disabled>
          No booking link
        </Button>
      )}
      {isSafeUrl(c.website) && c.website !== c.booking?.url && (
        <Button asChild size={size} variant="soft">
          <a href={c.website} target="_blank" rel="noopener noreferrer">
            Website <ExternalLinkIcon />
          </a>
        </Button>
      )}
    </Flex>
  )
}

const LABEL_W = '140px'

export function CostSection({ c }: { c: Campsite }) {
  return (
    <Section title="Cost" id="sec-cost">
      <DataList.Root size="2">
        <DataList.Item>
          <DataList.Label minWidth={LABEL_W}>Est. trip total</DataList.Label>
          <DataList.Value>
            <Text weight="bold" size="5">
              {formatCost(c.cost?.estimated_total_for_trip, c.cost?.currency) ?? <Missing />}
            </Text>
          </DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label minWidth={LABEL_W}>Tent site rate</DataList.Label>
          <DataList.Value>{c.cost?.tent_site_per_night ?? <Missing />}</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label minWidth={LABEL_W}>Estimate basis</DataList.Label>
          <DataList.Value>{c.cost?.estimate_basis ?? <Missing />}</DataList.Value>
        </DataList.Item>
        {c.cost?.notes && (
          <DataList.Item>
            <DataList.Label minWidth={LABEL_W}>Notes</DataList.Label>
            <DataList.Value>{c.cost.notes}</DataList.Value>
          </DataList.Item>
        )}
      </DataList.Root>
    </Section>
  )
}

export function AvailabilitySection({ c }: { c: Campsite }) {
  return (
    <Section title="Availability (25 Dec – 5 Jan)" id="sec-availability">
      <DataList.Root size="2">
        <DataList.Item>
          <DataList.Label minWidth={LABEL_W}>Status</DataList.Label>
          <DataList.Value>
            <StatusBadge status={c.availability.status} />
          </DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label minWidth={LABEL_W}>Detail</DataList.Label>
          <DataList.Value>{c.availability.detail ?? <Missing />}</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label minWidth={LABEL_W}>Checked</DataList.Label>
          <DataList.Value>{formatDate(c.availability.checked_at) ?? <Missing />}</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label minWidth={LABEL_W}>How checked</DataList.Label>
          <DataList.Value>{c.availability.how_checked ?? <Missing />}</DataList.Value>
        </DataList.Item>
      </DataList.Root>
    </Section>
  )
}

export function SitesSection({ c }: { c: Campsite }) {
  const contact = [c.booking?.method, c.booking?.phone, c.booking?.email].filter(Boolean).join(' · ')
  return (
    <Section title="Getting there & sites" id="sec-sites">
      <DataList.Root size="2">
        <DataList.Item>
          <DataList.Label minWidth={LABEL_W}>Drive from Chch</DataList.Label>
          <DataList.Value>
            {formatDrive(c) ?? <Missing />}
            {c.drive_from_christchurch?.source && (
              <Text color="gray" size="2">
                &nbsp;({c.drive_from_christchurch.source})
              </Text>
            )}
          </DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label minWidth={LABEL_W}>Booking</DataList.Label>
          <DataList.Value>{contact || <Missing />}</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label minWidth={LABEL_W}>Site types</DataList.Label>
          <DataList.Value>{c.site_types.length ? c.site_types.join(', ') : <Missing />}</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label minWidth={LABEL_W}>Max per site</DataList.Label>
          <DataList.Value>{c.max_people_per_site ?? <Missing />}</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label minWidth={LABEL_W}>Kid-friendly</DataList.Label>
          <DataList.Value>{c.kid_friendly?.why ?? (c.kid_friendly?.rating || <Missing />)}</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label minWidth={LABEL_W}>Dogs</DataList.Label>
          <DataList.Value>{c.dogs_allowed == null ? <Missing /> : c.dogs_allowed ? 'Allowed' : 'Not allowed'}</DataList.Value>
        </DataList.Item>
      </DataList.Root>
    </Section>
  )
}

export function AmenitiesSection({ c }: { c: Campsite }) {
  return (
    <Section title="Amenities" id="sec-amenities">
      {c.amenities.length ? (
        <Flex gap="2" wrap="wrap">
          {c.amenities.map((a) => (
            <Badge key={a} color="gray" variant="surface" size="3">
              {a}
            </Badge>
          ))}
        </Flex>
      ) : (
        <Missing>Not listed</Missing>
      )}
      {c.tags.length > 0 && (
        <Flex gap="2" wrap="wrap" mt="3">
          {c.tags.map((t) => (
            <Badge key={t} variant="soft" radius="full" size="3">
              #{t}
            </Badge>
          ))}
        </Flex>
      )}
    </Section>
  )
}

export function HikesSection({ c }: { c: Campsite }) {
  return (
    <Section title="Hikes & walks" id="sec-hikes">
      {c.hikes.length ? (
        <>
        {/* Phones: one stacked block per hike (a 5-column table does not fit). */}
        <Box display={{ initial: 'block', sm: 'none' }} asChild>
          <ul className="plain-list hike-list">
            {c.hikes.map((h, i) => (
              <li key={h.name + i} className="hike-item">
                <Flex justify="between" align="start" gap="3">
                  <Text size="3" weight="medium">
                    <ExtLink href={h.url}>{h.name}</ExtLink>
                  </Text>
                  {h.kid_friendly === true ? (
                    <Badge color="grass" size="3">Kids OK</Badge>
                  ) : h.kid_friendly === false ? (
                    <Badge color="orange" size="3">Not for kids</Badge>
                  ) : null}
                </Flex>
                <Text as="p" size="2" color="gray" mt="1">
                  {[h.length, h.difficulty, h.distance_km_from_camp != null ? `${h.distance_km_from_camp} km from camp` : null]
                    .filter(Boolean)
                    .join(' · ') || 'No details'}
                </Text>
              </li>
            ))}
          </ul>
        </Box>
        <Box display={{ initial: 'none', sm: 'block' }}>
        <Table.Root variant="surface" size="2" className="hike-table">
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeaderCell>Track</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>From camp</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Length</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Difficulty</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Kids</Table.ColumnHeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {c.hikes.map((h, i) => (
              <Table.Row key={h.name + i}>
                <Table.RowHeaderCell>
                  <ExtLink href={h.url}>{h.name}</ExtLink>
                </Table.RowHeaderCell>
                <Table.Cell className="nowrap">{h.distance_km_from_camp != null ? `${h.distance_km_from_camp} km` : '—'}</Table.Cell>
                <Table.Cell>{h.length ?? '—'}</Table.Cell>
                <Table.Cell>{h.difficulty ?? '—'}</Table.Cell>
                <Table.Cell>
                  {h.kid_friendly === true ? (
                    <Badge color="grass" size={BADGE_SIZE}>Yes</Badge>
                  ) : h.kid_friendly === false ? (
                    <Badge color="orange" size={BADGE_SIZE}>No</Badge>
                  ) : (
                    '—'
                  )}
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
        </Box>
        </>
      ) : (
        <Missing>No hikes listed</Missing>
      )}
    </Section>
  )
}

export function WaterSection({ c }: { c: Campsite }) {
  return (
    <Section title="Water activities" id="sec-water">
      {c.water_activities.length ? (
        <Flex direction="column" gap="2" asChild>
          <ul className="plain-list">
            {c.water_activities.map((w, i) => (
              <li key={w.activity + i}>
                <Text size="2" weight="medium">
                  <ExtLink href={w.url}>{w.activity}</ExtLink>
                </Text>
                <Text size="2" color="gray">
                  {[w.where, w.details]
                    .filter(Boolean)
                    .map((s) => ` — ${s}`)
                    .join('')}
                </Text>
              </li>
            ))}
          </ul>
        </Flex>
      ) : (
        <Missing>None listed</Missing>
      )}
    </Section>
  )
}

export function AttractionsSection({ c }: { c: Campsite }) {
  return (
    <Section title="Nearby attractions" id="sec-attractions">
      {c.attractions.length ? (
        <Flex direction="column" gap="2" asChild>
          <ul className="plain-list">
            {c.attractions.map((a, i) => (
              <li key={a.name + i}>
                <Text size="2" weight="medium">
                  {a.name}
                </Text>
                <Text size="2" color="gray">
                  {a.distance_km != null ? ` — ${a.distance_km} km` : ''}
                  {a.note ? ` — ${a.note}` : ''}
                </Text>
              </li>
            ))}
          </ul>
        </Flex>
      ) : (
        <Missing>None listed</Missing>
      )}
    </Section>
  )
}

export function ReviewsSection({ c }: { c: Campsite }) {
  const r = c.review_summary
  return (
    <Section title={`Reviews${r?.rating ? ` · ${r.rating}` : ''}`} id="sec-reviews">
      {r ? (
        <Grid columns={{ initial: '1', sm: '2' }} gap="4">
          <Box>
            <Text size="2" weight="medium" color="grass" as="p" mb="1">
              Pros
            </Text>
            {r.pros.length ? (
              r.pros.map((p) => (
                <Flex key={p} gap="2" align="start" mb="1">
                  <CheckCircledIcon className="list-icon list-icon--pro" />
                  <Text size="2">{p}</Text>
                </Flex>
              ))
            ) : (
              <Missing>None listed</Missing>
            )}
          </Box>
          <Box>
            <Text size="2" weight="medium" color="red" as="p" mb="1">
              Cons
            </Text>
            {r.cons.length ? (
              r.cons.map((p) => (
                <Flex key={p} gap="2" align="start" mb="1">
                  <CrossCircledIcon className="list-icon list-icon--con" />
                  <Text size="2">{p}</Text>
                </Flex>
              ))
            ) : (
              <Missing>None listed</Missing>
            )}
          </Box>
        </Grid>
      ) : (
        <Missing>No review summary yet</Missing>
      )}
      {r?.considerations && (
        <Callout.Root mt="3" color="amber" variant="soft">
          <Callout.Icon>
            <InfoCircledIcon />
          </Callout.Icon>
          <Callout.Text>{r.considerations}</Callout.Text>
        </Callout.Root>
      )}
    </Section>
  )
}

export function SourcesSection({ c }: { c: Campsite }) {
  return (
    <Section title="Sources" id="sec-sources">
      {c.sources.length ? (
        <Flex direction="column" gap="1" asChild>
          <ol className="sources">
            {c.sources.map((s, i) => (
              <li key={s + i}>
                <Text size="2">
                  {isSafeUrl(s) ? (
                    <Link href={s} target="_blank" rel="noopener noreferrer" className="break-all">
                      {hostname(s)}
                    </Link>
                  ) : (
                    s
                  )}
                </Text>
              </li>
            ))}
          </ol>
        </Flex>
      ) : (
        <Missing>No sources listed</Missing>
      )}
    </Section>
  )
}
