import { COPIED_MS, copyText } from '../lib/copy'

/** The button on top of each block of code. */
document.addEventListener('click', (e) => {
  const button = (e.target as Element).closest<HTMLButtonElement>('.code-copy')
  const code = button?.closest('.code-block')?.querySelector('pre')
  const label = button?.querySelector('span')
  if (!button || !code || !label || button.classList.contains('is-done')) return
  void copyText(code.textContent.trimEnd()).then((isCopied) => {
    if (!isCopied) {
      // The keyboard can still copy what is selected
      getSelection()?.selectAllChildren(code)
      return
    }
    const text = label.textContent
    label.textContent = button.dataset.done!
    button.classList.add('is-done')
    setTimeout(() => {
      label.textContent = text
      button.classList.remove('is-done')
    }, COPIED_MS)
  })
})
