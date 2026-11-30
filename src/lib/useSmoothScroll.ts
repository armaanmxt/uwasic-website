import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

gsap.registerPlugin(ScrollTrigger)

/**
 * Lenis drives the real document scroll and GSAP's ticker drives Lenis, so
 * there is one clock. In-page links go through here too: long jumps are
 * instant, because a smooth one would fast-forward the whole hero.
 */
export function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    const lenis = enabled ? new Lenis() : null
    const tick = (t: number) => lenis?.raf(t * 1000)
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
    }

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]')
      const target = link && document.getElementById(link.hash.slice(1))
      if (!target) return
      e.preventDefault()
      history.pushState(null, '', link.hash)
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0
      const distance = target.getBoundingClientRect().top - margin
      const y = window.scrollY + distance
      const smooth = lenis && Math.abs(distance) <= window.innerHeight * 3
      // stop + start makes Lenis re-read the real scroll position. Without it,
      // a native scroll (scrollbar, jump) can leave it aiming from a stale one.
      lenis?.stop()
      lenis?.start()
      if (smooth) lenis.scrollTo(y)
      else window.scrollTo({ top: y, behavior: 'instant' })
      target.tabIndex = -1
      target.focus({ preventScroll: true })
    }
    document.addEventListener('click', onClick)

    return () => {
      document.removeEventListener('click', onClick)
      gsap.ticker.remove(tick)
      lenis?.destroy()
    }
  }, [enabled])
}
