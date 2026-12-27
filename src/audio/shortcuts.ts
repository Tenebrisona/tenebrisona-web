import type { MythosLevel } from './table-rules'

export type Shortcut = MythosLevel | 'vacuum' | 'hold' | 'success' | 'fail'

/** The keys of the app, in the parts that the mini-table has. */
const SHORTCUTS: Readonly<Record<string, Shortcut>> = { q: 1, w: 2, e: 3, v: 'vacuum', r: 'hold', s: 'success', f: 'fail' }
/** The inputs where nobody types a letter. */
const NOT_TEXT = ['radio', 'range', 'checkbox', 'button', 'submit']

type Pressed = Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'repeat' | 'target'>

/** What a key does at the table, or null when it belongs to the browser or to a text. */
export function shortcutOf({ key, ctrlKey, metaKey, altKey, repeat, target }: Pressed): Shortcut | null {
  if (ctrlKey || metaKey || altKey || repeat) return null
  const { tagName, type, isContentEditable } = (target ?? {}) as Partial<HTMLInputElement>
  if (isContentEditable || tagName === 'TEXTAREA' || tagName === 'SELECT') return null
  if (tagName === 'INPUT' && !NOT_TEXT.includes(type ?? '')) return null
  return SHORTCUTS[key.toLowerCase()] ?? null
}
