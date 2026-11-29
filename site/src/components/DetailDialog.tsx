import type { ReactNode } from 'react'
import {
  Badge,
  Box,
  Button,
  Callout,
  DataList,
  Dialog,
  Flex,
  Grid,
  Heading,
  IconButton,
  Link,
  Separator,
  Table,
  Text,
} from '@radix-ui/themes'
import {
  CheckCircledIcon,
  Cross2Icon,
  CrossCircledIcon,
  ExternalLinkIcon,
  InfoCircledIcon,
} from '@radix-ui/react-icons'
import type { Campsite } from '../types'
import { formatCost, formatDate, formatDrive, isSafeUrl } from '../lib/format'
import { SafeImage } from './SafeImage'
import { KidBadge, StatusBadge } from './Badges'

interface Props {
  c: Campsite | null
  onClose: () => void
  onOpenPhoto: (c: Campsite, index: number) => void
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box asChild>
      <section className="detail-section">
        <Heading as="h3" size="3" mb="2">
          {title}
        </Heading>
        {children}
      </section>
    </Box>
  )
}

const Missing = ({ children = 'Not known' }: { children?: ReactNode }) => (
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
    return new URL(u).hostname.replace(/^www\./, '') + new URL(u).pathname.replace(/\/$/, '')
  } catch {
    return u
  }
}

