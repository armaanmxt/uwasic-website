import type { Team } from './teams'

/**
 * Cards are grouped by team. Within a group they appear in this order:
 * in-progress projects first. `href: null` omits the link.
 */
export interface Project {
  id: string
  /** Which heading the card appears under. */
  team: Team['id']
  name: string
  subtitle: string
  /** Null shows no status line. */
  status: string | null
  description: string
  accent: string
  links: { label: string; href: string | null }[]
  /** A page in public/ shown on the card. Runs only once the card is near the viewport. */
  embed?: string
  /** Still shown instead of the embed for reduced motion or no WebGL. */
  poster?: string
}

export const PROJECTS: Project[] = [
  {
    id: 'pam4',
    team: 'analog',
    name: 'PAM4 SerDes',
    subtitle: 'Four-level serial signaling',
    status: 'In Progress',
    description:
      'An open-source transmitter and receiver that signal on four voltage levels. Every block has a Verilog-A model, and the full link ran with 0 bit errors in 22 simulated 64-bit words. Two blocks are still ideal placeholders, and transistor sizing comes next.',
    accent: '#F7D8DC',
    links: [{ label: 'Source', href: 'https://github.com/UW-ASIC/PAM4SerDes' }],
  },
  {
    id: 'mvm',
    team: 'analog',
    name: 'Matrix-Vector Multiplier',
    subtitle: 'Analog matrix computation',
    status: null,
    description:
      'DACs turn the input vector into voltages, programmable resistors hold the matrix, and the currents add up on their own along each row. Transimpedance amplifiers and ADCs read the answer back. Schematics so far include an 8-bit segmented DAC, a current multiplier and a bit cell.',
    accent: '#FFF9C8',
    links: [{ label: 'Source', href: 'https://github.com/UW-ASIC/Matrix-Vector-Multiplier' }],
  },
  {
    id: 'tinytracer',
    team: 'digital',
    name: 'TinyTracer',
    subtitle: 'Hardware ray tracing',
    status: 'In Progress',
    description:
      'Takes a 3D scene over UART, traces it one pixel at a time and streams the image back. An ALU, a multiplier and a CORDIC unit do the math in 16-bit fixed point.',
    accent: '#D6E4FB',
    links: [{ label: 'Source', href: 'https://github.com/UW-ASIC/TinyTracer' }],
  },
  {
    id: 'ethernet',
    team: 'digital',
    name: '10G Ethernet PCS',
    subtitle: 'Ethernet physical-layer coding',
    status: 'In Progress',
    description:
      'The physical coding sublayer for a 10G Ethernet design. On the receive side, a gearbox, block sync, descrambler and 64b/66b decoder recover the data before frame and IP parsing begin.',
    accent: '#DDF5F1',
    links: [{ label: 'Source', href: 'https://github.com/UW-ASIC/10G-Ethernet-Parser' }],
  },
  {
    id: 'camera',
    team: 'digital',
    name: 'Camera ASIC',
    subtitle: 'Image capture and processing',
    status: 'In Progress',
    description:
      'A chip design for a handheld camera. It takes raw pixels from an image sensor, reconstructs the color, drives a live preview, and moves the full frame to memory when you take a shot.',
    accent: '#FF5A4F',
    links: [
      { label: 'See it in the intro', href: '#camera' },
    ],
  },
  {
    id: 'crypto',
    team: 'digital',
    name: 'Cryptographic Accelerator',
    subtitle: 'AES and SHA-256 in hardware',
    status: null,
    description:
      'Encrypts and hashes data held in external memory. A host queues jobs over SPI, and the AES and SHA-256 cores share one bus with a QSPI memory controller. The latest top level connects AES and memory, with SHA-256 built and tested as its own block.',
    accent: '#DCDDF7',
    links: [
      { label: 'Source', href: 'https://github.com/UW-ASIC/Crypto-Digital-Top' },
      { label: 'Modules', href: 'https://github.com/UW-ASIC/-Cryptographic-Accelerator-Top2' },
    ],
  },
  {
    id: 'dino',
    team: 'digital',
    name: 'Dino Game',
    subtitle: 'VGA game implemented in hardware',
    status: null,
    description:
      'A Chrome-dino-style runner built in hardware and taped out on runs ttihp25a and ttsky25a. In our spring 2026 bring-up, the SKY25a chip drove VGA video, kept score, switched between day and night, and played itself.',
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
