import type { IconType } from 'react-icons'
import { degreePath, runePath } from './seal-geometry'

const RUNE_COUNT = 18
const DEGREES = degreePath(72, 6, 45.2, 48.4)

interface SealProps {
  icon: IconType
  /** Where the ring of runes starts, so that two neighbors are not equal. */
  seed?: number
  isSmall?: boolean
}

/** The medallion of the app: a brass rim, an obsidian plate with runes, and an icon. */
export default function Seal({ icon: Icon, seed = 0, isSmall = false }: SealProps) {
  return (
    <span className={`seal ${isSmall ? 'is-small' : ''}`} aria-hidden="true">
      <span className="seal-aura" />
      <span className="seal-rim" />
      <svg className="seal-marks" viewBox="-50 -50 100 100"><path d={DEGREES} /></svg>
      <span className="seal-core">
        <span className="seal-plate" />
        <svg className="seal-runes" viewBox="-50 -50 100 100"><path d={runePath(RUNE_COUNT, seed)} /></svg>
        <svg className="seal-lines" viewBox="-50 -50 100 100"><circle className="seal-circle" /></svg>
        <span className="seal-icon"><Icon /></span>
      </span>
    </span>
  )
}