export function DetailDialog({ c, onClose, onOpenPhoto }: Props) {
  return (
    <Dialog.Root open={c !== null} onOpenChange={(o) => !o && onClose()}>
      {c && (
        <Dialog.Content maxWidth="980px" className="detail" aria-describedby={undefined}>
          <Flex justify="between" align="start" gap="3" mb="3">
            <Box minWidth="0">
              <Dialog.Title size="6" mb="1">
                {c.name}
              </Dialog.Title>
              <Text as="p" size="2" color="gray">
                {[...new Set([c.region, c.type, c.operator].filter(Boolean))].join(' · ')}
              </Text>
              <Flex gap="2" mt="2" wrap="wrap">
                <StatusBadge status={c.availability.status} size="2" />
                <KidBadge c={c} />
                {c.dogs_allowed === true && <Badge color="gray">Dogs allowed</Badge>}
                {c.dogs_allowed === false && <Badge color="gray">No dogs</Badge>}
              </Flex>
            </Box>
            <Dialog.Close>
              <IconButton variant="ghost" color="gray" aria-label="Close details">
                <Cross2Icon width="18" height="18" />
              </IconButton>
            </Dialog.Close>
          </Flex>

          {/* Gallery */}
          {c.photos.length > 0 ? (
            <Box
              className={`gallery${c.photos.length === 1 ? ' gallery--single' : ''}`}
              mb="4"
              // data-driven: how many thumbnails sit beside the lead photo
              style={{ ['--thumbs' as string]: Math.max(1, c.photos.length - 1) }}
            >
              {c.photos.map((p, i) => (
                <button
                  key={p.url + i}
                  type="button"
                  className={`gallery__item${i === 0 ? ' gallery__item--lead' : ''}`}
                  onClick={() => onOpenPhoto(c, i)}
                  aria-label={`Open photo ${i + 1} of ${c.photos.length}`}
                >
                  <SafeImage src={p.url} alt={`${c.name}, photo ${i + 1}`} className="gallery__img" />
                </button>
              ))}
            </Box>
          ) : (
            <Box mb="4">
              <SafeImage src={null} alt={c.name} className="gallery__img gallery__img--empty" placeholderLabel="No photos yet" />
            </Box>
          )}

          {/* Booking actions */}
          <Flex gap="3" wrap="wrap" mb="4" align="center">
            {isSafeUrl(c.booking?.url) ? (
              <Button asChild size="3">
                <a href={c.booking!.url!} target="_blank" rel="noopener noreferrer">
                  Book / check availability <ExternalLinkIcon />
                </a>
              </Button>
            ) : (
              <Button size="3" disabled>
                No booking link
              </Button>
            )}
            {isSafeUrl(c.website) && c.website !== c.booking?.url && (
              <Button asChild size="3" variant="soft">
                <a href={c.website} target="_blank" rel="noopener noreferrer">
                  Website <ExternalLinkIcon />
                </a>
              </Button>
            )}
            <Text size="2" color="gray">
              {[c.booking?.method, c.booking?.phone, c.booking?.email].filter(Boolean).join(' · ')}
            </Text>
          </Flex>

          <Grid columns={{ initial: '1', md: '2' }} gapX="6" gapY="5">
            <Section title="Cost">
              <DataList.Root size="2">
                <DataList.Item>
                  <DataList.Label minWidth="120px">Est. trip total</DataList.Label>
                  <DataList.Value>
                    <Text weight="bold" size="4">
                      {formatCost(c.cost?.estimated_total_for_trip, c.cost?.currency) ?? <Missing />}
                    </Text>
                  </DataList.Value>
                </DataList.Item>
                <DataList.Item>
                  <DataList.Label minWidth="120px">Tent site rate</DataList.Label>
                  <DataList.Value>{c.cost?.tent_site_per_night ?? <Missing />}</DataList.Value>
                </DataList.Item>
                <DataList.Item>
                  <DataList.Label minWidth="120px">Estimate basis</DataList.Label>
                  <DataList.Value>{c.cost?.estimate_basis ?? <Missing />}</DataList.Value>
                </DataList.Item>
                {c.cost?.notes && (
                  <DataList.Item>
                    <DataList.Label minWidth="120px">Notes</DataList.Label>
                    <DataList.Value>{c.cost.notes}</DataList.Value>
                  </DataList.Item>
                )}
              </DataList.Root>
            </Section>

            <Section title="Availability (25 Dec – 5 Jan)">
              <DataList.Root size="2">
                <DataList.Item>
                  <DataList.Label minWidth="120px">Status</DataList.Label>
                  <DataList.Value>
                    <StatusBadge status={c.availability.status} />
                  </DataList.Value>
                </DataList.Item>
                <DataList.Item>
                  <DataList.Label minWidth="120px">Detail</DataList.Label>
                  <DataList.Value>{c.availability.detail ?? <Missing />}</DataList.Value>
                </DataList.Item>
                <DataList.Item>
                  <DataList.Label minWidth="120px">Checked</DataList.Label>
                  <DataList.Value>{formatDate(c.availability.checked_at) ?? <Missing />}</DataList.Value>
                </DataList.Item>
                <DataList.Item>
                  <DataList.Label minWidth="120px">How checked</DataList.Label>
                  <DataList.Value>{c.availability.how_checked ?? <Missing />}</DataList.Value>
                </DataList.Item>
              </DataList.Root>
            </Section>

            <Section title="Getting there & sites">
              <DataList.Root size="2">
                <DataList.Item>
                  <DataList.Label minWidth="120px">Drive from Chch</DataList.Label>
                  <DataList.Value>
                    {formatDrive(c) ?? <Missing />}
                    {c.drive_from_christchurch?.source && (
                      <Text color="gray" size="1">
                        &nbsp;({c.drive_from_christchurch.source})
                      </Text>
                    )}
                  </DataList.Value>
                </DataList.Item>
                <DataList.Item>
                  <DataList.Label minWidth="120px">Site types</DataList.Label>
                  <DataList.Value>{c.site_types.length ? c.site_types.join(', ') : <Missing />}</DataList.Value>
                </DataList.Item>
                <DataList.Item>
                  <DataList.Label minWidth="120px">Max per site</DataList.Label>
                  <DataList.Value>{c.max_people_per_site ?? <Missing />}</DataList.Value>
                </DataList.Item>
                <DataList.Item>
                  <DataList.Label minWidth="120px">Kid-friendly</DataList.Label>
                  <DataList.Value>{c.kid_friendly?.why ?? (c.kid_friendly?.rating || <Missing />)}</DataList.Value>
                </DataList.Item>
              </DataList.Root>
            </Section>

            <Section title="Amenities">
              {c.amenities.length ? (
                <Flex gap="2" wrap="wrap">
                  {c.amenities.map((a) => (
                    <Badge key={a} color="gray" variant="surface" size="2">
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
                    <Badge key={t} variant="soft" radius="full">
                      #{t}
                    </Badge>
                  ))}
                </Flex>
              )}
            </Section>
          </Grid>

          <Separator size="4" my="5" />

          <Section title="Hikes & walks">
            {c.hikes.length ? (
              <Table.Root variant="surface" size="1">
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
                      <Table.Cell>{h.distance_km_from_camp != null ? `${h.distance_km_from_camp} km` : '—'}</Table.Cell>
                      <Table.Cell>{h.length ?? '—'}</Table.Cell>
                      <Table.Cell>{h.difficulty ?? '—'}</Table.Cell>
                      <Table.Cell>
                        {h.kid_friendly === true ? (
                          <Badge color="grass">Yes</Badge>
                        ) : h.kid_friendly === false ? (
                          <Badge color="orange">No</Badge>
                        ) : (
                          '—'
                        )}
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Root>
            ) : (
              <Missing>No hikes listed</Missing>
            )}
          </Section>

          <Grid columns={{ initial: '1', md: '2' }} gapX="6" gapY="5" mt="5">
            <Section title="Water activities">
              {c.water_activities.length ? (
                <Flex direction="column" gap="2" asChild>
                  <ul className="plain-list">
                    {c.water_activities.map((w, i) => (
                      <li key={w.activity + i}>
                        <Text size="2" weight="medium">
                          <ExtLink href={w.url}>{w.activity}</ExtLink>
                        </Text>
                        <Text size="2" color="gray">
                          {[w.where, w.details].filter(Boolean).map((s) => ` — ${s}`).join('')}
                        </Text>
                      </li>
                    ))}
                  </ul>
                </Flex>
              ) : (
                <Missing>None listed</Missing>
              )}
            </Section>

            <Section title="Nearby attractions">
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
          </Grid>

          <Separator size="4" my="5" />

          <Section title={`Reviews${c.review_summary?.rating ? ` · ${c.review_summary.rating}` : ''}`}>
            {c.review_summary ? (
              <Grid columns={{ initial: '1', sm: '2' }} gap="4">
                <Box>
                  <Text size="2" weight="medium" color="grass" as="p" mb="1">
                    Pros
                  </Text>
                  {c.review_summary.pros.length ? (
                    c.review_summary.pros.map((p) => (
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
                  {c.review_summary.cons.length ? (
                    c.review_summary.cons.map((p) => (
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
            {c.review_summary?.considerations && (
              <Callout.Root mt="3" color="amber" variant="soft">
                <Callout.Icon>
                  <InfoCircledIcon />
                </Callout.Icon>
                <Callout.Text>{c.review_summary.considerations}</Callout.Text>
              </Callout.Root>
            )}
          </Section>

          <Separator size="4" my="5" />

          <Section title="Sources">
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
        </Dialog.Content>
      )}
    </Dialog.Root>
  )
}
