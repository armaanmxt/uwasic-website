import { Box, Sheet, Wire } from './parts'

const DIG = '#CDF5CD'
const DAC = '#FFF9C8'
const RES = '#FF5A4F'
const SENSE = '#D6E4FB'
const ADC = '#DCDDF7'

const COLS = [152, 216, 280]
const ROWS = [86, 134, 182]

/**
 * From the sub-group descriptions in UW-ASIC/Matrix-Vector-Multiplier
 * (analog/README.md, digital/README.md). Three rows and columns stand for n and m.
 */
export function MvmDiagram() {
  return (
    <Sheet label="Analog matrix-vector multiplier block diagram. Digital control drives DACs that set one voltage per column. Programmable resistors at each crossing hold the matrix and turn those voltages into currents that sum along each row. A transimpedance amplifier and an ADC read each row back to digital control.">
      <Box at={[4, 14, 92, 222]} color={DIG} label={'I2C\nand\ncontrol'} size={14} />
      {COLS.map((x) => <Box key={x} at={[x - 25, 14, 50, 34]} color={DAC} label="DAC" size={13} />)}

      <g fill="none" stroke="var(--color-text)" strokeOpacity={0.45} strokeWidth={1.3}>
        {COLS.map((x) => <path key={x} d={`M${x} 48V${ROWS[2] + 8}`} />)}
        {ROWS.map((y) => <path key={y} d={`M${COLS[0] - 10} ${y + 24}H318`} />)}
      </g>
      {ROWS.flatMap((y) => COLS.map((x) => (
        <g key={`${x},${y}`}>
          <path d={`M${x} ${y}h30v24`} fill="none" stroke="var(--color-text)" strokeOpacity={0.45} strokeWidth={1.3} />
          <rect x={x + 9} y={y - 5} width={17} height={10} fill="var(--color-panel)" stroke={RES} />
          <path d={`M${x + 8} ${y + 9}L${x + 27} ${y - 10}`} stroke={RES} strokeWidth={1.2} />
          <circle cx={x} cy={y} r={2} fill="var(--color-text)" />
          <circle cx={x + 30} cy={y + 24} r={2} fill="var(--color-text)" />
        </g>
      )))}

      {ROWS.map((y) => (
        <g key={y}>
          <Wire d={`M310 ${y + 24}H334`} />
          <Box at={[336, y + 8, 46, 32]} color={SENSE} label="TIA" size={13} />
          <Wire d={`M382 ${y + 24}H402`} />
          <Box at={[404, y + 8, 46, 32]} color={ADC} label="ADC" size={13} />
          <path d={`M450 ${y + 24}H466`} fill="none" stroke="var(--color-text)" strokeOpacity={0.55} strokeWidth={1.4} />
        </g>
      ))}
      <Wire d="M96 31H125" />
      <path d="M177 31H191M241 31H255" stroke="var(--color-text)" strokeOpacity={0.55} strokeWidth={1.4} />
      <Wire d="M466 110V234H98" />
    </Sheet>
  )
}
