import { Box, Sheet, Wire } from './parts'

const OFF = '#C9CED6'
const CTRL = '#F7D8DC'
const BUS = '#E6F6E4'
const CORE = '#DCDDF7'
const MEM = '#C8BFA0'

const STAGES = ['Deserializer', 'Request queue', 'AES + SHA FSMs', 'Bus arbiter', 'Completion queue', 'Serializer']
const y = (i: number) => 36 + i * 33

/**
 * From control_top.v, interconnect.v and project.v in UW-ASIC/Crypto-Digital-Top.
 * SHA-256 is dashed because that top level has it commented out.
 */
export function CryptoDiagram() {
  return (
    <Sheet label="Cryptographic accelerator block diagram. A host sends commands over SPI to the control block: deserializer, request queue, AES and SHA state machines, bus arbiter, completion queue and serializer. A shared data bus connects control, AES, SHA-256 and the memory interface, which talks to external QSPI memory. An ack bus reports back to the state machines. SHA-256 is not connected in the latest top level.">
      <Box at={[2, 92, 52, 66]} color={OFF} label={'Host\nSPI'} size={13} />
      <Box at={[78, 8, 148, 234]} color={CTRL} label="Control" group />
      {STAGES.map((s, i) => <Box key={s} at={[88, y(i), 128, 27]} color={CTRL} label={s} size={13} />)}

      <Box at={[256, 8, 42, 176]} color={BUS} label={'Data\nbus'} size={13} />
      <Box at={[256, 208, 162, 34]} color={BUS} label="Ack bus" size={13} />

      <Box at={[324, 8, 76, 46]} color={CORE} label="AES" size={13} />
      <Box at={[324, 72, 76, 46]} color={CORE} label="SHA-256" size={13} dashed />
      <Box at={[324, 136, 76, 48]} color={MEM} label={'Memory\ninterface'} size={13} />
      <Box at={[430, 136, 48, 48]} color={OFF} label={'QSPI\nmem'} size={13} />

      <Wire d={`M28 92V${y(0) + 13}H86`} />
      <Wire d={`M88 ${y(5) + 13}H28V160`} />
      <Wire d={`M216 ${y(3) + 13}H254`} />
      <Wire d="M300 31H322" both />
      <Wire d="M300 95H322" both />
      <Wire d="M300 160H322" both />
      <Wire d="M402 160H428" both />
      <path d="M400 31H412M400 95H412M400 172H412" fill="none" stroke="var(--color-text)" strokeOpacity={0.55} strokeWidth={1.4} />
      <Wire d="M412 31V206" />
      <Wire d={`M256 225H238V${y(2) + 13}H218`} />
    </Sheet>
  )
}
