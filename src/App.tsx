import { Header } from './components/Header'
import { useReducedMotion } from './lib/useMediaQuery'
import { useSmoothScroll } from './lib/useSmoothScroll'
import { Footer } from './sections/Footer'
import { GetInvolved } from './sections/GetInvolved'
import { Hero } from './sections/Hero'
import { Projects } from './sections/Projects'
import { Teams } from './sections/Teams'
import { WhoWeAre } from './sections/WhoWeAre'
import { WhyJoin } from './sections/WhyJoin'

export default function App() {
  useSmoothScroll(!useReducedMotion())
  return (
    <div id="top">
      <a href="#who" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-ink focus:px-4 focus:py-2">
        Skip to content
      </a>
      <Header />
      <main>
        <Hero />
        <WhoWeAre />
        <Projects />
        <Teams />
        <WhyJoin />
        <GetInvolved />
      </main>
      <Footer />
    </div>
  )
}
