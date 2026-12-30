import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { useLane } from '../../lanes/LaneContext'
import { laneDetails } from '../../lanes/laneData'
import { HeroFilmOverlay } from '../../cinema/CinematicMotion'
import { BackgroundBeams } from '../../cinema/BackgroundBeams'

const lanes = [
  { name: 'Product', prompt: 'Find the trade-off users can live with.', icon: 'product' },
  { name: 'Ops', prompt: 'Protect the customer. Coordinate the response.', icon: 'ops' },
  { name: 'GTM', prompt: 'Choose the move that earns attention.', icon: 'gtm' },
  { name: 'Data', prompt: 'Read the evidence. Test the assumption.', icon: 'data' },
] as const

type Lane = typeof lanes[number]

function LaneGlyph({ icon }: { icon: Lane['icon'] }) {
  const paths: Record<Lane['icon'], string> = {
    product: 'M3 6 9 3l6 3-6 3-6-3Zm0 4 6 3 6-3M3 13l6 3 6-3',
    ops: 'M3 3h5v5H3zM10 3h5v5h-5zM3 10h5v5H3zM10 10h5v5h-5z',
    gtm: 'M3 13V9m4 4V6m4 7V3m4 10V5',
    data: 'M3 15h12M5 12V8m4 4V4m4 8V6',
  }
  return <svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d={paths[icon]} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
}

