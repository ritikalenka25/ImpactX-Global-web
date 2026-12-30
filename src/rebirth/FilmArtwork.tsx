import { memo } from 'react'

// Original vector artwork, staged as four editorial shots.
export default memo(function FilmArtwork({shot}:{shot:number}) {
  const id = `film-art-${shot}`
  return <svg viewBox="0 0 640 480" className="film-artwork" aria-hidden="true" fill="none">
    <defs>
      <radialGradient id={`${id}-glow`}><stop stopColor="#d9ad70" stopOpacity=".32"/><stop offset="1" stopColor="#d9ad70" stopOpacity="0"/></radialGradient>
      <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d9ad70" stopOpacity=".45"/><stop offset="1" stopColor="#c6ff00" stopOpacity=".08"/></linearGradient>
      <pattern id={`${id}-grid`} width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0v28" stroke="#9fa7b5" strokeOpacity=".18" strokeWidth=".8"/></pattern>
    </defs>
    <rect width="640" height="480" fill={`url(#${id}-grid)`}/>
    <ellipse cx="330" cy="240" rx="275" ry="220" fill={`url(#${id}-glow)`}/>
    {shot===0 && <g transform="translate(320 240)" stroke="#d9ad70">
      {[88,119,152,186,210].map((r,i)=><circle key={r} r={r} strokeOpacity={.7-i*.1} strokeDasharray={i%2?'3 7':undefined}/>)}
      {Array.from({length:72},(_,i)=><path key={i} d={`M0 -185v${i%6===0?18:7}`} transform={`rotate(${i*5})`} stroke={i%6===0?'#c6ff00':'#d9ad70'} strokeOpacity={i%6===0?.9:.5}/>)}
      {[0,60,120,180,240,300].map(a=><path key={a} d="M0 -150 44 -78 0 -52 -44 -78z" transform={`rotate(${a})`} fill={`url(#${id}-metal)`} strokeOpacity=".65"/>)}
      <circle r="38" stroke="#c6ff00"/><path d="M-24 -24 24 24M24 -24-24 24" stroke="#f3f0e9" strokeWidth="7"/>
    </g>}
    {shot===1 && <g stroke="#d9ad70" strokeOpacity=".65">
      <path d="M48 445 320 130 592 445M48 445h544M320 130v315"/>
      {Array.from({length:12},(_,i)=>{const t=(i+1)/12;return <path key={i} d={`M${320-272*t} ${130+315*t}h${544*t}`} strokeOpacity={.25+t*.5}/>})}
      {Array.from({length:13},(_,i)=><path key={i} d={`M320 130 ${48+i*544/12} 445`} strokeOpacity=".45"/>)}
      <path d="m158 296 159-79 164 79-164 82z" fill="#171b22" stroke="#c6ff00"/>
      <path d="m188 297 129-62 130 62-130 64z" fill={`url(#${id}-metal)`}/>
      <path d="m224 297 93-45 93 45-93 45zM248 297l69-32 69 32-69 32z"/>
    </g>}
    {shot===2 && <g stroke="#d9ad70">
      {[0,1,2].map(i=><g key={i} transform={`translate(${i*15} ${-i*12})`}><path d="M154 85h285l32 32v276H154z" fill="#171b22" strokeOpacity=".7"/></g>)}
      <path d="M194 108h223m-223 26h149" stroke="#c6ff00" strokeWidth="3"/>
      {Array.from({length:6},(_,i)=><g key={i}><rect x="194" y={160+i*33} width="19" height="19" fill={`url(#${id}-metal)`}/><path d={`M227 ${166+i*33}h${[167,121,191,143,179,112][i]}m-${[167,121,191,143,179,112][i]} 7h83`} strokeOpacity=".7"/></g>)}
    </g>}
    {shot===3 && <g stroke="#d9ad70">
      {[0,1,2].map(i=><g key={i} transform={`translate(${i*20} ${-i*16})`}><path d="M118 104h292l30 30v257H118z" fill="#171b22" strokeOpacity=".8"/></g>)}
      <path d="M165 132h211M165 150h133" stroke="#c6ff00" strokeWidth="3"/>
      {Array.from({length:4},(_,i)=><g key={i}><path d={`M165 ${198+i*40}h235`} strokeOpacity=".4"/><rect x="165" y={207+i*40} width={80+i*30} height="7" fill="#d9ad70" stroke="none"/></g>)}
      <circle cx="401" cy="340" r="26" fill="#171b22" stroke="#c6ff00"/><path d="m388 340 9 9 17-21" stroke="#c6ff00" strokeWidth="3"/>
    </g>}
    <path d="M25 55V25h30m530 0h30v30M25 425v30h30m530 0h30v-30" stroke="#d9ad70" strokeOpacity=".7"/>
  </svg>
})
