import { useMemo, useRef, useState, type PointerEvent } from 'react'
import ImpactMark from './ImpactMark'

// A projected torus mesh drawn locally. No external images or render services.
function project(u: number, v: number) {
  const ring = 1.48
  const tube = .53
  const x = (ring + tube * Math.cos(v)) * Math.cos(u)
  const y = (ring + tube * Math.cos(v)) * Math.sin(u)
  const z = tube * Math.sin(v)
  const a = -.63, b = .43, c = -.28
  const y1 = y * Math.cos(a) - z * Math.sin(a)
  const z1 = y * Math.sin(a) + z * Math.cos(a)
  const x2 = x * Math.cos(b) + z1 * Math.sin(b)
  const z2 = -x * Math.sin(b) + z1 * Math.cos(b)
  const x3 = x2 * Math.cos(c) - y1 * Math.sin(c)
  const y3 = x2 * Math.sin(c) + y1 * Math.cos(c)
  const perspective = 5.8 / (5.8 - z2)
  return [320 + x3 * 120 * perspective, 280 + y3 * 120 * perspective, z2] as const
}

export default function OrbitalEngine() {
  const stage = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<'surface'|'wireframe'>('surface')
  const mesh = useMemo(() => {
    const curves: { d: string; depth: number; key: string }[] = []
    const curve = (points: readonly (readonly [number, number, number])[], key: string) => ({
      key,
      d: points.map(([x,y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + ' Z',
      depth: points.reduce((sum, p) => sum + p[2], 0) / points.length,
    })
    for (let i = 0; i < 48; i++) {
      curves.push(curve(Array.from({length: 65}, (_, j) => project(i / 48 * Math.PI * 2, j / 64 * Math.PI * 2)), 'u' + i))
    }
    for (let i = 0; i < 20; i++) {
      curves.push(curve(Array.from({length: 97}, (_, j) => project(j / 96 * Math.PI * 2, i / 20 * Math.PI * 2)), 'v' + i))
    }
    return curves.sort((a,b) => a.depth - b.depth)
  }, [])
  const surface = useMemo(() => {
    const faces: {d: string; z: number; color: string}[] = []
    const tau = Math.PI * 2
    for (let i = 0; i < 48; i++) for (let j = 0; j < 18; j++) {
      const u = i / 48 * tau, v = j / 18 * tau
      const corners = [project(u,v), project(u+tau/48,v), project(u+tau/48,v+tau/18), project(u,v+tau/18)]
      const z = corners.reduce((sum,p)=>sum+p[2],0)/4
      const light = Math.max(0, Math.min(1, .38 + z*.28 + Math.cos(u+.7)*.18))
      const glint = Math.pow(Math.max(0, Math.cos(v-.7)*Math.cos(u+1.8)), 12)
      const r = Math.round(23 + light*53 + glint*112)
      const g = Math.round(24 + light*43 + glint*84)
      const b = Math.round(34 + light*49 + glint*38)
      faces.push({d: corners.map(([x,y],k)=>`${k?'L':'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')+' Z', z, color: `rgb(${r},${g},${b})`})
    }
    return faces.sort((a,b)=>a.z-b.z)
  }, [])
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = event.currentTarget.getBoundingClientRect()
    stage.current?.style.setProperty('--tilt-x', `${((event.clientY - box.top) / box.height - .5) * -9}deg`)
    stage.current?.style.setProperty('--tilt-y', `${((event.clientX - box.left) / box.width - .5) * 11}deg`)
    stage.current?.style.setProperty('--light-x', `${(event.clientX-box.left)/box.width*100}%`)
    stage.current?.style.setProperty('--light-y', `${(event.clientY-box.top)/box.height*100}%`)
  }
  const reset = () => {
    stage.current?.style.setProperty('--tilt-x', '0deg')
    stage.current?.style.setProperty('--tilt-y', '0deg')
    stage.current?.style.removeProperty('--light-x')
    stage.current?.style.removeProperty('--light-y')
  }
  return <div className="engine-viewer">
    <div className="engine-stage" data-mode={mode} onPointerMove={move} onPointerLeave={reset} ref={stage} aria-hidden="true">
    <div className="engine-halo" />
    <svg className="engine-svg" viewBox="0 0 640 560" fill="none">
      <defs>
        <radialGradient id="engine-field"><stop stopColor="#bc8d46" stopOpacity=".22"/><stop offset=".55" stopColor="#7160be" stopOpacity=".1"/><stop offset="1" stopColor="#0b0d10" stopOpacity="0"/></radialGradient>
        <linearGradient id="engine-wire" x1="0" y1="1" x2="1" y2="0"><stop stopColor="#7665c9"/><stop offset=".38" stopColor="#d9ab64"/><stop offset=".7" stopColor="#c6ff00"/><stop offset="1" stopColor="#eae7cd"/></linearGradient>
        <pattern id="engine-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" stroke="#afb2c2" strokeOpacity=".14" strokeWidth=".7"/></pattern>
        <radialGradient id="engine-mask"><stop stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/></radialGradient>
        <mask id="engine-grid-mask"><rect width="640" height="560" fill="url(#engine-mask)"/></mask>
        <linearGradient id="engine-scan-gradient"><stop stopColor="white" stopOpacity="0"/><stop offset=".5" stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/></linearGradient>
        <mask id="engine-scan-mask"><rect className="engine-scan-band" x="-240" y="0" width="220" height="560" fill="url(#engine-scan-gradient)"/></mask>
      </defs>
      <rect width="640" height="560" fill="url(#engine-field)"/>
      <rect width="640" height="560" fill="url(#engine-grid)" mask="url(#engine-grid-mask)"/>
      <g className="engine-orbits" stroke="#d4ae6d" strokeOpacity=".36" strokeWidth=".8">
        <ellipse cx="320" cy="280" rx="289" ry="160" transform="rotate(-23 320 280)"/>
        <ellipse cx="320" cy="280" rx="272" ry="180" transform="rotate(28 320 280)" strokeDasharray="3 7"/>
        <circle cx="320" cy="280" r="242" strokeOpacity=".17"/>
        <path d="M320 19v22m0 478v22M48 280h22m500 0h22"/>
      </g>
      <g className="engine-surface">
        {surface.map((face,i)=><path key={i} d={face.d} fill={face.color} stroke={face.color} strokeWidth=".6"/>)}
      </g>
      <g stroke="url(#engine-wire)" strokeWidth=".7" opacity=".68">
        {mesh.map(line => <path key={line.key} d={line.d} opacity={Math.max(.13, Math.min(.92, .46 + line.depth * .34))}/>)}
      </g>
      <g className="engine-scan-lines" stroke="#f8dca3" strokeWidth="1.7" mask="url(#engine-scan-mask)" opacity=".9">
        {mesh.map(line=><path key={line.key} d={line.d}/>)}
      </g>
      <g className="engine-center">
        <circle cx="320" cy="280" r="53" stroke="#d9ad70" strokeOpacity=".28" strokeDasharray="2 5"/>
        <g transform="translate(290 250) scale(.6)" color="#f0ca8b"><ImpactMark/></g>
      </g>
      <g className="engine-satellite"><circle cx="559" cy="195" r="6" fill="#c6ff00" opacity=".2"/><circle cx="559" cy="195" r="2.8" fill="#d9ff55"/></g>
    </svg>
    <span className="engine-note engine-note-top"><i/> LIVE SIMULATION</span>
    <span className="engine-note engine-note-bottom">IX / FIELD MODEL <b>001</b></span>
    </div>
    <div className="engine-modes" role="group" aria-label="Field model view">
      <span>MODEL VIEW</span>
      {(['surface','wireframe'] as const).map(view=><button key={view} type="button" aria-pressed={mode===view}
        onClick={()=>setMode(view)}>{view==='surface'?'Surface':'Wireframe'}</button>)}
    </div>
  </div>
}
