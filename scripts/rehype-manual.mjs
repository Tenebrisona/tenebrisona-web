const TEXTS = {
  en: { copy: 'Copy', copied: 'Copied', section: 'Link to this section' },
  'pt-br': { copy: 'Copiar', copied: 'Copiado', section: 'Link para esta seção' }
}

const element = (tagName, properties, ...children) => ({ type: 'element', tagName, properties, children })

/**
 * The chapters of the manual: a button to copy each block of code, which the keyboard can also reach to scroll, and
 * a link in each section. It runs after the ids of the headings.
 */
export const rehypeManual = () => (tree, file) => {
  const texts = TEXTS[/[\\/]docs[\\/]pt-br[\\/]/.test(file.path ?? '') ? 'pt-br' : 'en']
  const visit = (node) => {
    node.children = node.children?.map((child) => {
      visit(child)
      if (child.tagName === 'pre') {
        child.properties.tabIndex = 0
        const label = element('span', { ariaLive: 'polite' }, { type: 'text', value: texts.copy })
        return element('div', { className: ['code-block'] }, element('button', { type: 'button', className: ['code-copy'], 'data-done': texts.copied }, label), child)
      }
      // The sign is in the CSS, so that the name of the section stays as it was written
      if (child.tagName === 'h2' && child.properties.id) child.children.push(element('a', { className: ['anchor'], href: `#${child.properties.id}`, ariaLabel: texts.section }))
      return child
    })
  }
  visit(tree)
}
