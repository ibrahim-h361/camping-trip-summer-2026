import { Badge, Box, Flex, Heading, IconButton, Text, Tooltip } from '@radix-ui/themes'
import { CalendarIcon, HomeIcon, MoonIcon, PersonIcon, SunIcon } from '@radix-ui/react-icons'
import type { AvailabilityStatus, Campsite } from '../types'
import { STATUS_META, STATUS_ORDER } from '../lib/format'

interface Props {
  campsites: Campsite[]
  dark: boolean
  onToggleDark: () => void
  onStatusClick: (s: AvailabilityStatus) => void
}

export function Header({ campsites, dark, onToggleDark, onStatusClick }: Props) {
  const counts = STATUS_ORDER.map((s) => ({ s, n: campsites.filter((c) => c.availability.status === s).length }))

  return (
    <Box asChild className="site-header">
      <header>
        <Box px={{ initial: '4', md: '5' }} py={{ initial: '3', md: '4' }} className="page-width">
          <Flex justify="between" align="start" gap="4">
            <Box minWidth="0">
              <Text size={{ initial: '2', md: '1' }} weight="bold" color="gray" className="eyebrow">
                Summer 2026/27 · South Island
              </Text>
              <Heading as="h1" size={{ initial: '6', md: '7' }} mt="1">
                Campsite explorer
              </Heading>
              {/* Phones: one short line. Wider screens: the full facts with icons. */}
              <Box display={{ initial: 'block', sm: 'none' }} mt="1">
                <Text as="p" size="2" className="trip-facts">
                  25 Dec – 5 Jan · 11 nights · 10 people · tents · from Christchurch
                </Text>
              </Box>
              <Flex gap="3" mt="2" wrap="wrap" className="trip-facts" display={{ initial: 'none', sm: 'flex' }}>
                <Flex align="center" gap="1">
                  <CalendarIcon />
                  <Text size="2">2 nights, any time 25 Dec 2026 – 5 Jan 2027</Text>
                </Flex>
                <Flex align="center" gap="1">
                  <PersonIcon />
                  <Text size="2">11 people (8 adults, 3 children)</Text>
                </Flex>
                <Flex align="center" gap="1">
                  <span aria-hidden>⛺</span>
                  <Text size="2">Tent camping</Text>
                </Flex>
                <Flex align="center" gap="1">
                  <HomeIcon />
                  <Text size="2">From Christchurch</Text>
                </Flex>
              </Flex>
            </Box>
            <Tooltip content={dark ? 'Light mode' : 'Dark mode'}>
              <IconButton
                variant="soft"
                color="gray"
                size="3"
                onClick={onToggleDark}
                aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {dark ? <SunIcon width="18" height="18" /> : <MoonIcon width="18" height="18" />}
              </IconButton>
            </Tooltip>
          </Flex>

          <Flex gap="2" mt="3" align="center" className="count-strip">
            <Text size="2" weight="medium" mr="1" className="nowrap">
              {campsites.length} campsites:
            </Text>
            {counts.map(({ s, n }) => (
              <Badge key={s} asChild color={STATUS_META[s].color} variant="soft" size="3" radius="full">
                <button type="button" className="count-badge" onClick={() => onStatusClick(s)} disabled={n === 0}>
                  <span className={`status-dot pin--${s}`} aria-hidden />
                  {n} {STATUS_META[s].label.toLowerCase()}
                </button>
              </Badge>
            ))}
          </Flex>
        </Box>
      </header>
    </Box>
  )
}
