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
    summary: 'Describe hardware in RTL, prove it works, and push it through the flow to a finished layout.',
    work: [
      'Write RTL for datapaths, controllers and interfaces',
      'Verify designs with cocotb testbenches',
      'Run synthesis, place and route',
      'Prepare and submit Tiny Tapeout tiles',
    ],
    tools: ['SystemVerilog', 'cocotb', 'Verilator', 'OpenLane', 'Tiny Tapeout flow'],
    accent: '#FF5A4F',
  },
  {
    id: 'analog',
    name: 'Analog',
    summary: 'Design circuits at the transistor level, simulate them, and draw the layout.',
    work: [
      'Choose topologies and size transistors',
      'Simulate device models and amplifiers',
      'Draw layout in SKY130',
      'Check that the layout matches the schematic',
    ],
    tools: ['Xschem', 'ngspice', 'LTspice', 'Magic', 'KLayout', 'SKY130 PDK'],
    accent: '#C8BFA0',
  },
]
