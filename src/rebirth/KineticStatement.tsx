import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'

// Adapted from Skiper UI 31, Text Scroll Animation.
// https://skiper-ui.com/v1/skiper31 · @gurvinder-singh02
function Character({char, index, center, progress}: {char: string; index: number; center: number; progress: MotionValue<number>}) {
  const reduce = useReducedMotion()
  const distance = index - center
  const x = useTransform(progress, [0,1], [distance * 4,0])
  const rotateX = useTransform(progress, [0,1], [distance * 3,0])
  return <motion.span aria-hidden="true" style={reduce ? undefined : {x, rotateX}}>{char === ' ' ? '\u00a0' : char}</motion.span>
}

export default function KineticStatement() {
  const ref = useRef<HTMLElement>(null)
  const {scrollYProgress} = useScroll({target: ref, offset: ['start end','center center']})
  const reduce = useReducedMotion()
  const tilt = useTransform(scrollYProgress,[0,1],[14,0])
  const rise = useTransform(scrollYProgress,[0,1],[36,0])
  const rule = useTransform(scrollYProgress,[0,1],[.12,1])
  const text = 'Decisions are the evidence.'
  return <section ref={ref} className="kinetic-statement" aria-label={text}>
    <div className="rebirth-frame">
      <p className="rebirth-kicker"><span>IX</span> / THE PROOF PRINCIPLE</p>
      <motion.h2 aria-label={text} style={reduce?undefined:{rotateX:tilt,y:rise,transformPerspective:900}}>{text.split(' ').map((word,w)=>{
        const offset = text.split(' ').slice(0,w).reduce((n,part)=>n+part.length+1,0)
        return <span className="kinetic-word" key={word} aria-hidden="true">{word.split('').map((char,i)=>
          <Character key={i} char={char} index={offset+i} center={Math.floor(text.length/2)} progress={scrollYProgress}/>)}</span>
      })}</motion.h2>
      <div className="statement-rule" aria-hidden="true"><motion.i style={reduce?undefined:{scaleX:rule,transformOrigin:'left'}}/><span>IMPACTX PROOF</span></div>
    </div>
  </section>
}
