import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import FilmArtwork from './FilmArtwork'

const shots = [
  {title:'Build under', accent:'pressure.', label:'Opening', copy:'A proof-of-work community for builders.'},
  {title:'Enter the', accent:'crisis.', label:'Simulation', copy:'Fifteen minutes. One fictional crisis. Your call.'},
  {title:'Document the', accent:'decision.', label:'Decision log', copy:'Capture the trade-off, customer impact and accountable next step.'},
  {title:'Make work', accent:'visible.', label:'Human review', copy:'Take your evidence into the 48-hour Black Box Challenge.'},
]
const shotLength = 3000
const duration = shotLength * shots.length

export default function FilmIntro() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open,setOpen] = useState(false)
  const [playing,setPlaying] = useState(false)
  const [time,setTime] = useState(0)
  const reduce = useReducedMotion()
  const index = Math.min(shots.length-1,Math.floor(time/shotLength))
  const shot = shots[index]
  const progress = Math.min(1,(time-index*shotLength)/shotLength)

  useEffect(()=>{if(open && !dialog.current?.open) dialog.current?.showModal()},[open])
  useEffect(()=>{
    if(!playing) return
    let previous = performance.now(), frame = 0
    const tick = (now:number) => {
      const delta = now-previous
      if(delta>=30) {previous=now;setTime(value=>Math.min(duration,value+delta))}
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(frame)
  },[playing])
  useEffect(()=>{if(time>=duration && playing) setPlaying(false)},[time,playing])
  const start = () => {setTime(0);setOpen(true);setPlaying(!reduce)}
  const close = () => {dialog.current?.close();setOpen(false);setPlaying(false)}
  const seek = (value:number) => setTime(Math.max(0,Math.min(duration,value)))

  return <>
    <button type="button" className="film-launch" onClick={start}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 9 6-9 6z" fill="currentColor"/></svg>
      Play the intro <small>00:12</small>
    </button>
    <dialog ref={dialog} className="intro-dialog director-dialog" aria-label="ImpactX opening film"
      onClose={()=>{setOpen(false);setPlaying(false)}}>
      {open && <div className="intro-film">
        <div className="intro-film-top"><span><i/> IMPACTX GLOBAL / OPENING FILM</span>
          <button type="button" onClick={close} aria-label="Close intro">Close ×</button></div>
        <div className={`director-stage director-shot-${index}`}>
          <div className="director-grid" aria-hidden="true"/>
          <AnimatePresence initial={false}>
            <motion.div className="director-art" key={`art-${index}`} aria-hidden="true"
              initial={reduce?false:{opacity:0,scale:1.14,filter:'blur(8px)'}}
              animate={{opacity:1,scale:1,filter:'blur(0px)'}} exit={{opacity:0,scale:.94}}
              transition={{duration:reduce?0:.6,ease:[.16,1,.3,1]}}>
              <div className="director-camera" style={{'--shot-progress':reduce?0:progress} as CSSProperties}><FilmArtwork shot={index}/></div>
            </motion.div>
            <motion.div className="director-copy" key={`copy-${index}`}
              initial={reduce?false:{opacity:0,y:22,clipPath:'inset(0 0 100% 0)'}}
              animate={{opacity:1,y:0,clipPath:'inset(0 0 0% 0)'}} exit={{opacity:0,y:-12}}
              transition={{duration:reduce?0:.55,ease:[.16,1,.3,1]}}>
              <p className="rebirth-kicker"><span>0{index+1}</span> / {shot.label.toUpperCase()}</p>
              <h2>{shot.title}<br/><em>{shot.accent}</em></h2><p>{shot.copy}</p>
            </motion.div>
          </AnimatePresence>
          <div className="director-frame" aria-hidden="true"><span>FIELD RECORD / 02</span><span>SHOT 0{index+1} / 04</span></div>
          {!reduce && <div key={index} className="director-flash" aria-hidden="true"/>}
        </div>
        <div className="director-timeline" aria-label="Film scenes">
          {shots.map((scene,i)=><button key={scene.label} type="button" aria-current={i===index?'step':undefined}
            onClick={()=>seek(i*shotLength)}><i style={{'--scene-fill':`${i<index?100:i===index?progress*100:0}%`} as CSSProperties}/>
            <span>0{i+1} / {scene.label}</span></button>)}
        </div>
        <div className="intro-film-controls">
          <button type="button" onClick={()=>{if(time>=duration){setTime(0);setPlaying(true)}else setPlaying(!playing)}}>
            {time>=duration?'Replay':playing?'Pause':'Play'}</button>
          <input type="range" min="0" max={duration} step="40" value={Math.round(time)}
            onChange={event=>seek(Number(event.target.value))} aria-label="Intro playback position"/>
          <span>{String(Math.min(12,Math.floor(time/1000))).padStart(2,'0')}s / 12s</span>
          {time>=duration && <Link to="/sim/15-min" onClick={close}>Enter the sim</Link>}
        </div>
      </div>}
    </dialog>
  </>
}
