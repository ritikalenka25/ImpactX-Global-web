import { useEffect, useRef } from 'react'
import { useLane } from './LaneContext'
import { LaneGlyph } from './LaneGlyph'

export function LaneCursor() {
  const {lane} = useLane()
  const cursor = useRef<HTMLDivElement>(null)
  const pulse = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let frame = 0
    let x = 0
    let y = 0
    let visible = false
    const hide = () => {
      visible = false
      document.body.classList.remove('has-lane-cursor')
      if (cursor.current) cursor.current.dataset.visible = 'false'
    }
    const updateMode = (target: Element, element: HTMLDivElement) => {
      const action = target.closest('a[href],button:not(:disabled),[role="button"],[role="option"]')
      element.dataset.mode = action ? (action.matches('a[href]') ? 'open' : 'select') : 'idle'
    }
    const refreshTarget = () => {
      if (!visible || !cursor.current) return
      const target = document.elementFromPoint(x, y)
      if (!target || target.closest('input,textarea,select,iframe,video,[contenteditable]:not([contenteditable="false"]),[role="textbox"],.cursor-native')) { hide(); return }
      updateMode(target, cursor.current)
    }
    const click = () => { requestAnimationFrame(refreshTarget) }
    const move = (event: PointerEvent) => {
      if (!media.matches || event.pointerType !== 'mouse') { hide(); return }
      const target = event.target instanceof Element ? event.target : null
      if (!target || target.closest('input,textarea,select,iframe,video,[contenteditable]:not([contenteditable="false"]),[role="textbox"],.cursor-native')) {
        hide(); return
      }
      x = event.clientX
      y = event.clientY
      const element = cursor.current
      if (!element) return
      updateMode(target, element)
      if (!visible) {
        visible = true
        element.style.transform = `translate3d(${x}px,${y}px,0)`
        element.dataset.visible = 'true'
        document.body.classList.add('has-lane-cursor')
      }
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0
        if (cursor.current && visible) cursor.current.style.transform = `translate3d(${x}px,${y}px,0)`
      })
    }
    const press = (event: PointerEvent) => {
      if (!visible || event.pointerType !== 'mouse' || !pulse.current) return
      pulse.current.getAnimations().forEach(animation => animation.cancel())
      pulse.current.animate([
        {transform:'translate(-50%,-50%) scale(.6)', opacity:.85},
        {transform:'translate(-50%,-50%) scale(1.65)', opacity:0},
      ], {duration:380, easing:'cubic-bezier(.16,1,.3,1)'})
    }
    const change = () => { if (!media.matches) hide() }
    const leave = (event: PointerEvent) => { if (!event.relatedTarget) hide() }
    document.addEventListener('pointermove', move, {passive:true})
    document.addEventListener('pointerdown', press, {passive:true})
    document.addEventListener('pointerout', leave)
    document.addEventListener('click', click)
    window.addEventListener('blur', hide)
    media.addEventListener('change', change)
    return () => {
      cancelAnimationFrame(frame)
      hide()
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerdown', press)
      document.removeEventListener('pointerout', leave)
      document.removeEventListener('click', click)
      window.removeEventListener('blur', hide)
      media.removeEventListener('change', change)
    }
  }, [])

  return <div ref={cursor} className="lane-cursor" aria-hidden="true" data-visible="false" data-mode="idle">
    <span className="cursor-visual">
      <span className="cursor-orbit"/>
      <span className="cursor-frame"/>
      <LaneGlyph lane={lane} className="cursor-glyph"/>
      <i className="cursor-center"/>
    </span>
    <span ref={pulse} className="cursor-pulse"/>
    <span className="cursor-mode"><span className="cursor-open">OPEN</span><span className="cursor-select">SELECT</span></span>
  </div>
}
