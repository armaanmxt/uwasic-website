/**
 * Off-chip parts and their connections, from the block diagram. Units are
 * micrometres, relative to the chip centre; x right, z towards the viewer.
 * Trace points always run chip to part. `flow` is the signal direction.
 */
export interface Trace {
  block: string
  flow: 'in' | 'out' | 'both'
  lines: number
  points: [x: number, z: number][]
}

export interface BoardPart {
  id: string
  /** Read by screen readers only. Nothing is labelled on screen. */
  label: string
  connection: string
  traces: Trace[]
}

export const BOARD = { width: 44000, depth: 26000, top: -250, thickness: 1600 }

export const BOARD_PARTS: BoardPart[] = [
  {
    id: 'sensor', label: 'Image Sensor', connection: 'Pixel data in, configured over I2C',
    traces: [
      { block: 'pixel', flow: 'in', lines: 6, points: [[-2050, -600], [-9000, -600]] },
      { block: 'i2c', flow: 'out', lines: 2, points: [[-2050, 600], [-6900, 600], [-8500, 2200], [-9000, 2200]] },
    ],
  },
  {
    id: 'screen', label: 'Screen', connection: 'Driven by the Display block',
    traces: [{ block: 'display', flow: 'out', lines: 6, points: [[0, -2050], [0, -9600], [1000, -10600], [1000, -12300]] }],
  },
  {
    id: 'psram', label: 'PSRAM', connection: 'To the External Memory Controller',
    traces: [{ block: 'emc', flow: 'both', lines: 4, points: [[2050, -1350], [3650, -1350], [8000, -5700], [8500, -5700]] }],
  },
  {
    id: 'flash', label: 'SPI Flash', connection: 'To the External Memory Controller',
    traces: [{ block: 'emc', flow: 'in', lines: 4, points: [[2050, -300], [3800, -300], [5000, -1500], [9000, -1500]] }],
  },
  {
    id: 'sdcard', label: 'SD Card', connection: 'To the SD interface',
    traces: [{ block: 'sd', flow: 'both', lines: 4, points: [[2050, 700], [6100, 700], [9600, 4200], [10600, 4200]] }],
  },
  {
    id: 'osc', label: 'Oscillator', connection: 'To Clocking and Reset',
    traces: [{ block: 'clk', flow: 'in', lines: 1, points: [[2050, 1500], [7000, 6450], [7000, 8700]] }],
  },
  {
    id: 'buttons', label: 'Buttons + Thumbwheel', connection: 'To GPIO Control',
    traces: [{ block: 'gpio', flow: 'both', lines: 5, points: [[0, 2050], [0, 9600]] }],
  },
  {
    id: 'debug', label: 'Debug header', connection: 'PC link to Boot + Debug',
    traces: [{ block: 'debug', flow: 'both', lines: 4, points: [[-2050, 1450], [-4450, 1450], [-12500, 9500]] }],
  },
]
