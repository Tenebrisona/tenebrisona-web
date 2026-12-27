import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PLACEHOLDER = '__INLINE_SCRIPT_HASHES__'
/** Cloudflare Pages ignores a line of `_headers` longer than this. */
const MAX_LINE = 2000

/** The hash that lets each inline script of a page run under the Content-Security-Policy. */
export function inlineScriptHashes(html) {
  const hashes = new Set()
  for (const [, attributes, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc\s*=/.test(attributes) || /type\s*=\s*["']?application\/ld\+json/.test(attributes) || !code) continue
    hashes.add(`'sha256-${createHash('sha256').update(code).digest('base64')}'`)
  }
  return hashes
}

/** Writes into `_headers` the hashes of the inline scripts that Astro left in the pages. */
export function cspHashes() {
  return {
    name: 'csp-hashes',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir)
        const files = await readdir(root, { recursive: true })
        const hashes = new Set()
        for (const file of files.filter((name) => name.endsWith('.html'))) {
          for (const hash of inlineScriptHashes(await readFile(join(root, file), 'utf8'))) hashes.add(hash)
        }
        const path = join(root, '_headers')
        const headers = (await readFile(path, 'utf8')).replace(PLACEHOLDER, [...hashes].sort().join(' '))
        const tooLong = headers.split('\n').find((line) => line.length > MAX_LINE)
        if (tooLong) throw new Error(`A line of _headers has ${tooLong.length} characters, and the limit is ${MAX_LINE}`)
        await writeFile(path, headers)
        logger.info(`${hashes.size} inline script hashes in _headers`)
      }
    }
  }
}
