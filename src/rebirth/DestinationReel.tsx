import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useReducedMotion } from 'motion/react'
import DestinationIllustration from './DestinationIllustration'

// Coverflow configuration adapted from Skiper UI 47, Perspective Carousel.
// https://skiper-ui.com/v1/skiper47 · @gurvinder-singh02
const destinations = [
  ['Black Box', '48-hour challenge', '/black-box', 'arena'],
  ['Crisis Simulator', '15-minute decision', '/sim/15-min', 'sim'],
  ['Scorecards', 'Human-reviewed evidence', '/scorecards', 'score'],
  ['Decision Log', 'Six-line template', '/proof/6-line-decision-log', 'log'],
  ['Review Rubric', 'Scoring criteria', '/proof/black-box-rubric', 'rubric'],
  ['Crisis Teardown', 'Case study', '/case-studies/checkout-crisis-teardown', 'case'],
  ['Sponsors', 'Partner overview', '/sponsors', 'sponsor'],
  ['Chapter 1', 'The foundation archive', '/chapter-1', 'archive'],
  ['Impact Stories', 'Student voices', '/stories', 'stories'],
]

export default function DestinationReel() {
  const track = useRef<HTMLDivElement>(null)
  const drag = useRef<{x:number; left:number; moved:boolean; pointer:number}|null>(null)
  const suppressClick = useRef(false)
  const activeRef = useRef(0)
  const [active,setActive] = useState(0)
  const reduce = useReducedMotion()
  const center = (index:number, focus=false) => {
    const el = track.current
    const card = el?.querySelector<HTMLElement>(`[data-index="${Math.max(0,Math.min(destinations.length-1,index))}"]`)
    if (!el || !card) return
    const box = card.getBoundingClientRect(), frame = el.getBoundingClientRect()
    el.scrollTo({left:el.scrollLeft + box.left + box.width/2 - frame.left - frame.width/2, behavior:reduce?'instant':'smooth'})
    if (focus) card.querySelector('a')?.focus({preventScroll:true})
  }
  useEffect(()=>{
    const el = track.current
    if (!el) return
    let frame = 0
    const update = () => {
      frame = 0
      const bounds = el.getBoundingClientRect()
      const middle = bounds.left + bounds.width/2
      let nearest = 0, distance = Infinity
      el.querySelectorAll<HTMLElement>('[data-index]').forEach((card,i)=>{
        const rect = card.getBoundingClientRect()
        const delta = (rect.left + rect.width/2 - middle) / Math.max(rect.width,1)
        const amount = Math.min(1,Math.abs(delta))
        card.style.setProperty('--reel-turn', `${-Math.max(-1,Math.min(1,delta))*16}deg`)
        card.style.setProperty('--reel-scale', String(1-amount*.07))
        if (Math.abs(delta)<distance) {distance=Math.abs(delta);nearest=i}
      })
      if (activeRef.current!==nearest) {activeRef.current=nearest;setActive(nearest)}
    }
    const schedule = () => {if(!frame) frame=requestAnimationFrame(update)}
    const observer = new ResizeObserver(schedule)
    observer.observe(el)
    el.addEventListener('scroll',schedule,{passive:true})
    schedule()
    return ()=>{observer.disconnect();el.removeEventListener('scroll',schedule);cancelAnimationFrame(frame)}
  },[])
  const finishDrag = () => {
    const state = drag.current, el = track.current
    if (!state || !el) return
    suppressClick.current = state.moved
    drag.current = null
    el.classList.remove('is-dragging')
    if (state.moved) {
      center(activeRef.current)
      window.setTimeout(()=>{suppressClick.current=false},0)
    }
  }
  return <section className="destination-reel film-reel" aria-labelledby="destinations-title">
    <div className="rebirth-frame reel-heading">
      <div><p className="rebirth-kicker"><span>02</span> / EXPLORE THE SYSTEM</p><h2 id="destinations-title">Choose your <em>next move.</em></h2></div>
      <div className="reel-controls"><span>{String(active+1).padStart(2,'0')} / 09</span>
        <button type="button" onClick={()=>center(active-1)} disabled={active===0} aria-label="Previous destination">←</button>
        <button type="button" onClick={()=>center(active+1)} disabled={active===destinations.length-1} aria-label="Next destination">→</button>
      </div>
    </div>
    <div className="reel-fade">
      <div className="native-reel" ref={track} role="region" aria-label="Explore destinations" aria-describedby="reel-instructions"
        onKeyDown={event=>{
          if(event.key!=='ArrowLeft' && event.key!=='ArrowRight') return
          event.preventDefault()
          center(activeRef.current+(event.key==='ArrowRight'?1:-1),true)
        }}
        onPointerDown={event=>{
          suppressClick.current=false
          if(event.pointerType!=='mouse' || event.button!==0) return
          drag.current={x:event.clientX,left:event.currentTarget.scrollLeft,moved:false,pointer:event.pointerId}
        }}
        onPointerMove={event=>{
          const state=drag.current
          if(!state || event.pointerId!==state.pointer || event.buttons!==1) return
          const delta=event.clientX-state.x
          if(Math.abs(delta)>7 && !state.moved) {
            state.moved=true
            event.currentTarget.classList.add('is-dragging')
            event.currentTarget.setPointerCapture(event.pointerId)
          }
          if(state.moved) event.currentTarget.scrollLeft=state.left-delta
        }}
        onPointerUp={finishDrag} onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
        onPointerLeave={()=>{if(!drag.current?.moved) drag.current=null}}
        onClickCapture={event=>{if(suppressClick.current){event.preventDefault();event.stopPropagation();suppressClick.current=false}}}>
        {destinations.map(([title,subtitle,path,theme],i)=><div key={path} data-index={i} className={`native-slide film-slide-${theme} ${active===i?'is-current':''}`}>
          <Link to={path} className="film-reel-card" draggable={false} onDragStart={event=>event.preventDefault()}
            onPointerEnter={event=>{
              if(event.pointerType!=='mouse') return
              const box=event.currentTarget.getBoundingClientRect()
              const x=event.clientX-box.left-box.width/2, y=event.clientY-box.top-box.height/2
              event.currentTarget.style.setProperty('--entry-x',Math.abs(x/box.width)>Math.abs(y/box.height)?`${Math.sign(x)*110}%`:'0%')
              event.currentTarget.style.setProperty('--entry-y',Math.abs(x/box.width)>Math.abs(y/box.height)?'0%':`${Math.sign(y)*110}%`)
            }}
            onFocus={event=>{if(event.currentTarget.matches(':focus-visible')) center(i)}}>
            <div className="film-card-top"><span>IMPACTX / 2027</span><span>0{i+1}</span></div>
            <div className="reel-art-window"><DestinationIllustration theme={theme}/></div>
            <div className="reel-card-copy"><small>DESTINATION / 0{i+1}</small><strong>{title}</strong><span>{subtitle}</span><b className="reel-open">Open page <span aria-hidden="true">↗</span></b></div>
          </Link>
        </div>)}
      </div>
    </div>
    <div className="rebirth-frame reel-foot"><span id="reel-instructions">SWIPE / DRAG / ARROW KEYS</span><i><b style={{width:`${(active+1)/destinations.length*100}%`}}/></i>
      <div className="reel-pagination" aria-label="Choose destination">{destinations.map(([title],i)=><button key={title} type="button"
        aria-label={`Show ${title}`} aria-current={i===active?'true':undefined} onClick={()=>center(i)} />)}</div>
    </div>
  </section>
}
