import { Suspense, lazy, type ComponentProps } from 'react'
import { Flex, Spinner, Text } from '@radix-ui/themes'

// Leaflet (+ its CSS) is only downloaded when a map is actually shown,
// so the phone list view and the first paint of a detail page stay light.
const MapViewImpl = lazy(() => import('./MapView').then((m) => ({ default: m.MapView })))
const MiniMapImpl = lazy(() => import('./MiniMap').then((m) => ({ default: m.MiniMap })))

function Loading({ className }: { className: string }) {
  return (
    <Flex className={className} align="center" justify="center" gap="2">
      <Spinner />
      <Text size="2" color="gray">
        Loading map…
      </Text>
    </Flex>
  )
}

export function MapView(props: ComponentProps<typeof MapViewImpl>) {
  return (
    <Suspense fallback={<Loading className="map-wrap map-loading" />}>
      <MapViewImpl {...props} />
    </Suspense>
  )
}

export function MiniMap(props: ComponentProps<typeof MiniMapImpl>) {
  return (
    <Suspense fallback={<Loading className="minimap map-wrap map-loading" />}>
      <MiniMapImpl {...props} />
    </Suspense>
  )
}
