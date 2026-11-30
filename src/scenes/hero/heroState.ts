/** Per-frame values shared by the hero scene parts. Written by the rig only. */
export const heroState = {
  /** Damped scroll progress. */
  p: 0,
  dist: 1,
  hovered: null as string | null,
  /** Block to highlight and label: hover wins over the scroll tour. */
  active: null as string | null,
}
