import { SOC_BLOCKS } from '../data/socBlocks'
import { Box, Sheet, Wire } from './parts'

const OFF = '#C9CED6'

/** Compact placement of each on-chip block. Colors and `planned` come from socBlocks.ts. */
const LAYOUT: Record<string, { at: [number, number, number, number]; label: string }> = {
  display: { at: [88, 14, 294, 32], label: 'Display' },
  pixel: { at: [88, 52, 66, 38], label: 'Pixel\ncapture' },
  isp: { at: [160, 52, 160, 38], label: 'ISP' },
  jpeg: { at: [326, 52, 56, 38], label: 'JPEG' },
  bus: { at: [88, 96, 294, 24], label: 'Control bus / DMA / Mem arbiter' },
  i2c: { at: [88, 126, 44, 38], label: 'I2C' },
  cpu: { at: [138, 126, 164, 38], label: 'CPU subsystem' },
  emc: { at: [308, 126, 74, 38], label: 'External\nmemory' },
  gpio: { at: [88, 170, 154, 30], label: 'GPIO control' },
  sd: { at: [248, 170, 134, 30], label: 'SD interface' },
  debug: { at: [88, 206, 134, 30], label: 'Boot + debug' },
  clk: { at: [228, 206, 154, 30], label: 'Clocking and reset' },
}

/** On-chip blocks and off-chip connections, from the camera block diagram. */
export function CameraDiagram() {
  return (
    <Sheet label="Camera ASIC block diagram. Pixel data comes from the image sensor into Pixel Capture, and I2C configures the sensor. Display drives the screen. External memory connects to PSRAM and SPI flash, the SD interface to an SD card, GPIO to buttons and a thumbwheel, boot and debug to a PC, and an oscillator feeds clocking and reset. JPEG is planned.">
      <Box at={[82, 8, 306, 234]} color="#8b93a8" group />
      {SOC_BLOCKS.map((b) => <Box key={b.id} {...LAYOUT[b.id]} color={b.color} dashed={b.planned} size={13} />)}

      <Box at={[2, 14, 60, 32]} color={OFF} label="Screen" size={13} />
      <Box at={[2, 52, 60, 38]} color={OFF} label="Sensor" size={13} />
      <Box at={[2, 170, 60, 30]} color={OFF} label="Buttons" size={13} />
      <Box at={[2, 206, 60, 30]} color={OFF} label="PC" size={13} />
      <Box at={[408, 112, 70, 26]} color={OFF} label="PSRAM" size={13} />
      <Box at={[408, 144, 70, 26]} color={OFF} label="SPI flash" size={13} />
      <Box at={[408, 176, 70, 26]} color={OFF} label="SD card" size={13} />
      <Box at={[408, 208, 70, 26]} color={OFF} label="Oscillator" size={13} />

      <Wire d="M88 30H64" />
      <Wire d="M62 71H86" />
      <Wire d="M88 145H32V92" />
      <Wire d="M64 185H86" both />
      <Wire d="M64 221H86" both />
      <Wire d="M384 132H406" both />
      <Wire d="M408 157H384" />
      <Wire d="M384 188H406" both />
      <Wire d="M408 221H384" />
    </Sheet>
  )
}
