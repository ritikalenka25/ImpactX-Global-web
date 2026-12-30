import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router'

// Restore the visitor's position on back/forward, including lazy-loaded routes.
export default function ScrollDirector() {
  const location = useLocation()
  const navigation = useNavigationType()
  const positions = useRef(new Map<string, number>())
  const currentKey = useRef(location.key)

  useLayoutEffect(() => {
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    const record = () => positions.current.set(currentKey.current, window.scrollY)
    window.addEventListener('scroll', record, {passive:true})
    return () => { history.scrollRestoration = previous; window.removeEventListener('scroll', record) }
  }, [])

  useLayoutEffect(() => {
    currentKey.current = location.key
    let frame = 0, attempts = 0
    const saved = navigation === 'POP' ? positions.current.get(location.key) : undefined
    const hash = location.hash
    const restore = () => {
      const anchor = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
      if (saved !== undefined) {
        const max = document.documentElement.scrollHeight - window.innerHeight
        if (max + 2 < saved && attempts++ < 90) { frame = requestAnimationFrame(restore); return }
        window.scrollTo({top:saved,left:0,behavior:'instant'})
      } else if (anchor) {
        anchor.scrollIntoView({behavior:'instant'})
      } else if (hash && attempts++ < 90) {
        frame = requestAnimationFrame(restore)
      } else {
        window.scrollTo({top:0,left:0,behavior:'instant'})
      }
    }
    restore()
    return () => cancelAnimationFrame(frame)
  }, [location.key, location.hash, navigation])
  return null
}