export default function Home() {
  const navigate = useNavigate()
  const [activePage, setActivePage] = useState(0)
  const {lane: activeLane, setLane: setActiveLane} = useLane()
  const timelineRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{x: number; scroll: number; moved: boolean} | null>(null)
  const suppressClick = useRef(false)

  const pages = [
    { path: '/black-box', title: 'Black Box Challenge', subtitle: '48 hours of proof of work', theme: 'arena', visual: 'THE\nCLOCK\nIS ON' },
    { path: '/sim/15-min', title: 'Crisis Simulator', subtitle: 'Make a timed decision', theme: 'sim', visual: '15:00' },
    { path: '/scorecards', title: 'Ranked Scorecards', subtitle: 'See how work is reviewed', theme: 'scorecard', visual: 'WORK\nWITH\nPROOF' },
    { path: '/proof/6-line-decision-log', title: 'Decision Log', subtitle: 'Explore the six-line template', theme: 'log', visual: 'SIX\nLINES' },
    { path: '/proof/black-box-rubric', title: 'Review Rubric', subtitle: 'Explore the review criteria', theme: 'rubric', visual: 'REVIEW\nPILLARS' },
    { path: '/case-studies/checkout-crisis-teardown', title: 'Crisis Teardown', subtitle: 'Explore the case study format', theme: 'case', visual: 'CASE\nFILE' },
    { path: '/sponsors', title: 'Sponsors', subtitle: 'Discuss a sponsored track', theme: 'sponsor', visual: 'BUILD\nTOGETHER' },
    { path: '/chapter-1', title: 'Chapter 1 Archive', subtitle: 'Where the story began', theme: 'archive', visual: 'IT STARTED\nSOMEWHERE' },
    { path: '/stories', title: 'Impact Stories', subtitle: 'Student voices from the archive', theme: 'stories', visual: 'WORK\nIN THE\nWORLD' },
  ].map((page, index) => ({...page, number: String(index + 1).padStart(2, '0')}))

  useEffect(() => {
    const track = timelineRef.current
    if (!track) return
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const center = track.getBoundingClientRect().left + track.clientWidth / 2
        let nearest = 0
        let distance = Infinity
        track.querySelectorAll<HTMLElement>('[data-page-index]').forEach(card => {
          const bounds = card.getBoundingClientRect()
          const delta = Math.abs(bounds.left + bounds.width / 2 - center)
          if (delta < distance) { distance = delta; nearest = Number(card.dataset.pageIndex) }
        })
        setActivePage(nearest)
      })
    }
    const resize = new ResizeObserver(update)
    resize.observe(track)
    track.addEventListener('scroll', update, {passive:true})
    update()
    return () => { cancelAnimationFrame(frame); resize.disconnect(); track.removeEventListener('scroll', update) }
  }, [])
  useEffect(() => {
    const page = document.querySelector<HTMLElement>('.home-page')
    if (!page || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const updateAmbience = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const travel = document.documentElement.scrollHeight - window.innerHeight
        const progress = travel > 0 ? Math.min(1, Math.max(0, window.scrollY / travel)) : 0
        page.style.setProperty('--ambient-y', `${Math.round(progress * 76)}px`)
        page.style.setProperty('--ambient-opacity', `${(0.34 + progress * 0.2).toFixed(2)}`)
      })
    }
    window.addEventListener('scroll', updateAmbience, { passive: true })
    updateAmbience()
    return () => {
      window.removeEventListener('scroll', updateAmbience)
      cancelAnimationFrame(frame)
    }
  }, [])

  const moveSlider = (direction: number) => {
    const track = timelineRef.current
    if (!track) return
    const next = Math.max(0, Math.min(pages.length - 1, activePage + direction))
    const card = track.querySelector<HTMLElement>(`[data-page-index="${next}"]`)
    if (card) track.scrollTo({left: track.scrollLeft + card.getBoundingClientRect().left - track.getBoundingClientRect().left - (track.clientWidth - card.clientWidth) / 2, behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'})
  }

  const finishDrag = () => {
    const track = timelineRef.current
    if (!track || !drag.current) return
    suppressClick.current = drag.current.moved
    drag.current = null
    track.classList.remove('is-dragging')
  }

  const openPage = (event: MouseEvent<HTMLButtonElement>, path: string) => {
    const source = event.currentTarget
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      navigate(path)
      return
    }
    const bounds = source.getBoundingClientRect()
    const expanding = source.cloneNode(true) as HTMLButtonElement
    Object.assign(expanding.style, {
      position: 'fixed', inset: 'auto', top: `${bounds.top}px`, left: `${bounds.left}px`,
      width: `${bounds.width}px`, height: `${bounds.height}px`, margin: '0', zIndex: '9999',
      transform: 'none', opacity: '1', transition: 'none', pointerEvents: 'none',
    })
    expanding.classList.add('page-preview-expanding')
    document.body.append(expanding)
    document.documentElement.style.overflow = 'hidden'
    const animation = expanding.animate([
      { top: `${bounds.top}px`, left: `${bounds.left}px`, width: `${bounds.width}px`, height: `${bounds.height}px`, borderRadius: getComputedStyle(source).borderRadius },
      { top: '0px', left: '0px', width: '100vw', height: '100vh', borderRadius: '0px' },
    ], { duration: 680, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' })
    animation.onfinish = () => {
      expanding.remove()
      document.documentElement.style.overflow = ''
      navigate(path)
    }
  }

  return (
    <div className="home-page page-enter" data-lane={activeLane.toLowerCase()}>
      <section className="home-hero page-frame">
        <div className="hero-systemline" aria-hidden="true"><span>IX / SYSTEM ONLINE</span><i /><span>CHAPTER 02</span></div>
        <div className="hero-copy">
          <p className="eyebrow boot-label"><span className="eyebrow-dot" /> IMPACTX GLOBAL <span className="eyebrow-slash">/</span> IMPACTX PROOF <span className="boot-status">BLACKBOX ONLINE</span></p>
          <h1><span className="hero-title-line">BUILD</span><span className="hero-title-line headline-outline">UNDER</span><span className="hero-title-line">PRESSURE</span></h1>
          <p className="hero-description">
            A proof-of-work builder community. Enter a 15-minute crisis sim, take on the 48-hour Black Box Challenge, and earn a human-reviewed ranked scorecard.
          </p>
          <div className="hero-actions">
            <Link className="button button-lime" to="/sim/15-min">Try the 15-Min Crisis Sim </Link>
            <Link className="text-link" to="/black-box">Register for the 48-Hr Challenge </Link>
          </div>

        </div>

        <div className="hero-art" aria-label="Abstract BlackBox challenge dashboard">
          <BackgroundBeams className="hero-beams" />
          <HeroFilmOverlay />
          <div className="hero-scanline" aria-hidden="true" />
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" aria-hidden="true" />
          <div className="orbit-signal" aria-hidden="true"><i /></div>
          <div className="orbit-core"><span className="core-brand-mark"><span>X</span></span></div>
          <div className="art-label art-label-top"><span>FOCUS / {activeLane.toUpperCase()}</span><b>BLACKBOX / LIVE</b></div>
          <div className="art-label art-label-side"><span><i className="sim-status-dot" aria-hidden="true"/> DECISION WINDOW</span><strong>15:00</strong><small>THE CLOCK IS ON</small></div>
          <div className="art-caption"><span className="caption-index">01</span><span>Ideas don’t stay ideas here.</span></div>
          <div className="art-grid" />
          <div className="art-spark spark-one" /><div className="art-spark spark-two" /><div className="art-spark spark-three" />
        </div>

        <div className="hero-bottomline">
          <span>THE NEXT MOVE IS YOURS</span>
          <a href="#builder-focus" aria-label="Scroll to builder focus"><span className="scroll-line" /> SCROLL TO ENTER</a>
          <span className="hero-coordinate">20°17′N / 85°49′E</span>
        </div>
      </section>

      <section className="lane-section" id="builder-focus" aria-labelledby="lane-heading">
        <div className="lane-layout page-frame">
          <div className="lane-selector-head">
            <p className="lane-kicker"><i aria-hidden="true"/> BUILDER FOCUS</p>
            <h2 id="lane-heading">Choose your lane</h2>
            <p>Explore how each track approaches a crisis.</p>
          </div>
          <div className="lane-console">
            <div className="lane-options" role="group" aria-label="Builder focus">
              {lanes.map(lane => <button key={lane.name} type="button" className={activeLane === lane.name ? 'is-selected' : ''} aria-pressed={activeLane === lane.name} onClick={() => setActiveLane(lane.name)}>
                <LaneGlyph icon={lane.icon}/><span>{lane.name}</span>
              </button>)}
            </div>
            <p className="lane-description" aria-live="polite"><span aria-hidden="true">“</span>{laneDetails[activeLane].prompt}</p>
          </div>
        </div>
      </section>

      <section className="page-carousel" aria-label="Explore ImpactX pages">
        <div className="page-carousel-head">
          <div><p className="eyebrow eyebrow-muted">CHAPTER 02 / DESTINATIONS</p><h2>Choose your <span>next move.</span></h2></div>
          <div className="page-carousel-controls"><span>{String(activePage + 1).padStart(2, '0')} <i>/</i> {String(pages.length).padStart(2, '0')}</span><button type="button" aria-label="Previous page" disabled={activePage === 0} onClick={() => moveSlider(-1)}>Previous</button><button type="button" aria-label="Next page" disabled={activePage === pages.length - 1} onClick={() => moveSlider(1)}>Next</button></div>
        </div>
        <div className="page-carousel-track" ref={timelineRef}
          onKeyDown={event => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
            const target = (event.target as HTMLElement).closest<HTMLElement>('[data-page-index]')
            if (!target) return
            event.preventDefault()
            const index = Math.max(0, Math.min(pages.length - 1, Number(target.dataset.pageIndex) + (event.key === 'ArrowRight' ? 1 : -1)))
            const card = event.currentTarget.querySelector<HTMLElement>(`[data-page-index="${index}"]`)
            if (card) {
              card.focus({preventScroll:true})
              const track = event.currentTarget
              track.scrollTo({left:track.scrollLeft + card.getBoundingClientRect().left - track.getBoundingClientRect().left - (track.clientWidth-card.clientWidth)/2, behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'})
            }
          }}
          onPointerDown={event => {
            if (event.pointerType !== 'mouse' || event.button !== 0) return
            suppressClick.current = false
            drag.current = {x:event.clientX, scroll:event.currentTarget.scrollLeft, moved:false}
          }}
          onPointerMove={event => {
            if (!drag.current || event.buttons !== 1) return
            const delta = event.clientX - drag.current.x
            if (Math.abs(delta) > 6) {
              drag.current.moved = true
              event.currentTarget.classList.add('is-dragging')
              event.currentTarget.setPointerCapture(event.pointerId)
              event.currentTarget.scrollLeft = drag.current.scroll - delta
            }
          }}
          onPointerUp={finishDrag} onPointerCancel={finishDrag}
          onClickCapture={event => {
            if (suppressClick.current) {
              event.preventDefault()
              event.stopPropagation()
              suppressClick.current = false
            }
          }}>
          {pages.map((page, index) => (
            <button key={page.path} type="button" data-page-index={index} aria-label={`Open ${page.title}`} className={`page-preview page-preview-${page.theme}${activePage === index ? ' is-active' : ''}`} onClick={(event) => openPage(event, page.path)}>
              <span className="page-preview-grid" aria-hidden="true" />
              <span className="page-preview-topline"><span>IMPACTX GLOBAL <i> / </i> 2027</span><span>{page.number} — 09</span></span>
              <span className="page-preview-art" aria-hidden="true"><i /><i /><i /><b>{page.visual.split('\n').map((line) => <span key={line}>{line}</span>)}</b><em>{page.number}</em></span>
              <span className="page-preview-bottom"><span><small>EXPLORE PAGE {page.number}</small><strong>{page.title}</strong><i>{page.subtitle}</i></span></span>
            </button>
          ))}
        </div>
        <div className="page-carousel-footer"><span>DRAG TO EXPLORE</span><span className="page-carousel-progress"><i style={{ transform: `scaleX(${(activePage + 1) / pages.length})` }} /></span><span>SELECT A PAGE TO ENTER </span></div>
      </section>

      <section className="intro-section page-frame" id="blackbox-intro">
        <div className="section-index">01 <span>—</span> THE IDEA</div>
        <div className="intro-content">
          <p className="eyebrow eyebrow-muted">IMPACTX PROOF / POWERED BY BLACK BOX</p>
          <h2>Decisions are<br /><span>the evidence.</span></h2>
          <div className="intro-copy"><p>ImpactX Proof puts early-career builders inside realistic B2B SaaS crises. Make the call, record your reasoning, and let human reviewers assess the evidence.</p><Link className="text-link" to="/proof/6-line-decision-log">Explore the decision log </Link></div>
        </div>
        <div className="intro-rule"><span>15-MIN CRISIS SIM</span><span>48-HR BLACK BOX</span><span>RANKED SCORECARDS</span></div>
      </section>
      <section className="process-section page-frame">
        <div className="process-heading"><p className="eyebrow eyebrow-muted">THE PROOF PROCESS</p><h2>Think fast.<br /><span>Show the work.</span></h2></div>
        <div className="process-steps">
          <article><span className="step-number">01</span><h3>Enter the sim</h3><p>Read a fictional crisis and its constraints. Start your 15-minute decision window.</p></article>
          <article><span className="step-number">02</span><h3>Log the decision</h3><p>Capture the root cause, trade-offs, customer response and accountable next step.</p></article>
          <article><span className="step-number">03</span><h3>Get reviewed</h3><p>Join the 48-hour challenge for human review and ranked scorecard consideration.</p></article>
        </div>
      </section>
      <section className="chapter-teaser page-frame">
        <div className="chapter-teaser-mark">01</div>
        <div><p className="eyebrow">EVERY CHAPTER STARTS SOMEWHERE</p><h2>Before the BlackBox,<br />there was <span>Chapter 1.</span></h2></div>
        <Link className="button button-ghost" to="/chapter-1">Open the archive </Link>
      </section>
      <section className="impact-home-section page-frame" id="impact-stories">
        <div className="section-index">04 <span>—</span> WORK IN THE WORLD</div>
        <div className="impact-home-content">
          <div><p className="eyebrow eyebrow-muted">STUDENT WORK, WITH PERMISSION</p><h2>People behind<br /><span>the proof.</span></h2></div>
          <div className="impact-home-copy"><p>Read selected student reflections and experiences from the ImpactX community.</p><Link className="text-link" to="/stories">Explore Impact Stories </Link></div>
        </div>
      </section>

    </div>
  )
}
