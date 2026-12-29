import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { laneNames, type Lane } from './laneData'

const storageKey = 'impactx-builder-lane'
const isLane = (value: unknown): value is Lane => laneNames.some(lane => lane === value)
const LaneContext = createContext<{lane: Lane; setLane: (lane: Lane) => void} | null>(null)

export function LaneProvider({children}: {children: ReactNode}) {
  const [lane, updateLane] = useState<Lane>(() => {
    try { const stored = localStorage.getItem(storageKey); return isLane(stored) ? stored : 'Product' }
    catch { return 'Product' }
  })
  const setLane = (next: Lane) => {
    updateLane(next)
    try { localStorage.setItem(storageKey, next) } catch { /* Preference remains in memory. */ }
  }
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === storageKey) updateLane(isLane(event.newValue) ? event.newValue : 'Product')
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  return <LaneContext.Provider value={{lane, setLane}}>{children}</LaneContext.Provider>
}

export function useLane() {
  const value = useContext(LaneContext)
  if (!value) throw new Error('useLane requires LaneProvider')
  return value
}

