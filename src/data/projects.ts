/** Add a project by appending an entry. `href: null` renders a visible TODO tag. */
export interface Project {
  id: string
  name: string
  subtitle: string
  status: string | null
  description: string
  readout: string
  accent: string
  links: { label: string; href: string | null }[]
  /** What the step 4 3D asset will show. */
  asset: string
}

export const PROJECTS: Project[] = [
  {
    id: 'camera',
    name: 'Camera SoC',
    subtitle: 'A digital camera, from scratch',
    status: 'In Progress',
    description:
      'The goal is a handheld camera with a live preview, a capture button and saved photos. Our chip takes raw pixels from an image sensor, reconstructs the color, drives the screen, and moves the full frame to memory when you take a shot.',
    readout: '11 blocks, 1 planned · RISC-V core',
    accent: '#FF5A4F',
    links: [
      { label: 'See it in the intro', href: '#camera' },
      { label: 'Source', href: null },
    ],
    asset: 'mini camera model',
  },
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
    asset: 'chip, rays and a reflective sphere',
  },
  {
    id: 'ethernet',
    name: '10G Ethernet PCS',
    subtitle: 'The physical layer of our 10G Ethernet parser',
    status: null, // TODO
    description:
      'The physical coding sublayer for a 10G Ethernet design. On the receive side, a gearbox, block sync, descrambler and 64b/66b decoder recover the data before frame and IP parsing begin.',
    readout: '10 Gb/s target · 64b/66b',
    accent: '#DDF5F1',
    links: [{ label: 'Source', href: 'https://github.com/UW-ASIC/10G-Ethernet-Parser' }],
    asset: 'connector streaming bits into a chip',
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
    asset: 'voxel dino on a tiny screen',
  },
  {
    id: 'opamp',
    name: 'Two-stage op-amp',
    subtitle: 'From our shared analog library',
    status: 'Onboarding / In Progress',
    description:
      'A Miller-compensated amplifier in SKY130. Scripts generate sized variants from a target bandwidth, slew rate and load, and members work on it in Xschem, ngspice, Magic and KLayout.',
    readout: 'SKY130 · 1.8 V · 10 MHz GBW target',
    accent: '#C8BFA0',
    links: [{ label: 'Source', href: 'https://github.com/UW-ASIC/AnalogLibrary' }],
    asset: 'op-amp symbol extruding into a layout',
  },
]
