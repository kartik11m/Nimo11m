import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export default function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)

    // New page mounted → wait for its images/videos to lay themselves
    // out, then recalc every ScrollTrigger start/end/pin position.
    // Without this, triggers created before late-loading media finish
    // sizing get stuck with stale coordinates and pinned sections
    // overlap or jump while the user scrolls.
    const t = setTimeout(() => ScrollTrigger.refresh(), 300)
    return () => clearTimeout(t)
  }, [pathname])

  // One-time global safety net: fonts changing the text metrics of
  // headings (font-size/line-height) after ScrollTrigger's first
  // measurement is another common cause of misaligned pinned sections.
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    if (document.fonts?.ready) document.fonts.ready.then(refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])

  return null
}
