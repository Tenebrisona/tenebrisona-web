// PreToolUse hook: commits and pull requests belong only to the maintainer set in the local Git config.
// Blocks AI signatures and any change of author. Exit code 2 denies the call and sends stderr to Claude.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const AI = String.raw`(?:claude|anthropic)`
const GIT = String.raw`\bgit(?:\.exe)?["']?(?:\s+(?:-[cC]\s+(?:"[^"]*"|'[^']*'|\S+)|--?[\w-]+(?:=\S+)?))*\s+`
const WRITES = new RegExp(`${GIT}(?:commit|commit-tree|config|merge|tag|revert|cherry-pick|am|rebase)\\b`, 'i')
const PUBLISHES = /\bgh(?:\.exe)?["']?\s+(?:pr\s+(?:create|edit|comment|merge|review)|release\s+(?:create|edit)|issue\s+(?:create|edit|comment)|api)\b/i

const SIGNATURES = [
  [new RegExp(`co-authored-by\\s*:[^\\n]*${AI}`, 'i'), 'Co-Authored-By de IA'],
  [new RegExp(`generated\\s+(?:with|by)\\s*\\[?\\s*${AI}`, 'i'), 'rodapé "Generated with Claude"'],
  [/anthropic\.com/i, 'endereço da Anthropic']
]
const IDENTITY = [
  [/\bGIT_(?:AUTHOR|COMMITTER)_(?:NAME|EMAIL)\b/i, 'autoria trocada por variável de ambiente'],
  [new RegExp(`${GIT}commit\\b[^|;&\\n]*\\s--author\\b`, 'i'), 'autoria trocada por --author'],
  [/\s-c\s*["']?user\.(?:name|email)=/i, 'autoria trocada por git -c'],
  [new RegExp(`${GIT}config\\b[^|;&\\n]*\\buser\\.(?:name|email)\\b[^|;&\\n]*${AI}`, 'i'), 'user.name ou user.email de IA']
]

/** The message can also come from a file: git commit -F, gh pr create --body-file. */
function messageFiles(command, cwd) {
  const paths = [...command.matchAll(/(?:\s-F|\s--file|\s--body-file|\s--notes-file)[\s=]+(?:"([^"]+)"|'([^']+)'|(\S+))/g)]
  return paths.map(([, double, single, bare]) => {
    try {
      return readFileSync(resolve(cwd, double ?? single ?? bare), 'utf8')
    } catch {
      return '' // stdin, or a file that git itself will refuse
    }
  }).join('\n')
}

let command
let cwd
try {
  const input = JSON.parse(readFileSync(0, 'utf8'))
  command = String(input.tool_input?.command ?? '')
  cwd = input.cwd ?? process.cwd()
} catch {
  console.error('protect-authorship: could not read the hook input')
  process.exit(2)
}

if (WRITES.test(command) || PUBLISHES.test(command)) {
  const text = `${command}\n${messageFiles(command, cwd)}`
  const found = SIGNATURES.find(([rule]) => rule.test(text)) ?? IDENTITY.find(([rule]) => rule.test(command))
  if (found) {
    console.error(`Bloqueado: ${found[1]}. Commits e PRs pertencem só ao mantenedor configurado no Git local (CLAUDE.md, seção Git).`)
    process.exit(2)
  }
}
