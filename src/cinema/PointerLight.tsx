import { useEffect } from 'react'

// A single pointer listener supplies the spotlight to the active card.
// Inspired by Aceternity UI Spotlight and Skiper UI hover interactions.
export default function PointerLight() {
  useEffect(()=>{
    const fine = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)')
    let current: HTMLElement | null = null
    const clear = () => {
      current?.removeAttribute('data-spotlight')
      current = null
    }
    const move = (event:PointerEvent) => {
      if (!fine.matches || event.pointerType !== 'mouse') { clear(); return }
      const target = event.target instanceof Element
        ? event.target.closest<HTMLElement>('.film-reel-card, .credential-card, .story-card') : null
      if (target !== current) {clear();current=target;current?.setAttribute('data-spotlight','true')}
      if (!current) return
      const box=current.getBoundingClientRect()
      current.style.setProperty('--spot-x',`${event.clientX-box.left}px`)
      current.style.setProperty('--spot-y',`${event.clientY-box.top}px`)
    }
    window.addEventListener('pointermove',move,{passive:true})
    window.addEventListener('blur',clear)
    document.addEventListener('pointerleave',clear)
    return ()=>{clear();window.removeEventListener('pointermove',move);window.removeEventListener('blur',clear);document.removeEventListener('pointerleave',clear)}
  },[])
  return null
}

// The duplicate is visual only, leaving a single accessible link label.
export function RollLabel({children}:{children:string}) {
  return <span className="roll-label"><span>{children}</span><span aria-hidden="true">{children}</span></span>
}
