import { Link } from 'react-router'
import { useRef } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useLane } from '../lanes/LaneContext'
import { LaneGlyph } from '../lanes/LaneGlyph'
import { laneDetails, laneNames } from '../lanes/laneData'
import OrbitalEngine from './OrbitalEngine'
import ProofScenes from './ProofScenes'
import DestinationReel from './DestinationReel'
import KineticStatement from './KineticStatement'
import { BackgroundBeams } from '../cinema/BackgroundBeams'
import FilmIntro from './FilmIntro'

function ActionMark() {
  return <svg className="action-mark" aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="M5 15 15 5M6 5h9v9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
}

export default function RebirthHome() {
  const {lane, setLane} = useLane()
  const hero = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const {scrollYProgress} = useScroll({target:hero,offset:['start start','end start']})
  const cameraY = useTransform(scrollYProgress,[0,1],[0,100])
  const cameraScale = useTransform(scrollYProgress,[0,1],[1,1.13])
  const copyY = useTransform(scrollYProgress,[0,1],[0,34])
  return <div className="rebirth-home">
    <section className="rebirth-hero" ref={hero}>
      <div className="hero-atmosphere" aria-hidden="true"><BackgroundBeams className="rebirth-beams"/></div>
      <div className="rebirth-frame hero-content">
        <div className="hero-slate"><span><i/> IMPACTX GLOBAL</span><span>PROOF ENGINE / CHAPTER 02</span><span>FIELD EDITION 2027</span></div>
        <div className="rebirth-hero-grid">
          <motion.div className="rebirth-hero-copy" style={reduce?undefined:{y:copyY}}>
            <p className="rebirth-kicker"><span>IX</span> / IMPACTX PROOF</p>
            <h1>Build under<br/><em>pressure.</em></h1>
            <p className="rebirth-lede">A proof-of-work community for builders. Make the call in a live crisis simulation, document your decision, and put your work up for human review.</p>
            <div className="rebirth-actions">
              <Link className="rebirth-primary" to="/sim/15-min">Enter the 15-min sim <ActionMark/></Link>
              <Link className="rebirth-secondary" to="/black-box">48-hr Black Box <ActionMark/></Link>
            </div>
            <FilmIntro/>
          </motion.div>
          <motion.div className="camera-stage" style={reduce?undefined:{y:cameraY,scale:cameraScale}}><OrbitalEngine/></motion.div>
        </div>
        <div className="hero-index">
          <a href="#proof-sequence"><span className="index-scroll">↓</span><span>SCROLL TO EXPLORE</span></a>
          <div><span>01 / SIMULATION</span><i/><span>02 / CHALLENGE</span><i/><span>03 / REVIEW</span></div>
          <span className="hero-index-end">IMPACTX / 02</span>
        </div>
      </div>
    </section>
    <div id="proof-sequence"><KineticStatement/><ProofScenes/></div>
    <section className="rebirth-lane-section">
      <div className="rebirth-frame rebirth-lane-grid">
        <div><p className="rebirth-kicker"><span>02</span> / BUILDER FOCUS</p><h2>Choose your <em>lens.</em></h2><p>Set your lane to shape the experience across ImpactX.</p></div>
        <div className="lens-console">
          <div className="lens-tabs" role="group" aria-label="Builder lane">
            {laneNames.map(name => <button key={name} type="button" aria-pressed={lane===name} onClick={()=>setLane(name)}>
              {lane===name && <motion.span className="lens-active-surface" layoutId="lens-active-surface"
                transition={reduce?{duration:0}:{type:'spring',stiffness:380,damping:32}}/>}
              <LaneGlyph lane={name}/><span>{name}</span>
            </button>)}
          </div>
          <div aria-live="polite"><AnimatePresence mode="wait" initial={false}>
            <motion.div className="lens-detail" key={lane} initial={reduce?false:{opacity:0,y:10,filter:'blur(4px)'}}
              animate={{opacity:1,y:0,filter:'blur(0px)'}} exit={reduce?{opacity:0}:{opacity:0,y:-7}}
              transition={{duration:reduce?0:.28}}>
              <div className="lens-quote"><span aria-hidden="true">“</span><p>{laneDetails[lane].prompt}</p></div>
              <p className="lens-briefing">{laneDetails[lane].briefing}</p>
              <Link className="rebirth-link" to="/sim/15-min">Open {lane} simulation</Link>
            </motion.div>
          </AnimatePresence></div>
        </div>
      </div>
    </section>
    <DestinationReel/>
    <section className="rebirth-archive">
      <div className="rebirth-frame archive-feature">
        <div className="archive-feature-number" aria-hidden="true">01</div>
        <div><p className="rebirth-kicker"><span>03</span> / THE ARCHIVE</p><h2>Every story has<br/>a <em>beginning.</em></h2></div>
        <div className="archive-feature-copy"><p>Explore the first chapter of ImpactX and the student voices that shaped its foundation.</p>
          <Link className="rebirth-link" to="/chapter-1">Chapter 1 archive <ActionMark/></Link>
          <Link className="rebirth-link" to="/stories">Impact Stories <ActionMark/></Link>
        </div>
      </div>
    </section>
  </div>
}
