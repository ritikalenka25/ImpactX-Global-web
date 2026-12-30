import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { Link } from 'react-router'

// Sticky visual sequence adapted from Aceternity Sticky Scroll Reveal.
// The scroll-traced rail adapts Aceternity Tracing Beam.
const scenes = [
  { title: 'Enter the simulation', text: 'A realistic crisis. Fifteen minutes. One decision to make under pressure.', label: '15-MIN CRISIS SIM', path: '/sim/15-min', action: 'Enter the sim', motif: 'clock' },
  { title: 'Document the call', text: 'Capture the root cause, trade-off, customer response, metric and accountable next step.', label: 'SIX-LINE DECISION LOG', path: '/proof/6-line-decision-log', action: 'Explore the log', motif: 'lines' },
  { title: 'Make work visible', text: 'Take on the 48-hour Black Box Challenge for human review and ranked scorecard consideration.', label: '48-HR BLACK BOX', path: '/black-box', action: 'Explore Black Box', motif: 'rank' },
]

function SceneVisual({index}: {index: number}) {
  const reduce = useReducedMotion()
  return <motion.div className={'cinema-visual cinema-visual--' + scenes[index].motif}
    initial={reduce ? false : {opacity:0, scale:1.12, rotate:2, filter:'blur(7px)'}}
    animate={{opacity:1, scale:1, rotate:0, filter:'blur(0px)'}}
    exit={reduce ? {opacity:0} : {opacity:0, scale:.92, rotate:-2, filter:'blur(5px)'}}
    transition={{duration: reduce ? 0 : .65, ease:[.16,1,.3,1]}}>
    <div className="visual-top"><span>IMPACTX / PROOF</span><span>0{index+1}</span></div>
    {index === 0 && <div className="visual-clock"><svg viewBox="0 0 240 240" aria-hidden="true">
      <circle cx="120" cy="120" r="106" stroke="currentColor" opacity=".3" fill="none"/>
      <circle cx="120" cy="120" r="83" stroke="currentColor" opacity=".2" strokeDasharray="2 5" fill="none"/>
      {Array.from({length:60},(_,i)=><path key={i} d={`M120 19v${i%5===0?10:4}`} transform={`rotate(${i*6} 120 120)`} stroke="currentColor" opacity={i%5===0?1:.4}/>)}
      <motion.g style={{transformOrigin:'120px 120px'}} animate={reduce?{}:{rotate:360}} transition={{duration:24,repeat:Infinity,ease:'linear'}}><circle cx="120" cy="14" r="4" fill="#c6ff00"/></motion.g>
    </svg><strong>15:00</strong></div>}
    {index === 1 && <div className="visual-log" aria-hidden="true">{Array.from({length:6},(_,i)=><motion.div key={i}
      initial={reduce?false:{x:-22,opacity:0}} animate={{x:0,opacity:1}} transition={{delay:reduce?0:i*.055,duration:.4}}>
      <b>0{i+1}</b><i style={{width:`${[82,64,90,55,73,68][i]}%`}}/></motion.div>)}</div>}
    {index === 2 && <div className="visual-rank" aria-hidden="true">{[.58,1,.76,.45,.68].map((h,i)=><motion.i key={i}
      initial={reduce?false:{scaleY:0}} animate={{scaleY:h}} transition={{duration:.6,delay:reduce?0:i*.055,ease:[.16,1,.3,1]}}/>)}</div>}
    <div className="visual-bottom"><i/> {scenes[index].label}</div>
  </motion.div>
}

export default function ProofScenes() {
  const ref = useRef<HTMLElement>(null)
  const items = useRef<(HTMLElement|null)[]>([])
  const [active, setActive] = useState(0)
  const reduce = useReducedMotion()
  const {scrollYProgress} = useScroll({target:ref,offset:['start center','end center']})
  const beam = useSpring(scrollYProgress,{stiffness:180,damping:32})
  // Camera depth follows the reader through the sticky sequence.
  const cameraScale = useTransform(scrollYProgress,[0,.2,.8,1],[.91,1,1,.94])
  const cameraTilt = useTransform(scrollYProgress,[0,.2,.8,1],[12,0,0,-8])
  const cameraY = useTransform(scrollYProgress,[0,.2,.8,1],[32,0,0,-18])
  useEffect(()=>{
    let observer: IntersectionObserver
    const observe = () => {
      observer?.disconnect()
      const margin = Math.round(window.innerHeight * .4)
      observer = new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
          if(entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.scene))
        })
      },{rootMargin:`-${margin}px 0px -${margin}px 0px`})
      items.current.forEach(item=>{if(item) observer.observe(item)})
    }
    observe()
    window.addEventListener('resize',observe)
    return ()=>{observer.disconnect();window.removeEventListener('resize',observe)}
  },[])
  return <section ref={ref} className="proof-sequence-film rebirth-frame" aria-labelledby="sequence-title">
    <div className="film-sequence-head"><p className="rebirth-kicker"><span>01</span> / THE PROOF SEQUENCE</p>
      <h2 id="sequence-title">From decision <em>to evidence.</em></h2></div>
    <div className="film-sequence-grid">
      <div className="film-sequence-copy">
        <svg className="trace-rail" viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="trace-gold" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#c6ff00"/><stop offset=".55" stopColor="#d9ad70"/><stop offset="1" stopColor="#c6ff00"/></linearGradient></defs>
          <path d="M2 0 L2 5 L17 10 L17 90 L2 95 L2 100" fill="none" stroke="#ffffff25" vectorEffect="non-scaling-stroke"/>
          {reduce ? <path d="M2 0 L2 5 L17 10 L17 90 L2 95 L2 100" fill="none" stroke="url(#trace-gold)" strokeWidth="2" vectorEffect="non-scaling-stroke"/>
            : <motion.path d="M2 0 L2 5 L17 10 L17 90 L2 95 L2 100" fill="none" stroke="url(#trace-gold)" strokeWidth="2" vectorEffect="non-scaling-stroke" style={{pathLength:beam}}/>}
        </svg>
        {scenes.map((scene,i)=><article key={scene.title} data-scene={i} ref={el=>{items.current[i]=el}} className={active===i?'scene-current':''}>
          <p className="rebirth-kicker"><span>0{i+1}</span> / {scene.label}</p>
          <h3>{scene.title}</h3><p>{scene.text}</p>
          <Link className="rebirth-link" to={scene.path}>{scene.action}</Link>
          <div className="mobile-scene-visual"><SceneVisual index={i}/></div>
        </article>)}
      </div>
      <div className="film-sequence-stage">
        <motion.div className="film-sequence-camera" style={reduce?undefined:{scale:cameraScale,rotateX:cameraTilt,y:cameraY,transformPerspective:1000}}>
          <AnimatePresence mode="wait" initial={false}><SceneVisual key={active} index={active}/></AnimatePresence>
        </motion.div>
        <div className="visual-pagination" aria-label="Proof sequence scenes">
          {scenes.map((scene,i)=><button key={i} type="button" aria-label={'View '+scene.title} aria-current={active===i?'step':undefined}
            onClick={()=>items.current[i]?.scrollIntoView({behavior:reduce?'instant':'smooth',block:'center'})}>0{i+1}</button>)}
        </div>
      </div>
    </div>
  </section>
}
