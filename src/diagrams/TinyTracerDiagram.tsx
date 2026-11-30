import { Box, Sheet, Wire } from './parts'

const IO = '#CDF5CD'
const ACC = '#C8BFA0'
const RTU = '#D6E4FB'
const SRAM = '#FFF9C8'
const EXU = '#F7D8DC'

/** Top-level units and connections, from the block diagram in the TinyTracer docs. */
export function TinyTracerDiagram() {
  return (
    <Sheet label="TinyTracer block diagram. The I/O unit loads the scene into SRAM and starts the Ray Tracing Unit, which reads the scene, sends math to the Execution Unit, and passes samples to the Accumulator. Finished pixels go back out through I/O.">
      <Box at={[6, 34, 100, 84]} color={IO} label="I/O" group />
      <Box at={[16, 66, 80, 38]} color={IO} label="UART" />
      <Box at={[6, 160, 100, 56]} color={ACC} label="Accumulator" />

      <Box at={[140, 34, 168, 206]} color={RTU} label="Ray Tracing Unit" group />
      <Box at={[152, 64, 144, 36]} color={RTU} label="Controller" />
      <Box at={[152, 107, 144, 36]} color={RTU} label="Ray Generator" />
      <Box at={[152, 150, 144, 36]} color={RTU} label="Intersection Unit" />
      <Box at={[152, 193, 144, 36]} color={RTU} label="Shader Core" />

      <Box at={[342, 34, 132, 52]} color={SRAM} label="Scene SRAM" />
      <Box at={[342, 112, 132, 128]} color={EXU} label="Execution Unit" group />
      <Box at={[352, 138, 112, 26]} color={EXU} label="Decode" />
      <Box at={[352, 170, 44, 28]} color={EXU} label="ALU" />
      <Box at={[401, 170, 63, 28]} color={EXU} label="CORDIC" />
      <Box at={[352, 204, 112, 28]} color={EXU} label="Multiplier" />

      <Wire d="M56 34V14H408V32" />
      <Wire d="M106 82H138" />
      <Wire d="M342 64H310" />
      <Wire d="M308 178H340" both />
      <Wire d="M140 188H108" />
      <Wire d="M56 160V120" />
    </Sheet>
  )
}
