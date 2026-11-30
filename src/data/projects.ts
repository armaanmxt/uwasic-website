/**
 * Cards appear in this order: in-progress projects first, then earlier-stage
 * or unconfirmed ones, then finished ones. `href: null` renders a visible TODO tag.
 */
export interface Project {
  id: string
  name: string
  subtitle: string
  status: string | null
  description: string
  readout: string
  accent: string
  links: { label: string; href: string | null }[]
  /** A page in public/ shown on the card. Runs only once the card is near the viewport. */
  embed?: string
  /** Still shown instead of the embed for reduced motion or no WebGL. */
  poster?: string
}

export const PROJECTS: Project[] = [
  {
    id: 'tinytracer',
    name: 'TinyTracer',
    subtitle: 'Ray tracer ASIC',
    status: 'In Progress · targeting Tiny Tapeout',
    description:
      'Takes a 3D scene over UART, traces it one pixel at a time and streams the image back. An ALU, a multiplier and a CORDIC unit do the math in 16-bit fixed point.',
    readout: '32 samples/px · 8 bounces',
    accent: '#D6E4FB',
    links: [{ label: 'Source', href: 'https://github.com/UW-ASIC/TinyTracer' }],
  },
  {
    id: 'ethernet',
    name: '10G Ethernet PCS',
    subtitle: 'The physical layer of our 10G Ethernet parser',
    status: 'In Progress',
    description:
      'The physical coding sublayer for a 10G Ethernet design. On the receive side, a gearbox, block sync, descrambler and 64b/66b decoder recover the data before frame and IP parsing begin.',
    readout: '10 Gb/s target · 64b/66b',
    accent: '#DDF5F1',
    links: [{ label: 'Source', href: 'https://github.com/UW-ASIC/10G-Ethernet-Parser' }],
  },
  {
    id: 'pam4',
    name: 'PAM4 SerDes',
    subtitle: 'A serial link with two bits per symbol',
    status: 'In Progress · behavioral simulation',
    description:
      'An open-source transmitter and receiver that signal on four voltage levels. Every block has a Verilog-A model, and the full link ran with 0 bit errors in 22 simulated 64-bit words. Two blocks are still ideal placeholders, and transistor sizing comes next.',
    readout: '56 Gb/s target · 28 GBd · ASAP7',
    accent: '#F7D8DC',
    links: [{ label: 'Source', href: 'https://github.com/UW-ASIC/PAM4SerDes' }],
  },
  {
    id: 'camera',
    name: 'Camera ASIC',
    subtitle: 'A digital camera, from scratch',
    status: 'In Progress',
    description:
      'A chip design for a handheld camera. It takes raw pixels from an image sensor, reconstructs the color, drives a live preview, and moves the full frame to memory when you take a shot.',
    readout: '11 blocks, 1 planned · RISC-V core',
    accent: '#FF5A4F',
    links: [
      { label: 'See it in the intro', href: '#camera' },
      { label: 'Source', href: null },
    ],
  },
  {
    id: 'mvm',
    name: 'Matrix-Vector Multiplier',
    subtitle: 'Multiplying a matrix with currents',
    status: 'Design studies · targeting Tiny Tapeout',
    description:
      'DACs turn the input vector into voltages, programmable resistors hold the matrix, and the currents add up on their own along each row. Transimpedance amplifiers and ADCs read the answer back. Schematics so far include an 8-bit segmented DAC, a current multiplier and a bit cell.',
    readout: 'SKY130 · analog core, digital control',
    accent: '#FFF9C8',
    links: [{ label: 'Source', href: 'https://github.com/UW-ASIC/Matrix-Vector-Multiplier' }],
  },
  {
    id: 'dino',
    name: 'Dino Game',
    subtitle: 'A browser classic, in silicon',
    status: 'Verified on silicon · Tiny Tapeout',
    description:
      'A Chrome-dino-style runner built in hardware and taped out on runs ttihp25a and ttsky25a. In our spring 2026 bring-up, the SKY25a chip drove VGA video, kept score, switched between day and night, and played itself.',
    readout: '2 tiles · 25.175 MHz',
    accent: '#CDF5CD',
    links: [
      { label: 'IHP 25a', href: 'https://tinytapeout.com/runs/ttihp25a/tt_um_uwasic_dinogame' },
      { label: 'SKY 25a', href: 'https://tinytapeout.com/chips/ttsky25a/tt_um_uwasic_dinogame' },
      { label: 'Source', href: 'https://github.com/UW-ASIC/Dino' },
    ],
    embed: 'dino-sim/index.html',
    poster: 'dino.webp',
  },
]
