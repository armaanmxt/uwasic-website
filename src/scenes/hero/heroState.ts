/** Per-frame values shared by the hero scene parts. Written by the rig only. */
export const heroState = {
  /** Damped scroll progress. */
  p: 0,
  dist: 1,
  hovered: null as string | null,
  /** Block to highlight and label: the hovered one. */
  active: null as string | null,
}
