# tenebrisona-web

Site oficial do Tenebrisona: Astro 7 estático, ilhas React 19, TypeScript strict. Como rodar e publicar: `README.md`. Como contribuir: `CONTRIBUTING.md`.

## Git: regra inviolável

Commits e pull requests são só do mantenedor, com o `user.name` e o `user.email` do Git local.

- Nenhuma assinatura, coautoria, rodapé ou menção a IA em commits, PRs, issues ou releases.
- Nunca trocar a autoria: nem `--author`, nem `GIT_AUTHOR_*`, nem `git -c user.*`.
- `.claude/settings.json` desliga a atribuição, e `.claude/hooks/protect-authorship.mjs` bloqueia os comandos. Não contornar nem afrouxar nenhum dos dois.

## Regras

- **Dois idiomas.** Todo texto visível fica em `src/i18n/en.ts` e `pt-br.ts`, ou nas duas pastas de `src/content/docs`. Inglês na raiz, português em `/pt-br/`.
- **Só a verdade.** Nada de versão, número ou depoimento inventado. Sem release, a página diz que não há.
- **Visual.** Vale o `DESIGN.md` do app. Aon Cari só no nome; IM Fell nos títulos; Source Sans 3 no resto. Nada de neon, vidro desfocado, grade de cards iguais ou emoji como ícone.
- **Som.** Um `AudioContext`, criado no clique. Todo ganho muda por rampa (`src/audio/table-rules.ts`).
- **Acesso.** A cor nunca é o único sinal. Alvos de 44 px, foco visível, teclado e `prefers-reduced-motion`.
- **Licenças.** A música do menu do app não pode entrar aqui. Das gravações nativas dele, só as feitas inteiras de fontes CC0, com a origem em `src/audio/recordings/CREDITS.md`. Nem texto dos livros.
- **CSP.** Um script novo de fora precisa entrar em `public/_headers`. Os hashes dos scripts embutidos são calculados no build.

## Antes de entregar

`npm run typecheck`, `npm run lint`, `npm test` e `npm run build`, sem avisos. Olhar a página a 1280x800 e a 390x844, nos dois idiomas.
