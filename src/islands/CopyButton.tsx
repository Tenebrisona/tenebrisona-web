import { useEffect, useRef, useState } from 'react'
import { PiCheckBold, PiCopyBold } from 'react-icons/pi'
import type { Dictionary } from '../i18n/en'
import { COPIED_MS, copyText } from '../lib/copy'

/** Copies a text and says that it did. */
export default function CopyButton({ texts, text, label }: { texts: Dictionary['copy']; text: string; label?: string }) {
  const [isCopied, setIsCopied] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    if (!(await copyText(text))) return
    setIsCopied(true)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setIsCopied(false), COPIED_MS)
  }

  return (
    <button type="button" className="key copy" title={label} onClick={() => void copy()}>
      {isCopied ? <PiCheckBold aria-hidden /> : <PiCopyBold aria-hidden />}
      <span aria-live="polite">{isCopied ? texts.copied : texts.copy}{label && <span className="visually-hidden">: {label}</span>}</span>
    </button>
  )
}
