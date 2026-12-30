import { useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'

// Scroll indicator adapted from Skiper UI 89.
// https://skiper-ui.com/v1/skiper89 · @gurvinder-singh02
export default function FilmNavigation() {
  const {scrollYProgress} = useScroll()
  const reduce = useReducedMotion()
  const [percent,setPercent] = useState(0)
  useMotionValueEvent(scrollYProgress,'change',value=>setPercent(Math.round(Math.max(0,Math.min(1,value))*100)))
  if(percent < 5) return null
  return <button className="film-navigation" type="button" aria-label={`Back to top, ${percent}% through page`}
    onClick={()=>window.scrollTo({top:0,behavior:reduce?'instant':'smooth'})}>
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="19" stroke="currentColor" strokeOpacity=".2" strokeWidth="2" fill="none"/>
      <motion.circle cx="24" cy="24" r="19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"
        style={{pathLength:scrollYProgress,rotate:-90,transformOrigin:'50% 50%'}}/>
      <path d="m19 25 5-5 5 5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
    <span>{percent}%</span>
  </button>
}
