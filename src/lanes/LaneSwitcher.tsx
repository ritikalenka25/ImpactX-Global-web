import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useLane } from './LaneContext'
import { LaneGlyph } from './LaneGlyph'
import { laneNames, type Lane } from './laneData'

const descriptions: Record<Lane, string> = {
  Product: 'User decisions',
  Ops: 'Service coordination',
  GTM: 'Growth strategy',
  Data: 'Evidence and metrics',
}

export function LaneSwitcher() {
  const {lane, setLane} = useLane()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    list.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus()
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  function closeAndFocus() {
    setOpen(false)
    trigger.current?.focus()
  }

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      closeAndFocus()
      return
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') return
    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); setOpen(true) }
      return
    }
    event.preventDefault()
    const options = Array.from(list.current?.querySelectorAll<HTMLButtonElement>('[role="option"]') || [])
    const current = options.indexOf(document.activeElement as HTMLButtonElement)
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 :
      (current + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length
    options[next]?.focus()
  }

  return <div className="lane-picker" ref={root} onKeyDown={handleKeys}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false) }}>
    <button type="button" className="lane-picker-trigger" ref={trigger} aria-label={`Builder lane, current ${lane}`}
      aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? id : undefined} onClick={()=>setOpen(!open)}>
      <LaneGlyph lane={lane} className="lane-picker-glyph"/>
      <span><small>LANE</small><strong>{lane}</strong></span>
      <svg className="lane-picker-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
    </button>
    {open && <div className="lane-picker-menu">
      <div className="lane-picker-heading"><span>BUILDER LANE</span><small>Change your workspace focus</small></div>
      <div id={id} role="listbox" aria-label="Builder lane" ref={list}>
        {laneNames.map(name => <button key={name} type="button" role="option" aria-selected={name === lane}
          tabIndex={-1} className="lane-picker-option" onClick={()=>{setLane(name); closeAndFocus()}}>
          <span className="lane-option-icon"><LaneGlyph lane={name}/></span>
          <span className="lane-option-copy"><strong>{name}</strong><small>{descriptions[name]}</small></span>
          {name === lane && <span className="lane-option-check" aria-hidden="true">✓</span>}
        </button>)}
      </div>
    </div>}
  </div>
}
