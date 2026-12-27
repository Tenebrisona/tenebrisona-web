/** Who gets the Portuguese side of the 404 first: the address says it, and without a language in it, the last choice. */
export const prefersPortuguese = (pathname: string, saved: string | null): boolean =>
  /^\/pt-br(\/|$)/i.test(pathname) || saved === 'pt-br'
