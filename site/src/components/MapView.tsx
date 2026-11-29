import { useEffect, useMemo, useRef } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, Marker, Tooltip as LTooltip, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './map.css'
import { Box, Button, Flex, Text } from '@radix-ui/themes'
import type { Campsite } from '../types'
import { STATUS_META, STATUS_ORDER, formatCost, formatDrive } from '../lib/format'
import { StatusBadge } from './Badges'
import { campHref } from '../lib/urlState'

export const CHRISTCHURCH: [number, number] = [-43.5321, 172.6362]

// Free OpenStreetMap standard tiles, no API key (CARTO basemaps now return an
// "API key required" image). Dark mode darkens these tiles with a CSS filter (see styles.css).
export const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
export const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

export const startIcon = L.divIcon({
  className: 'start-marker',
  html: '<span class="start-marker__dot"></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
})

interface Props {
  campsites: Campsite[]
  selectedId: string | null
  flyToken: number
  dark: boolean
  onSelect: (c: Campsite) => void
}

type Located = Campsite & { lat: number; lng: number }

function Controller({ campsites, selectedId, flyToken, markers }: {
  campsites: Located[]
  selectedId: string | null
  flyToken: number
  markers: React.RefObject<Map<string, L.CircleMarker>>
}) {
  const map = useMap()

  const key = campsites.map((c) => c.id).join('|')
  const bounds = useRef<L.LatLngBounds | null>(null)
  const selected = useRef(selectedId)
  selected.current = selectedId

  // Fit all visible pins (plus Christchurch) when the filtered set changes.
  useEffect(() => {
    const pts: [number, number][] = [CHRISTCHURCH, ...campsites.map((c) => [c.lat, c.lng] as [number, number])]
    bounds.current = L.latLngBounds(pts)
    map.fitBounds(bounds.current, { padding: [40, 40], maxZoom: 9, animate: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map])

  // When the container changes size (window resize, layout switch), redraw tiles and,
  // if nothing is selected, refit so no pin falls outside the visible area.
  useEffect(() => {
    const el = map.getContainer()
    let w = el.clientWidth
    let h = el.clientHeight
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === w && el.clientHeight === h) return
      w = el.clientWidth
      h = el.clientHeight
      map.invalidateSize()
      if (!selected.current && bounds.current) map.fitBounds(bounds.current, { padding: [40, 40], maxZoom: 9, animate: false })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [map])

  // Fly to a card's campsite when the list asks for it.
  useEffect(() => {
    if (!flyToken || !selectedId) return
    const c = campsites.find((x) => x.id === selectedId)
    if (!c) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    map.flyTo([c.lat, c.lng], Math.max(map.getZoom(), 10), { duration: reduce ? 0 : 0.8 })
    const m = markers.current?.get(c.id)
    if (m) map.once('moveend', () => m.openPopup())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flyToken])

  return null
}

export function MapView({ campsites, selectedId, flyToken, dark, onSelect }: Props) {
  const markers = useRef(new Map<string, L.CircleMarker>())
  const located = useMemo(
    () => campsites.filter((c): c is Located => c.lat != null && c.lng != null),
    [campsites],
  )
  const missing = campsites.length - located.length

  // Leaflet does not update a path's className after creation, so the selected
  // state is applied directly to the marker (class + radius + z-order).
  useEffect(() => {
    markers.current.forEach((m, id) => {
      const sel = id === selectedId
      m.getElement()?.classList.toggle('pin--selected', sel)
      m.setRadius(sel ? 12 : 8)
      if (sel) m.bringToFront()
    })
  }, [selectedId, located])

  return (
    // MapContainer ignores className changes after mount, so the theme class sits on the wrapper.
    <Box className={`map-wrap${dark ? ' map--dark' : ''}`}>
      <MapContainer center={CHRISTCHURCH} zoom={7} className="map" scrollWheelZoom worldCopyJump={false}>
        <TileLayer url={TILE_URL} attribution={ATTRIBUTION} maxZoom={19} />
        <Controller campsites={located} selectedId={selectedId} flyToken={flyToken} markers={markers} />
        <Marker position={CHRISTCHURCH} icon={startIcon} keyboard={false}>
          <LTooltip direction="top" offset={[0, -10]}>
            Start: Christchurch
          </LTooltip>
        </Marker>
        {located.map((c) => {
          return (
            <CircleMarker
              key={c.id}
              center={[c.lat, c.lng]}
              radius={8}
              className={`pin pin--${c.availability.status}`}
              ref={(m) => {
                if (m) markers.current.set(c.id, m)
                else markers.current.delete(c.id)
              }}
              eventHandlers={{ click: () => onSelect(c) }}
            >
              <Popup>
                <Flex direction="column" gap="1" className="map-popup">
                  <Text size="2" weight="bold">
                    {c.name}
                  </Text>
                  <Text size={{ initial: '2', md: '1' }} color="gray">
                    {[c.region, formatDrive(c)].filter(Boolean).join(' · ')}
                  </Text>
                  <Flex gap="2" align="center">
                    <StatusBadge status={c.availability.status} />
                    <Text size="2" weight="medium">
                      {formatCost(c.cost?.estimated_total_for_trip, c.cost?.currency) ?? ''}
                    </Text>
                  </Flex>
                  <Button asChild size="1" variant="soft" mt="1">
                    <a href={campHref(c.id)}>View details</a>
                  </Button>
                </Flex>
              </Popup>
            </CircleMarker>
          )
        })}
      </MapContainer>
      <Flex className="map-legend" gap="3" wrap="wrap" align="center" aria-label="Map legend">
        {STATUS_ORDER.map((s) => (
          <Flex key={s} align="center" gap="1">
            <span className={`legend-dot pin--${s}`} aria-hidden />
            <Text size={{ initial: '2', md: '1' }}>{STATUS_META[s].label}</Text>
          </Flex>
        ))}
        <Flex align="center" gap="1">
          <span className="legend-start" aria-hidden />
          <Text size={{ initial: '2', md: '1' }}>Christchurch</Text>
        </Flex>
        {missing > 0 && (
          <Text size={{ initial: '2', md: '1' }} color="gray">
            {missing} without map location
          </Text>
        )}
      </Flex>
    </Box>
  )
}
