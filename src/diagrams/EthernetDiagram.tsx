import { Box, Sheet, Wire } from './parts'

const OUT = '#C9CED6'
const RX = '#DDF5F1'
const TX = '#DCDDF7'
const SYNC = '#FFF9C8'

/** The PCS datapaths, from the module ports in UW-ASIC/10G-Ethernet-Parser (RTL/PCS). */
export function EthernetDiagram() {
  return (
    <Sheet label="10GBASE-R PCS block diagram. Receive: SerDes, gearbox, descrambler, decoder, MAC, with block sync telling the gearbox when to slip. Transmit: MAC, encoder, scrambler, gearbox, SerDes.">
      <Box at={[4, 20, 64, 210]} color={OUT} label="SerDes" />
      <Box at={[90, 6, 328, 238]} color="#8b93a8" group dashed />
      <Box at={[440, 20, 38, 210]} color={OUT} label="MAC" />

      <Box at={[102, 34, 80, 48]} color={RX} label="Gearbox" />
      <Box at={[208, 34, 96, 48]} color={RX} label="Descrambler" />
      <Box at={[330, 34, 76, 48]} color={RX} label="Decoder" />
      <Box at={[97, 110, 90, 38]} color={SYNC} label="Block sync" />

      <Box at={[102, 180, 80, 48]} color={TX} label="Gearbox" />
      <Box at={[208, 180, 96, 48]} color={TX} label="Scrambler" />
      <Box at={[330, 180, 76, 48]} color={TX} label="Encoder" />

      <text x={307} y={126} fill="var(--color-text)" fontSize={16} fontWeight={500} textAnchor="middle">10GBASE-R PCS</text>
      <text x={307} y={146} fill="var(--color-muted)" fontSize={13} textAnchor="middle">64-bit words, 66-bit blocks</text>

      <Wire d="M68 58H100" />
      <Wire d="M182 58H206" />
      <Wire d="M304 58H328" />
      <Wire d="M406 58H438" />
      <Wire d="M126 82V108" />
      <Wire d="M158 110V84" />
      <Wire d="M440 204H408" />
      <Wire d="M330 204H306" />
      <Wire d="M208 204H184" />
      <Wire d="M102 204H70" />
    </Sheet>
  )
}
