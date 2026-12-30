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
      element.dataset.mode = target.closest('.native-reel.is-dragging') ? 'drag' : action ? (action.matches('a[href]') ? 'open' : 'select') : 'idle'
    }
    const refreshTarget = () => {
      if (!visible || !cursor.current) return
      const target = document.elementFromPoint(x, y)
      if (!target || target.closest('input,textarea,select,iframe,video,dialog[open],[contenteditable]:not([contenteditable="false"]),[role="textbox"],.cursor-native')) { hide(); return }
      updateMode(target, cursor.current)
    }
    const click = () => { requestAnimationFrame(refreshTarget) }
    let refreshFrame = 0
    const scroll = () => {
      if (!refreshFrame) refreshFrame = requestAnimationFrame(() => { refreshFrame = 0; refreshTarget() })
    }
    const move = (event: PointerEvent) => {
      if (!media.matches || event.pointerType !== 'mouse') { hide(); return }
      const target = event.target instanceof Element ? event.target : null
      if (!target || target.closest('input,textarea,select,iframe,video,dialog[open],[contenteditable]:not([contenteditable="false"]),[role="textbox"],.cursor-native')) {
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
    document.addEventListener('pointerup', click)
    document.addEventListener('scroll', scroll, {passive:true, capture:true})
    window.addEventListener('blur', hide)
    media.addEventListener('change', change)
    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(refreshFrame)
      hide()
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerdown', press)
      document.removeEventListener('pointerout', leave)
      document.removeEventListener('click', click)
      document.removeEventListener('pointerup', click)
      document.removeEventListener('scroll', scroll, true)
      window.removeEventListener('blur', hide)
      media.removeEventListener('change', change)
    }
  }, [])

  return <div ref={cursor} className="lane-cursor" aria-hidden="true" data-visible="false" data-mode="idle">
    <span className="cursor-visual">
      <svg className="cursor-reticle" viewBox="0 0 48 48" fill="none">
        <g className="reticle-rotor" stroke="currentColor" strokeWidth="1.2">
          <path d="M8 19a17 17 0 0 1 11-11m10 0a17 17 0 0 1 11 11m0 10a17 17 0 0 1-11 11m-10 0A17 17 0 0 1 8 29"/>
          <path d="M24 4v5m0 30v5M4 24h5m30 0h5" strokeWidth="1.5"/>
        </g>
        <path className="reticle-brackets" d="M13 17v-4h4m14 0h4v4m0 14v4h-4m-14 0h-4v-4" stroke="currentColor" strokeWidth="1.2"/>
        <path d="m24 20 4 4-4 4-4-4z" fill="currentColor"/>
      </svg>
      <LaneGlyph lane={lane} className="cursor-glyph"/>
    </span>
    <span ref={pulse} className="cursor-pulse"/>
    <span className="cursor-mode"><span className="cursor-open">LINK</span><span className="cursor-select">ACTION</span><span className="cursor-drag">DRAG</span></span>
  </div>
}
