import { useEffect } from 'react'
import { CircleMarker, MapContainer, Marker, Polyline, TileLayer, Tooltip as LTooltip, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Box, Flex, Text } from '@radix-ui/themes'
import type { Campsite } from '../types'
import { ATTRIBUTION, CHRISTCHURCH, TILE_URL, startIcon } from './MapView'

/** Fits the campsite and Christchurch, and refits when the container is resized. */
function Fit({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap()
  useEffect(() => {
    const fit = () => {
      map.invalidateSize()
      map.fitBounds(L.latLngBounds([CHRISTCHURCH, [lat, lng]]), { padding: [40, 40], maxZoom: 11, animate: false })
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(map.getContainer())
    return () => ro.disconnect()
  }, [map, lat, lng])
  return null
}

const isTouch = () => window.matchMedia('(pointer: coarse)').matches

/** Small map of one campsite with a straight line to the Christchurch start point. */
export function MiniMap({ c, dark }: { c: Campsite; dark: boolean }) {
  if (c.lat == null || c.lng == null) {
    return (
      <Flex className="minimap minimap--empty" align="center" justify="center">
        <Text size="2" color="gray">
          No map location for this campsite
        </Text>
      </Flex>
    )
  }
  const point: [number, number] = [c.lat, c.lng]
  return (
    // MapContainer ignores className changes after mount, so the theme class sits on the wrapper.
    <Box className={`minimap map-wrap${dark ? ' map--dark' : ''}`}>
      {/* Touch: no one-finger drag, so a finger on the map scrolls the page instead of
          getting trapped. Pinch zoom and the +/- buttons still work. */}
      <MapContainer center={point} zoom={8} className="map" scrollWheelZoom={false} dragging={!isTouch()}>
        <TileLayer url={TILE_URL} attribution={ATTRIBUTION} maxZoom={19} />
        <Fit lat={c.lat} lng={c.lng} />
        <Polyline positions={[CHRISTCHURCH, point]} className="route-line" />
        <Marker position={CHRISTCHURCH} icon={startIcon} keyboard={false}>
          <LTooltip direction="top" offset={[0, -10]}>
            Start: Christchurch
          </LTooltip>
        </Marker>
        <CircleMarker center={point} radius={10} className={`pin pin--${c.availability.status} pin--selected`}>
          <LTooltip direction="top" offset={[0, -10]}>
            {c.name}
          </LTooltip>
        </CircleMarker>
      </MapContainer>
    </Box>
  )
}
