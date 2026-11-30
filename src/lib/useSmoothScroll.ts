import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

gsap.registerPlugin(ScrollTrigger)

/** Scroll position where the pinned intro lets go, or -1 if there is no intro. */
function introEnd() {
  const intro = document.querySelector<HTMLElement>('[data-intro]')
  return intro ? intro.offsetTop + intro.offsetHeight - window.innerHeight : -1
}

/**
 * Smooth scrolling inside the pinned intro, plain browser scrolling after it.
 *
 * In the intro, Lenis drives the real document scroll and GSAP's ticker drives
 * Lenis, so there is one clock. Past the intro Lenis is destroyed, not paused:
 * its wheel listener would otherwise keep the browser from scrolling natively.
 *
 * In-page links go through here too. Long jumps are instant, because a smooth
 * one would fast-forward the whole intro, and so is every jump after it.
 */
export function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    let lenis: Lenis | null = null
    const inIntro = () => window.scrollY < introEnd()

    const stop = () => {
      lenis?.destroy()
      lenis = null
    }
    const start = () => {
      lenis = new Lenis({
        virtualScroll: ({ event }) => {
          // A new wheel movement past the end: drop the glide and hand over.
          if (!inIntro()) {
            stop()
            return false
          }
          // A wheel gesture that began natively below cannot be cancelled on its
          // way up into the intro. Smoothing it as well would scroll twice.
          return event.type.startsWith('touch') || event.cancelable
        },
      })
      lenis.on('scroll', ScrollTrigger.update)
    }
    // A glide that carries past the end finishes by itself before Lenis goes.
    const sync = () => {
      if (inIntro()) {
        if (!lenis) start()
      } else if (lenis && lenis.isScrolling !== 'smooth') stop()
    }

    const tick = (t: number) => lenis?.raf(t * 1000)
    if (enabled) {
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      window.addEventListener('scroll', sync, { passive: true })
      window.addEventListener('scrollend', sync, { passive: true })
      window.addEventListener('resize', sync)
      sync()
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
      // stop + start makes Lenis re-read the real scroll position. Without it,
      // a native scroll (scrollbar, jump) can leave it aiming from a stale one.
      lenis?.stop()
      lenis?.start()
      if (lenis && inIntro() && Math.abs(distance) <= window.innerHeight * 3) lenis.scrollTo(y)
      else window.scrollTo({ top: y, behavior: 'instant' })
      target.tabIndex = -1
      target.focus({ preventScroll: true })
    }
    document.addEventListener('click', onClick)

    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('scroll', sync)
      window.removeEventListener('scrollend', sync)
      window.removeEventListener('resize', sync)
      gsap.ticker.remove(tick)
      stop()
    }
  }, [enabled])
}
