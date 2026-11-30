/**
 * Single source of truth for the camera ASIC: colors, labels and die placement.
 *
 * Rects are [x, y, width, height] measured from the block diagram, in diagram
 * pixels from the die's top-left corner. The hero draws 1 px as 1 micrometre.
 */
export const DIE = { width: 659, height: 763 }

/** The hero transistor sits here on the die (inside the ISP). World origin. */
export const DIE_ORIGIN = { x: 329, y: 222 }

export type Rect = [x: number, y: number, w: number, h: number]

export interface SocBlock {
  id: string
  name: string
  color: string
  description: string
  /** Planned blocks draw translucent with a dashed outline. */
  planned: boolean
  rect: Rect
}

const block = (id: string, name: string, color: string, rect: Rect, description: string, planned = false): SocBlock =>
  ({ id, name, color, rect, description, planned })

export const SOC_BLOCKS: SocBlock[] = [
  block('display', 'Display', '#D6E4FB', [36, 37, 591, 105], 'Drives the screen'),
  block('isp', 'ISP', '#DCDDF7', [140, 162, 378, 121], 'Image signal processor: turns raw sensor data into an image'),
  block('pixel', 'Pixel Capture', '#DDF5F1', [46, 162, 75, 121], 'Receives pixel data from the image sensor'),
  block('jpeg', 'JPEG', '#C9CED6', [535, 162, 83, 121], 'Compression engine (planned / stretch goal)', true),
  block('bus', 'Control Bus / DMA / Mem Arbiter', '#E6F6E4', [46, 301, 572, 44], 'Moves data between blocks and memory'),
  block('cpu', 'CPU subsystem', '#FFFFFF', [114, 366, 388, 136], 'RISC-V core, SRAM, interrupts, timers'),
  block('emc', 'External Memory Controller', '#C8BFA0', [519, 366, 98, 136], 'Talks to PSRAM and SPI flash'),
  block('i2c', 'I2C', '#DDF5F1', [46, 366, 48, 233], 'Configures the image sensor'),
  block('gpio', 'GPIO Control', '#CDF5CD', [114, 520, 284, 79], 'Buttons and thumbwheel'),
  block('sd', 'SD interface', '#F7D8DC', [412, 520, 205, 79], 'Saves photos to the SD card'),
  block('debug', 'Boot + Debug', '#FFF9C8', [46, 619, 258, 103], 'Boot and debug link to a PC'),
  block('clk', 'Clocking and Reset', '#9590F0', [344, 619, 273, 103], 'Clock and reset distribution'),
]

/** Block centre and size in world units. */
export function blockWorld({ rect: [x, y, w, h] }: SocBlock) {
  return { x: x + w / 2 - DIE_ORIGIN.x, z: y + h / 2 - DIE_ORIGIN.y, w, h }
}

export const DIE_CENTER = { x: DIE.width / 2 - DIE_ORIGIN.x, z: DIE.height / 2 - DIE_ORIGIN.y }
