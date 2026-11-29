import { useEffect } from 'react'
import { MapContainer, Marker, Polyline, TileLayer, Tooltip as LTooltip, useMap } from 'react-leaflet'
import L from 'leaflet'
import type { Campsite } from '../types'
import { ATTRIBUTION, CHRISTCHURCH, TILE_URL, startIcon } from './MapView'

/** Fits the campsite and Christchurch, and refits when the container is resized. */
function Fit({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap()
  useEffect(() => {
    const fit = () => {
      map.invalidateSize()
      map.fitBounds(L.latLngBounds([CHRISTCHURCH, [lat, lng]]), { padding: [48, 48], maxZoom: 11, animate: false })
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(map.getContainer())
    return () => ro.disconnect()
  }, [map, lat, lng])
  return null
}

const isTouch = () => window.matchMedia('(pointer: coarse)').matches

const campIcon = L.divIcon({
  className: 'price-pin-wrap',
  html: '<span class="price-pin" data-selected><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 21 14 3"/><path d="M20.5 21 10 3"/><path d="M15.5 21 12 15l-3.5 6"/><path d="M2 21h20"/></svg></span>',
  iconSize: [0, 0],
})

/** Small map of one campsite with a straight dashed line to the Christchurch start point. */
export function MiniMap({ c, dark }: { c: Campsite; dark: boolean }) {
  if (c.lat == null || c.lng == null) return null
  const point: [number, number] = [c.lat, c.lng]
  return (
    <div className={`size-full${dark ? ' map-dark' : ''}`}>
      {/* Touch: no one-finger drag, so a finger on the map scrolls the page. Pinch and +/- still work. */}
      <MapContainer center={point} zoom={8} className="size-full" scrollWheelZoom={false} dragging={!isTouch()}>
        <TileLayer url={TILE_URL} attribution={ATTRIBUTION} maxZoom={19} />
        <Fit lat={c.lat} lng={c.lng} />
        <Polyline positions={[CHRISTCHURCH, point]} className="route-line" />
        <Marker position={CHRISTCHURCH} icon={startIcon} keyboard={false}>
          <LTooltip direction="top" offset={[0, -8]}>
            Christchurch
          </LTooltip>
        </Marker>
        <Marker position={point} icon={campIcon} title={c.name} alt={c.name} />
      </MapContainer>
    </div>
  )
}
