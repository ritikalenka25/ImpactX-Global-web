import { useEffect } from 'react'
import { useLocation } from 'react-router'
import './cinema.css'

const sceneLabels: Record<string,string> = {
  '/':'Chapter 02', '/black-box':'Black Box', '/sim/15-min':'Crisis Simulation',
  '/scorecards':'Scorecards', '/chapter-1':'Chapter 1 Archive', '/stories':'Impact Stories',
  '/proof/6-line-decision-log':'Decision Log', '/proof/black-box-rubric':'Review Rubric',
  '/case-studies/checkout-crisis-teardown':'Crisis Teardown', '/sponsors':'Sponsors',
}

// Motion is progressive enhancement. Content remains visible without JavaScript.
export default function CinematicMotion() {
  const { pathname } = useLocation()

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (preference.matches) return
    const root = document.documentElement
    const seen = new Set<Element>()
    let frame = 0
    let stopped = false
    const reveal = 'data-cinema-reveal'
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.setAttribute(reveal, 'playing')
          observer?.unobserve(entry.target)
        }
      })
    }, { threshold: 0, rootMargin: '0px 0px -7% 0px' }) : null

    const register = () => {
      if (!observer) return
      document.querySelectorAll<HTMLElement>(
        'main section h2, main .stories-grid > *, main .archive-section-label, ' +
        'main .placeholder-card, main .founder-note-card, main .credential-visual, ' +
        'main .challenge-steps, main .pf-panel, main .lane-console'
      ).forEach(element => {
        if (seen.has(element)) return
        seen.add(element)
        // Never hide content already on screen, including anchor destinations.
        const bounds = element.getBoundingClientRect()
        if (bounds.top < window.innerHeight * .93) return
        element.setAttribute(reveal, 'waiting')
        observer.observe(element)
      })
    }

    const paint = () => {
      frame = 0
      if (stopped) return
      const max = root.scrollHeight - window.innerHeight
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      root.style.setProperty('--film-progress', String(progress))
      const hero = document.querySelector<HTMLElement>('.home-hero')
      if (hero) {
        const phase = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / Math.max(hero.offsetHeight, 1)))
        hero.style.setProperty('--scene-travel', String(phase))
      }
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint) }
    // Lazy routes may finish rendering after the location changes.
    const mutations = new MutationObserver(() => { register(); schedule() })
    const main = document.querySelector('main')
    if (main) mutations.observe(main, { childList: true, subtree: true })
    register()
    paint()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      stopped = true
      cancelAnimationFrame(frame)
      observer?.disconnect()
      mutations.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      seen.forEach(element => element.removeAttribute(reveal))
      root.style.removeProperty('--film-progress')
      document.querySelector<HTMLElement>('.home-hero')?.style.removeProperty('--scene-travel')
    }
  }, [pathname])

  return <>
    <div className="film-progress" aria-hidden="true"><i /></div>
    <div key={pathname} className="film-cut" aria-hidden="true">
      <span className="film-cut-label"><i/> IMPACTX / {sceneLabels[pathname] || 'Student Story'}</span>
    </div>
  </>
}

export function HeroFilmOverlay() {
  return <div className="hero-film-overlay" aria-hidden="true">
    <svg viewBox="0 0 600 480" fill="none" preserveAspectRatio="xMidYMid meet">
      <g className="film-registration" stroke="currentColor" strokeWidth="1">
        <path d="M28 68V28h40 M532 28h40v40 M28 412v40h40 M532 452h40v-40" />
        <path d="M292 28h16 M300 20v16 M292 452h16 M300 444v16" />
      </g>
      <g className="film-sweep" stroke="currentColor" strokeWidth="1">
        <path d="M48 340 552 140" />
        <path d="M48 348 552 148" opacity=".25" />
      </g>
    </svg>
  </div>
}
