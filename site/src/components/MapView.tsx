import { useEffect, useMemo, useRef } from 'react'
import { MapContainer, Marker, TileLayer, Tooltip as LTooltip, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './map.css'
import { X } from 'lucide-react'
import type { Campsite } from '../types'
import { formatCost, isFull, tripCost } from '../lib/format'
import { CampCard } from './CampCard'

export const CHRISTCHURCH: [number, number] = [-43.5321, 172.6362]

// Free OpenStreetMap standard tiles, no API key. Dark mode darkens them with a CSS filter (map.css).
export const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
export const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

export const startIcon = L.divIcon({ className: 'price-pin-wrap', html: '<span class="start-pin"></span>', iconSize: [0, 0] })

// lucide "tent" path, for pins without a price
const TENT_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 21 14 3"/><path d="M20.5 21 10 3"/><path d="M15.5 21 12 15l-3.5 6"/><path d="M2 21h20"/></svg>'

// Fully booked pins are grey, say "Booked" and sit beneath the others.
const BOOKED_Z = -1000

function pinIcon(c: Campsite, selected: boolean, hover: boolean) {
  const full = isFull(c)
  const price = full ? 'Booked' : formatCost(tripCost(c), c.cost?.currency)
  const attrs = `${selected ? ' data-selected' : ''}${hover && !selected ? ' data-hover' : ''}${full ? ' data-booked' : ''}`
  return L.divIcon({
    className: 'price-pin-wrap',
    html: `<span class="price-pin"${attrs}>${price ?? TENT_SVG}</span>`,
    iconSize: [0, 0],
  })
}

type Located = Campsite & { lat: number; lng: number }

interface Props {
  campsites: Campsite[]
  selectedId: string | null
  hoveredId: string | null
  arrive: string | null
  dark: boolean
  onSelect: (id: string | null) => void
}

function Controller({ campsites, selectedId, onSelect }: { campsites: Located[]; selectedId: string | null; onSelect: (id: string | null) => void }) {
  const map = useMap()
  const key = campsites.map((c) => c.id).join('|')
  const bounds = useRef<L.LatLngBounds | null>(null)
  const selected = useRef(selectedId)
  selected.current = selectedId

  useMapEvents({ click: () => onSelect(null) })

  // Fit all visible pins (plus Christchurch) when the filtered set changes.
  useEffect(() => {
    bounds.current = L.latLngBounds([CHRISTCHURCH, ...campsites.map((c) => [c.lat, c.lng] as [number, number])])
    map.fitBounds(bounds.current, { padding: [48, 48], maxZoom: 9, animate: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map])

  // Container resized (layout switch, rotation): redraw tiles and refit if nothing is selected.
  useEffect(() => {
    const el = map.getContainer()
    let w = el.clientWidth
    let h = el.clientHeight
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === w && el.clientHeight === h) return
      w = el.clientWidth
      h = el.clientHeight
      map.invalidateSize()
      if (!selected.current && bounds.current) map.fitBounds(bounds.current, { padding: [48, 48], maxZoom: 9, animate: false })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [map])

  // Keep the selected pin on screen.
  useEffect(() => {
    const c = campsites.find((x) => x.id === selectedId)
    if (!c) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!map.getBounds().pad(-0.15).contains([c.lat, c.lng])) map.panTo([c.lat, c.lng], { animate: !reduce })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId])

  return null
}

/**
 * Price pins that would overlap a more important pin shrink to small dots (like Airbnb).
 * Priority: selected, hovered, then the list order. Runs after every zoom/pan and data change.
 */
function Declutter({ campsites, selectedId, hoveredId, markers }: { campsites: Located[]; selectedId: string | null; hoveredId: string | null; markers: React.RefObject<Map<string, L.Marker>> }) {
  const map = useMap()
  useEffect(() => {
    const run = () => {
      // Fully booked pins are placed last, so they shrink to dots before an open campsite does.
      const order = [...campsites].sort(
        (a, b) =>
          Number(b.id === selectedId) - Number(a.id === selectedId) ||
          Number(b.id === hoveredId) - Number(a.id === hoveredId) ||
          Number(isFull(a)) - Number(isFull(b)),
      )
      const placed: { x: number; y: number; w: number; h: number }[] = []
      for (const c of order) {
        const marker = markers.current?.get(c.id)
        const pin = marker?.getElement()?.querySelector<HTMLElement>('.price-pin')
        if (!marker || !pin) continue
        pin.removeAttribute('data-mini')
        const base = c.id === selectedId ? 2000 : c.id === hoveredId ? 1000 : isFull(c) ? BOOKED_Z : 0
        marker.setZIndexOffset(base)
        const p = map.latLngToContainerPoint([c.lat, c.lng])
        const w = pin.offsetWidth + 4
        const h = pin.offsetHeight + 4
        const box = { x: p.x - w / 2, y: p.y - h / 2, w, h }
        const hit = placed.some((o) => box.x < o.x + o.w && o.x < box.x + box.w && box.y < o.y + o.h && o.y < box.y + box.h)
        if (hit && c.id !== selectedId) {
          pin.setAttribute('data-mini', '')
          marker.setZIndexOffset(-5000) // dots sit under the price pins
        } else placed.push(box)
      }
    }
    const frame = requestAnimationFrame(run)
    map.on('zoomend moveend resize', run)
    return () => {
      cancelAnimationFrame(frame)
      map.off('zoomend moveend resize', run)
    }
  }, [map, campsites, selectedId, hoveredId, markers])
  return null
}

export function MapView({ campsites, selectedId, hoveredId, arrive, dark, onSelect }: Props) {
  const markers = useRef(new Map<string, L.Marker>())
  const located = useMemo(() => campsites.filter((c): c is Located => c.lat != null && c.lng != null), [campsites])
  const missing = campsites.length - located.length
  const selected = located.find((c) => c.id === selectedId) ?? null

  return (
    // MapContainer ignores className changes after mount, so the theme class sits on the wrapper.
    <div className={`relative size-full overflow-hidden${dark ? ' map-dark' : ''}`}>
      <MapContainer center={CHRISTCHURCH} zoom={7} className="size-full" scrollWheelZoom worldCopyJump={false} zoomControl>
        <TileLayer url={TILE_URL} attribution={ATTRIBUTION} maxZoom={19} />
        <Controller campsites={located} selectedId={selectedId} onSelect={onSelect} />
        <Declutter campsites={located} selectedId={selectedId} hoveredId={hoveredId} markers={markers} />
        <Marker position={CHRISTCHURCH} icon={startIcon} keyboard={false} interactive>
          <LTooltip direction="top" offset={[0, -8]}>
            Christchurch
          </LTooltip>
        </Marker>
        {located.map((c) => {
          const sel = c.id === selectedId
          const hov = c.id === hoveredId
          return (
            <Marker
              key={c.id}
              position={[c.lat, c.lng]}
              icon={pinIcon(c, sel, hov)}
              zIndexOffset={sel ? 2000 : hov ? 1000 : isFull(c) ? BOOKED_Z : 0}
              title={c.name}
              alt={c.name}
              ref={(m) => {
                if (m) markers.current.set(c.id, m)
                else markers.current.delete(c.id)
              }}
              eventHandlers={{
                click: (e) => {
                  L.DomEvent.stopPropagation(e)
                  onSelect(c.id)
                },
              }}
            />
          )
        })}
      </MapContainer>

      {missing > 0 && !selected && (
        <p className="absolute top-3 left-1/2 z-[1000] -translate-x-1/2 rounded-full bg-background px-3 py-1.5 text-xs font-semibold whitespace-nowrap shadow-float">
          {missing} campsite{missing === 1 ? '' : 's'} without a map location
        </p>
      )}

      {selected && (
        <div className="absolute inset-x-4 bottom-[calc(var(--spacing)*24+env(safe-area-inset-bottom))] z-[1000] mx-auto max-w-sm rounded-xl bg-background p-3 shadow-card lg:bottom-6 lg:left-6 lg:mx-0 lg:w-80">
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="absolute top-0 right-0 z-20 flex size-11 items-center justify-center text-muted-foreground hover:text-foreground"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
          <div className="pr-6">
            <CampCard c={selected} arrive={arrive} layout="row" />
          </div>
        </div>
      )}
    </div>
  )
}
