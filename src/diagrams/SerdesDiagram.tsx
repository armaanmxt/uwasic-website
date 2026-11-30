import { Box, Sheet, Wire } from './parts'

const TX = '#F7D8DC'
const RX = '#D6E4FB'
const CK = '#FFF9C8'
const OFF = '#C9CED6'

/** PAM4 symbols as they might leave the driver: each step is one of four levels. */
const SYMBOLS = [0, 3, 1, 2, 0, 2, 3, 1, 3, 0]
const trace = SYMBOLS.map((s, i) => `${i ? 'L' : 'M'}${306 + i * 8.4} ${142 - s * 12}h8.4`).join('')

/** From the Transmitter, Receiver and Clocking pages in UW-ASIC/PAM4SerDes. */
export function SerdesDiagram() {
  return (
    <Sheet label="PAM4 SerDes block diagram. Transmit: PRBS source, 32 to 1 serializer, three-tap equalizer, PAM4 driver, channel. Receive: front end with CTLE and VGA, slicers with DFE, decoder, 1 to 32 deserializer. A 14 GHz PLL clocks the transmitter. Clock recovery follows the received signal and clocks the slicers.">
      <Box at={[4, 14, 72, 52]} color={TX} label={'PRBS\nsource'} size={13} />
      <Box at={[98, 14, 84, 52]} color={TX} label={'Serializer\n32:1'} size={13} />
      <Box at={[204, 14, 68, 52]} color={TX} label={'FFE\n3 taps'} size={13} />
      <Box at={[294, 14, 84, 52]} color={TX} label={'PAM4\ndriver'} size={13} />
      <Box at={[404, 14, 72, 222]} color={OFF} label="Channel" size={13} dashed />

      <Box at={[98, 100, 84, 46]} color={CK} label={'TX PLL\n14 GHz'} size={13} />
      <Box at={[204, 100, 74, 46]} color={CK} label={'Clock\nrecovery'} size={13} />
      {[0, 1, 2, 3].map((l) => <path key={l} d={`M300 ${142 - l * 12}H392`} stroke="var(--color-line-strong)" strokeWidth={0.8} strokeDasharray="2 3" />)}
      <path d={trace} fill="none" stroke="var(--color-brand-text)" strokeWidth={1.8} />

      <Box at={[294, 184, 84, 52]} color={RX} label={'CTLE\n+ VGA'} size={13} />
      <Box at={[204, 184, 68, 52]} color={RX} label={'Slicers\n+ DFE'} size={13} />
      <Box at={[112, 184, 70, 52]} color={RX} label="Decoder" size={13} />
      <Box at={[4, 184, 86, 52]} color={RX} label={'Deserializer\n1:32'} size={13} />

      <Wire d="M76 40H96" />
      <Wire d="M182 40H202" />
      <Wire d="M272 40H292" />
      <Wire d="M378 40H402" />
      <Wire d="M140 100V68" />
      <Wire d="M404 210H380" />
      <Wire d="M294 210H274" />
      <Wire d="M204 210H184" />
      <Wire d="M112 210H92" />
      <Wire d="M300 184V165H262V148" />
      <Wire d="M222 146V182" />
    </Sheet>
  )
}
