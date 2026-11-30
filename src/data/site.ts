/** Site-wide links. A null href renders as a visible TODO tag instead of a dead link. */
export const DISCORD_URL = 'https://discord.gg/rnfTvG9ckY'
export const ONBOARDING_URL = 'https://docs.uwasic.com/s/onboarding'

// TODO: real team email
export const CONTACT_EMAIL: string | null = null

export const SOCIALS: { label: string; href: string | null }[] = [
  { label: 'GitHub', href: 'https://github.com/UW-ASIC' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/uwasic/posts/?feedView=all' },
  { label: 'Discord', href: DISCORD_URL },
]

export const NAV = [
  { label: 'Projects', href: '#projects' },
  { label: 'Teams', href: '#teams' },
  { label: 'Why join', href: '#why' },
]

/** Logos are white on transparent, in public/sponsors. Width is the display width in px. */
export const SPONSORS = [
  { name: 'University of Waterloo', file: 'waterloo.png', w: 398, h: 91, width: 190 },
  { name: 'WEEF, the Waterloo Engineering Endowment Foundation', file: 'weef.png', w: 252, h: 129, width: 126 },
  { name: 'IEEE Solid-State Circuits Society', file: 'ieee-sscs.png', w: 420, h: 115, width: 190 },
  { name: 'IEEE', file: 'ieee.png', w: 304, h: 90, width: 146 },
]
