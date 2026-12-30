export default function ChallengeDial() {
  return <div className="challenge-dial" aria-hidden="true">
    <svg viewBox="0 0 300 300" fill="none">
      <defs>
        <radialGradient id="dial-glow"><stop stopColor="#a7763d" stopOpacity=".28"/><stop offset="1" stopColor="#a7763d" stopOpacity="0"/></radialGradient>
        <linearGradient id="dial-line" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#c6ff00"/><stop offset=".6" stopColor="#d9ad70"/><stop offset="1" stopColor="#d9ad70" stopOpacity=".1"/></linearGradient>
      </defs>
      <circle cx="150" cy="150" r="148" fill="url(#dial-glow)"/>
      <circle cx="150" cy="150" r="139" stroke="#d9ad70" strokeOpacity=".3"/>
      <circle cx="150" cy="150" r="112" stroke="#d9ad70" strokeOpacity=".24" strokeDasharray="2 5"/>
      <circle cx="150" cy="150" r="96" stroke="#c6ff00" strokeOpacity=".24"/>
      {Array.from({length:72}, (_,i)=><path key={i} d={`M150 15v${i%6===0?12:5}`} transform={`rotate(${i*5} 150 150)`} stroke={i%6===0?'#d9ad70':'#a9acb1'} strokeOpacity={i%6===0?.9:.45}/>)}
      <g className="dial-sweep"><path d="M150 11a139 139 0 0 1 139 139" stroke="url(#dial-line)" strokeWidth="2"/><circle cx="150" cy="11" r="3" fill="#c6ff00"/></g>
    </svg>
    <div><small>CHALLENGE WINDOW</small><strong>48<span>H</span></strong><small>BLACK BOX</small></div>
  </div>
}
