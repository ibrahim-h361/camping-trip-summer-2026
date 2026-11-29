import { Suspense, lazy, type ComponentProps } from 'react'

// Leaflet (+ its CSS) is only downloaded when a map is actually shown,
// so the phone list view and the first paint of a detail page stay light.
const MapViewImpl = lazy(() => import('./MapView').then((m) => ({ default: m.MapView })))
const MiniMapImpl = lazy(() => import('./MiniMap').then((m) => ({ default: m.MiniMap })))

function Loading() {
  return <div className="flex size-full items-center justify-center bg-muted text-sm text-muted-foreground">Loading map…</div>
}

export function MapView(props: ComponentProps<typeof MapViewImpl>) {
  return (
    <Suspense fallback={<Loading />}>
      <MapViewImpl {...props} />
    </Suspense>
  )
}

export function MiniMap(props: ComponentProps<typeof MiniMapImpl>) {
  return (
    <Suspense fallback={<Loading />}>
      <MiniMapImpl {...props} />
    </Suspense>
  )
}
