// Original diagrams for the nine destination cards. All artwork is decorative.
export default function DestinationIllustration({theme}: {theme:string}) {
  const ticks = Array.from({length:48},(_,i)=>i)
  const sheet = (x:number,y:number,w:number,h:number) => <path d={`M${x} ${y}h${w-12}l12 12v${h-12}h-${w}z`} fill="#151b24"/>
  return <svg className={`reel-illustration diagram-${theme}`} viewBox="0 0 320 190" aria-hidden="true" fill="none">
    <defs>
      <pattern id={`grid-${theme}`} width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0v16" stroke="currentColor" strokeOpacity=".12" strokeWidth=".7"/></pattern>
      <linearGradient id={`metal-${theme}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="currentColor" stopOpacity=".38"/><stop offset="1" stopColor="currentColor" stopOpacity=".04"/></linearGradient>
    </defs>
    <rect width="320" height="190" fill={`url(#grid-${theme})`}/>
    <g stroke="currentColor" strokeWidth="1" className="diagram-object">
      {theme==='arena' && <>
        {[0,1,2,3,4].map(i=><path key={i} d={`M${47+i*9} ${95-i*2}l${57-i*3} ${-38+i*3}h${112-i*6}l${57-i*3} ${38-i*3}l${-57+i*3} ${38-i*3}h${-112+i*6}z`} fill={i===0?`url(#metal-${theme})`:'none'} opacity={.35+i*.15}/>)}
        <path d="M92 95h136M160 53v84" strokeDasharray="3 4"/><path d="m145 84 15-9 15 9v22l-15 9-15-9z" fill={`url(#metal-${theme})`}/>
      </>}
      {theme==='sim' && <>
        <circle cx="160" cy="95" r="73"/><circle cx="160" cy="95" r="56" strokeOpacity=".45"/>
        {ticks.map(i=><path key={i} d={`M160 25v${i%4===0?9:4}`} transform={`rotate(${i*7.5} 160 95)`} opacity={i%4===0?1:.5}/>)}
        <path d="M160 95 181 54M160 95l-31 17" strokeWidth="2"/><circle cx="160" cy="95" r="4" fill="currentColor"/>
        <path d="M55 95h27m156 0h27" strokeDasharray="4 4"/>
      </>}
      {theme==='score' && <>
        <path d="m81 48 121-12 28 17v103l-126 13-23-17z" fill={`url(#metal-${theme})`}/>
        {sheet(97,30,132,124)}<path d="M111 51h76m-76 10h49m-49 15h102"/>
        {[0,1,2,3].map(i=><g key={i}><path d={`M113 ${91+i*13}h${[66,90,52,78][i]}`} strokeWidth="3" opacity={.5+i*.15}/></g>)}
        <circle cx="205" cy="130" r="10" fill="#151b24"/><path d="m200 130 4 4 7-9"/>
      </>}
      {theme==='log' && <>
        {sheet(101,20,118,150)}
        {[0,1,2,3,4,5].map(i=><g key={i}><rect x="113" y={37+i*21} width="12" height="12" fill={`url(#metal-${theme})`}/><path d={`M134 ${41+i*21}h${[66,48,70,57,64,39][i]}m-66 5h38`} opacity=".8"/></g>)}
      </>}
      {theme==='rubric' && <>
        <path d="M70 36h180v118H70z" fill={`url(#metal-${theme})`}/>
        {Array.from({length:5},(_,i)=><path key={i} d={`M70 ${36+i*29.5}h180`} opacity=".6"/>)}
        {Array.from({length:7},(_,i)=><path key={i} d={`M${70+i*30} 36v118`} opacity=".5"/>)}
        {[0,1,2,3].map((i)=><rect key={i} x={102+i*30} y={38+i*29.5} width="26" height="25" fill="currentColor" opacity={.25+i*.16}/>)}
      </>}
      {theme==='case' && <>
        {sheet(44,42,104,104)}{sheet(172,42,104,104)}
        <path d="M58 69h71m-71 12h55m-55 12h66m-66 12h43" opacity=".7"/>
        <path d="m187 116 17-21 17 7 33-34" strokeWidth="2"/><circle cx="254" cy="68" r="3" fill="currentColor"/>
        <path d="M151 94h18m-5-5 5 5-5 5"/>
      </>}
      {theme==='sponsor' && <>
        {[0,1,2].map(i=><ellipse key={i} cx="160" cy="95" rx={51+i*25} ry={24+i*13} transform={`rotate(${i*55-50} 160 95)`} opacity={.9-i*.2}/>)}
        <path d="m160 75 18 10v20l-18 10-18-10V85z" fill={`url(#metal-${theme})`}/>
        {[[80,119],[215,43],[229,126]].map(([x,y])=><circle key={x} cx={x} cy={y} r="4" fill="currentColor"/>)}
      </>}
      {theme==='archive' && <>
        {[0,1,2].map(i=><g key={i} transform={`translate(${i*12} ${-i*8})`}><path d="M72 52h119l18 18v89H72z" fill="#151b24"/><path d="M83 67h89m-89 12h108m-108 12h75m-75 12h101m-101 12h59" opacity=".65"/></g>)}
      </>}
      {theme==='stories' && <>
        <path d="M61 43h198v101H105l-24 18v-18H61z" fill={`url(#metal-${theme})`}/>
        {Array.from({length:21},(_,i)=>{const h=9+Math.abs(Math.sin(i*1.7))*36;return <path key={i} d={`M${80+i*8} ${95-h/2}v${h}`} strokeWidth="2" opacity={.4+(i%4)*.18}/>})}
      </>}
    </g>
    <path d="M18 29V15h15m254 0h15v14M18 161v14h15m254 0h15v-14" stroke="currentColor" strokeOpacity=".65"/>
  </svg>
}
