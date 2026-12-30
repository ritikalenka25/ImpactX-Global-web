import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import ImpactMark from './ImpactMark'

const shots = [
  {title:'Build under', accent:'pressure.', label:'THE SIMULATION', copy:'Fifteen minutes. One crisis. Your call.'},
  {title:'Decisions are', accent:'the evidence.', label:'THE DECISION LOG', copy:'Document the trade-offs and the accountable next step.'},
  {title:'Make work', accent:'visible.', label:'THE BLACK BOX', copy:'Take your decision into the 48-hour challenge.'},
]
const shotLength = 4000
const duration = shotLength * shots.length

export default function FilmIntro() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open,setOpen] = useState(false)
  const [playing,setPlaying] = useState(false)
  const [time,setTime] = useState(0)
  const reduce = useReducedMotion()
  const index = Math.min(shots.length-1,Math.floor(time/shotLength))
  const shot = shots[index]

  useEffect(()=>{
    if(open && !dialog.current?.open) dialog.current?.showModal()
  },[open])
  useEffect(()=>{
    if(!playing) return
    let previous = performance.now()
    const timer = window.setInterval(()=>{
      const now = performance.now(), delta = now-previous
      previous = now
      setTime(value=>Math.min(duration,value+delta))
    },40)
    return ()=>window.clearInterval(timer)
  },[playing])
  useEffect(()=>{
    if(time>=duration && playing) setPlaying(false)
  },[time,playing])

  const start = () => {setTime(0);setOpen(true);setPlaying(true)}
  const close = () => {dialog.current?.close();setOpen(false);setPlaying(false)}
  return <>
    <button type="button" className="film-launch" onClick={start}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 9 6-9 6z" fill="currentColor"/></svg>
      Play the intro <small>00:12</small>
    </button>
    <dialog ref={dialog} className="intro-dialog" onClose={()=>{setOpen(false);setPlaying(false)}} onCancel={()=>{setOpen(false);setPlaying(false)}}>
      {open && <div className="intro-film">
        <div className="intro-film-top"><span>IMPACTX GLOBAL / INTRO</span><button type="button" onClick={close} aria-label="Close intro">Close ×</button></div>
        <div className={'intro-film-stage shot-' + index}>
          <div className="intro-film-art" aria-hidden="true"><i/><i/><i/><ImpactMark/></div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div className="intro-film-copy" key={index}
              initial={reduce?false:{opacity:0,y:24,filter:'blur(5px)'}}
              animate={{opacity:1,y:0,filter:'blur(0px)'}}
              exit={reduce?{opacity:0}:{opacity:0,y:-18,filter:'blur(4px)'}}
              transition={{duration:reduce?0:.5,ease:[.16,1,.3,1]}}>
              <p className="rebirth-kicker"><span>0{index+1}</span> / {shot.label}</p>
              <h2>{shot.title}<br/><em>{shot.accent}</em></h2><p>{shot.copy}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="intro-film-controls">
          <button type="button" onClick={()=>{if(time>=duration){setTime(0);setPlaying(true)}else setPlaying(!playing)}}>
            {time>=duration?'Replay':playing?'Pause':'Play'}
          </button>
          <input type="range" min="0" max={duration} step="40" value={Math.round(time)}
            onChange={event=>setTime(Number(event.target.value))} aria-label="Intro playback position"/>
          <span>{String(Math.min(12,Math.floor(time/1000))).padStart(2,'0')}s / 12s</span>
          {time>=duration && <Link to="/sim/15-min" onClick={close}>Enter the sim</Link>}
        </div>
      </div>}
    </dialog>
  </>
}
