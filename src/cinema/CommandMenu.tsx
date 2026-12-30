import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'

const pages = [
  ['Home','/','Overview'], ['Black Box','/black-box','48-hour challenge'],
  ['Crisis Simulator','/sim/15-min','15-minute decision'], ['Scorecards','/scorecards','Human-reviewed evidence'],
  ['Decision Log','/proof/6-line-decision-log','Six-line template'], ['Review Rubric','/proof/black-box-rubric','Scoring criteria'],
  ['Crisis Teardown','/case-studies/checkout-crisis-teardown','Case study'], ['Sponsors','/sponsors','Partner overview'],
  ['Chapter 1','/chapter-1','Foundation archive'], ['Impact Stories','/stories','Student voices'],
]

export default function CommandMenu() {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [open,setOpen] = useState(false)
  const [query,setQuery] = useState('')
  const [selected,setSelected] = useState(0)
  const navigate = useNavigate()
  const results = pages.filter(([name,,description])=>`${name} ${description}`.toLowerCase().includes(query.trim().toLowerCase()))
  const show = () => {setQuery('');setSelected(0);setOpen(true)}
  const close = () => {dialog.current?.close();setOpen(false)}
  const go = (index:number) => {if(!results[index]) return;const path=results[index][1];close();navigate(path)}

  useEffect(()=>{
    const key = (event:KeyboardEvent) => {
      if((event.metaKey || event.ctrlKey) && event.key.toLowerCase()==='k') {
        event.preventDefault();setQuery('');setSelected(0);setOpen(true)
      }
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  },[])
  useEffect(()=>{
    if(open && !dialog.current?.open) {dialog.current?.showModal();input.current?.focus()}
  },[open])
  useEffect(()=>{
    if(open) document.getElementById(`command-option-${selected}`)?.scrollIntoView({block:'nearest'})
  },[selected,open])

  return <>
    <button type="button" className="command-trigger" onClick={show} aria-label="Search pages, Control or Command K" aria-haspopup="dialog">
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.6"/><path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
      <span>Search</span><kbd>⌘ K</kbd>
    </button>
    <dialog ref={dialog} className="command-dialog" aria-label="Search ImpactX pages"
      onClose={()=>setOpen(false)} onClick={event=>{if(event.target===event.currentTarget) close()}}>
      <div className="command-inner">
        <div className="command-search"><input ref={input} value={query} placeholder="Search ImpactX pages…" role="combobox"
          aria-label="Search ImpactX pages" aria-expanded="true" aria-controls="command-results" aria-autocomplete="list"
          aria-activedescendant={results.length?`command-option-${selected}`:undefined}
          onChange={event=>{setQuery(event.target.value);setSelected(0)}} onKeyDown={event=>{
            if(event.key==='ArrowDown' || event.key==='ArrowUp') {
              event.preventDefault();if(results.length) setSelected(i=>(i+(event.key==='ArrowDown'?1:-1)+results.length)%results.length)
            } else if(event.key==='Enter') {event.preventDefault();go(selected)}
          }}/><button type="button" onClick={close} aria-label="Close search">Esc</button></div>
        <p className="command-heading">PAGES / {String(results.length).padStart(2,'0')}</p>
        <div id="command-results" role="listbox" aria-label="Matching pages" className="command-results">
          {results.map(([name,path,description],i)=><div key={path} id={`command-option-${i}`} role="option"
            aria-selected={selected===i} className="command-option" onMouseMove={()=>setSelected(i)} onClick={()=>go(i)}>
            <span><strong>{name}</strong><small>{description}</small></span><b aria-hidden="true">↵</b>
          </div>)}
          {!results.length && <p className="command-empty">No matching pages. Try another search.</p>}
        </div>
        <div className="command-footer">↑ ↓ Navigate <span>Enter to open</span></div>
      </div>
    </dialog>
  </>
}
