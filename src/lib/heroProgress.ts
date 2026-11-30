/** Hero scroll progress, kept outside React so scrubbing never triggers a re-render. */
type Listener = (p: number) => void
let value = 0
const listeners = new Set<Listener>()

export const heroProgress = {
  get: () => value,
  set(p: number) {
    value = p
    listeners.forEach((fn) => fn(p))
  },
  subscribe(fn: Listener) {
    listeners.add(fn)
    fn(value)
    return () => {
      listeners.delete(fn)
    }
  },
}
