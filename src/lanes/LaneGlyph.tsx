import type { Lane } from './laneData'

export function LaneGlyph({lane, className}: {lane: Lane; className?: string}) {
  const paths: Record<Lane, string> = {
    Product: 'M3 6 9 3l6 3-6 3-6-3Zm0 4 6 3 6-3M3 13l6 3 6-3',
    Ops: 'M3 7V3h4m4 0h4v4m0 4v4h-4m-4 0H3v-4M7 9h4M9 7v4',
    GTM: 'M3 13V9m4 4V6m4 7V3m4 10V5M3 16h12',
    Data: 'M3 3h12v12H3zM3 7h12M3 11h12M7 3v12m4-12v12',
  }
  return <svg className={className} viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <path d={paths[lane]} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
}
