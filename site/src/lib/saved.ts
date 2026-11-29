import { useSyncExternalStore } from 'react'

// Saved ("hearted") campsites, kept in localStorage for this browser only.
const KEY = 'campsite-explorer-saved'
const listeners = new Set<() => void>()

function read(): Set<string> {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
  } catch {
    return new Set()
  }
}

let current = read()

function write(next: Set<string>) {
  current = next
  try {
    localStorage.setItem(KEY, JSON.stringify([...next]))
  } catch {
    /* storage blocked: keep it for this visit */
  }
  listeners.forEach((l) => l())
}

export function toggleSaved(id: string) {
  const next = new Set(current)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  write(next)
}

function subscribe(l: () => void) {
  listeners.add(l)
  // another tab changed it
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      current = read()
      l()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(l)
    window.removeEventListener('storage', onStorage)
  }
}

export const useSaved = () => useSyncExternalStore(subscribe, () => current)
