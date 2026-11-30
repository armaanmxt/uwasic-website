import type { ReactNode } from 'react'

/** Drawn on a 480 x 250 sheet, so text stays readable on a phone-width card. */
export function Sheet({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 480 250" role="img" aria-label={label} className="absolute inset-0 h-full w-full p-1 md:p-5">
      <defs>
        <marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0.8 7.2 4 0 7.2z" fill="var(--color-text)" />
        </marker>
      </defs>
      {children}
    </svg>
  )
}

interface BoxProps {
  at: [x: number, y: number, w: number, h: number]
  color: string
  label?: string
  /** A unit that holds other boxes: fainter, with its label along the top. */
  group?: boolean
  dashed?: boolean
  size?: number
}

export function Box({ at: [x, y, w, h], color, label, group, dashed, size = 14 }: BoxProps) {
  const lines = label?.split('\n') ?? []
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={color} fillOpacity={group ? 0.07 : 0.16} stroke={color} strokeOpacity={group ? 0.55 : 0.8} strokeDasharray={dashed ? '5 4' : undefined} />
      {lines.map((line, i) => (
        <text
          key={line}
          x={x + w / 2}
          y={group ? y + 18 : y + h / 2 + (i - (lines.length - 1) / 2) * (size + 2)}
          fill={group ? color : 'var(--color-text)'}
          fontSize={size}
          fontWeight={group ? 500 : 400}
          textAnchor="middle"
          dominantBaseline={group ? undefined : 'central'}
        >
          {line}
        </text>
      ))}
    </g>
  )
}

/** A connection. The moving dashes show which way data flows. */
export function Wire({ d, both }: { d: string; both?: boolean }) {
  return (
    <g fill="none">
      <path d={d} stroke="var(--color-text)" strokeOpacity={0.55} strokeWidth={1.4} markerEnd="url(#arrow)" markerStart={both ? 'url(#arrow)' : undefined} />
      {!both && <path d={d} className="wire-flow" stroke="var(--color-brand-text)" strokeWidth={2} strokeDasharray="6 26" />}
    </g>
  )
}
