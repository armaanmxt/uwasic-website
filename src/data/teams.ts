export interface Team {
  id: 'digital' | 'analog'
  name: string
  summary: string
  work: string[]
  tools: string[]
  accent: string
}

export const TEAMS: Team[] = [
  {
    id: 'digital',
    name: 'Digital',
    summary: 'Design and verify digital logic for ASICs and FPGAs.',
    work: [
      'Write RTL for datapaths, controllers and interfaces',
      'Verify designs with cocotb testbenches',
      'Run synthesis, floorplanning, placement and routing',
      'Tape out the ASIC or generate the FPGA bitstream',
    ],
    tools: ['SystemVerilog', 'cocotb', 'Verilator', 'OpenLane'],
    accent: '#FF5A4F',
  },
  {
    id: 'analog',
    name: 'Analog',
    summary: 'Design and simulate analog circuits at the transistor level, then create their physical layouts.',
    work: [
      'Choose topologies and size transistors',
      'Simulate device models and amplifiers',
      'Draw analog layouts in SKY130',
      'Check that the layout matches the schematic',
    ],
    tools: ['Xschem', 'ngspice', 'LTspice', 'Magic', 'KLayout', 'SKY130 PDK'],
    accent: '#C8BFA0',
  },
]
