/** Without case or accents, so that "sessao" finds "Sessão". */
export const plain = (text: string): string => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Every word of the search is somewhere in the text, even as the start or the middle of another. */
export function matches(text: string, search: string): boolean {
  const where = plain(text)
  return plain(search).split(/\s+/).every((word) => where.includes(word))
}
