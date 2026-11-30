import { LOGO_BOX, LOGO_GLYPHS } from '../data/logo'

const { x, y, w, h } = LOGO_BOX

/** The UWASIC wordmark. */
export function Logo({ height = 24 }: { height?: number }) {
  return (
    <svg height={height} width={(height * w) / h} viewBox={`${x} ${y} ${w} ${h}`} role="img" aria-label="UWASIC">
      {LOGO_GLYPHS.map((g) => <path key={g.d} d={g.d} fill={g.red ? 'var(--color-brand)' : '#fff'} />)}
    </svg>
  )
}
