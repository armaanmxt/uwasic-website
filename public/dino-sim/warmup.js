// Runs the same simulator off the main thread until one full screen has been
// drawn, then returns its state. The page resumes from there, so every view
// starts from a complete picture instead of a black one.
importScripts('sim.js')

// The simulator uploads its geometry through these. Nothing is drawn here.
self.TextureFormats = new Proxy({}, { get: () => ({ chn: 4, CpuArray: Float32Array }) })
self.glsl = () => ({ size: [0, 0] })

const pixels = new Uint8Array(W * H * 4)

class Warmup extends VGASimulator {
  sync_row() {
    const y = this.ray[1]
    if (y >= 0 && y < H) pixels.set(this.screen_row, y * W * 4)
  }
}

onmessage = async ({ data: netlist }) => {
  const sim = await Warmup.init.call(Warmup, self.glsl).then((s) => Object.setPrototypeOf(s, Warmup.prototype))
  // Geometry is only for drawing, so skip it.
  sim.load_circuit({ ...netlist, wire_rects: [], wire_infos: [] })
  // The first screen starts mid-way through reset, so draw two and keep the second.
  let wraps = 0
  let previous = sim.ray[1]
  while (wraps < 2) {
    sim.step(null)
    const y = sim.ray[1]
    if (y < previous) wraps++
    previous = y
  }
  const memory = sim.main.memory.buffer.slice(0)
  postMessage({ memory, pixels, row: sim.screen_row, ray: sim.ray, tick: sim.tick }, [memory, pixels.buffer])
}
