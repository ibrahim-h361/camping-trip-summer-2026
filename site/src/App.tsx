import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { Route, Router, Switch, useLocation, type BaseLocationHook } from 'wouter'
import { useHashLocation } from 'wouter/use-hash-location'
import { campsites } from './data'
import type { Campsite } from './types'
import { fullLast, matches, sortCampsites, tripCost } from './lib/format'
import { categoryOf } from './lib/categories'
import { useSaved } from './lib/saved'
import { type ExplorerState, DEFAULT_STATE, hashFromState, stateFromHash } from './lib/urlState'
import { Explorer } from './Explorer'
import { Lightbox } from './components/Lightbox'

// Detail pages load on first visit (the explorer is the landing page).
const CampsitePage = lazy(() => import('./components/CampsitePage').then((m) => ({ default: m.CampsitePage })))
const NotFoundPage = lazy(() => import('./components/CampsitePage').then((m) => ({ default: m.NotFoundPage })))

// Routes live in the hash so GitHub Pages needs no server config:
//   #/              explorer (its search/filters/sort/view are in the query: #/?q=…&sort=…)
//   #/camp/<id>     campsite detail page
// wouter's hash hook returns "/?q=…" for the explorer; strip the query so routes match on the path.
const useHashPath: BaseLocationHook = () => {
  const [loc, nav] = useHashLocation()
  return [loc.split('?')[0], nav]
}

const THEME_KEY = 'campsite-explorer-theme'

function readStoredTheme(): boolean | null {
  try {
    const v = localStorage.getItem(THEME_KEY)
    return v === 'dark' ? true : v === 'light' ? false : null
  } catch {
    return null
  }
}

const isExplorerHash = (h: string) => /^#?\/?(\?|$)/.test(h)

function safeDecode(s: string) {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}

function Pages() {
  const [path] = useLocation()
  const [dark, setDark] = useState(() => readStoredTheme() ?? window.matchMedia('(prefers-color-scheme: dark)').matches)

  // Explorer state lives here, above the routes, so it survives a visit to a detail page.
  const [state, setState] = useState<ExplorerState>(() =>
    isExplorerHash(window.location.hash) ? stateFromHash(window.location.hash) : DEFAULT_STATE,
  )
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const scrollMemory = useRef(0)
  const [lightbox, setLightbox] = useState<{ c: Campsite; index: number } | null>(null)

  const saved = useSaved()
  const results = useMemo(() => {
    const cat = categoryOf(state.cat)
    const list = sortCampsites(
      campsites.filter((c) => matches(c, state.filters) && cat.test(c, saved)),
      state.sort,
    )
    // "Cheapest" reads best cheapest-first, whatever the sort says.
    const ordered = state.cat === 'cheapest' ? [...list].sort((a, b) => (tripCost(a) ?? 0) - (tripCost(b) ?? 0)) : list
    // Fully booked campsites go to the end; the chosen order stays inside each group.
    return fullLast(ordered)
  }, [state.filters, state.sort, state.cat, saved])

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light')
    } catch {
      /* storage blocked: theme still works for this visit */
    }
    document.documentElement.classList.toggle('dark', dark)
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
  }, [dark])

  // We restore the explorer scroll position ourselves.
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  }, [])

  // Mirror explorer state into the URL (replace, so typing does not add history entries).
  // Runs on state changes only: when the route itself changes to the explorer, the URL is the
  // newer value and the hashchange listener below adopts it. (wouter re-renders synchronously
  // inside hashchange, so depending on `path` here would overwrite a pasted URL with old state.)
  const pathRef = useRef(path)
  pathRef.current = path
  useEffect(() => {
    if (pathRef.current !== '/') return
    const want = hashFromState(state)
    if (window.location.hash !== want && !(want === '#/' && window.location.hash === '')) {
      history.replaceState(history.state, '', window.location.pathname + window.location.search + want)
    }
  }, [state])

  // A changed explorer URL (typed, pasted, or reached with Back) wins over memory.
  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash
      if (!isExplorerHash(h)) return
      setState((s) => (hashFromState(s) === (h || '#/') ? s : stateFromHash(h)))
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Was the detail page opened from the explorer in this tab? Then "Back" = history.back(),
  // which keeps history clean and lands on the exact explorer entry.
  const prevPath = useRef<string | null>(null)
  const fromExplorer = useRef(false)
  if (prevPath.current !== path) {
    if (path.startsWith('/camp/')) {
      if (prevPath.current === '/') fromExplorer.current = true
      else if (!prevPath.current?.startsWith('/camp/')) fromExplorer.current = false
    }
    prevPath.current = path
  }

  const backHref = hashFromState(state)
  const onBack = useCallback((e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    if (fromExplorer.current) {
      e.preventDefault()
      history.back()
    }
  }, [])

  const toggleDark = () => setDark((d) => !d)
  const openPhoto = useCallback((c: Campsite, index: number) => setLightbox({ c, index }), [])
  const pageProps = { dark, onToggleDark: toggleDark, backHref, onBack }

  return (
      <div className="min-h-dvh">
        <Suspense fallback={<div className="min-h-dvh" />}>
        <Switch>
          <Route path="/">
            <Explorer
              state={state}
              setState={setState}
              results={results}
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              scrollMemory={scrollMemory}
              dark={dark}
              onToggleDark={toggleDark}
            />
          </Route>
          <Route path="/camp/:id">
            {(params) => {
              const id = safeDecode(params.id)
              const c = campsites.find((x) => x.id === id)
              return c ? (
                <CampsitePage
                  key={c.id}
                  c={c}
                  arrive={state.filters.arrive}
                  onArrive={(arrive) => setState((s) => ({ ...s, filters: { ...s.filters, arrive } }))}
                  onOpenPhoto={openPhoto}
                  {...pageProps}
                />
              ) : (
                <NotFoundPage {...pageProps} />
              )
            }}
          </Route>
          <Route>
            <NotFoundPage what="Page" {...pageProps} />
          </Route>
        </Switch>
        </Suspense>

        <Lightbox
          photos={lightbox?.c.photos ?? []}
          index={lightbox?.index ?? null}
          title={lightbox?.c.name ?? ''}
          onIndexChange={(i) => setLightbox((lb) => (lb && i !== null ? { ...lb, index: i } : null))}
        />
      </div>
  )
}

export default function App() {
  return (
    <Router hook={useHashPath}>
      <Pages />
    </Router>
  )
}
