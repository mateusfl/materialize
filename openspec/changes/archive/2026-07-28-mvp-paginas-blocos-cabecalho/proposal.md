## Why

Professores e escolas precisam estruturar materiais didáticos com páginas, boxes pedagógicos e cabeçalhos — hoje fragmentados entre Canva, Docs e H5P. O editor TipTap mínimo do projeto ainda não oferece esses primitivos. As pesquisas em `search/` confirmam o gap e fecham um MVP acionável.

## What Changes

- Evoluir o editor TipTap para documento com **páginas first-class** (`doc > page+`), cada uma com shell A4
- Adicionar **cabeçalho/rodapé customizáveis por página**
- Introduzir **blocos pedagógicos P0**: `callout`, `figure`, `activityBlock`
- **Drag handle** no hover para reordenar blocos (não a página)
- Estilização **exclusivamente via Tailwind**
- Reorganizar o código do editor em `src/lib/editor/` com extensões TipTap e NodeViews Svelte

## Non-goals

- Paginação tipográfica automática (reflow ao digitar)
- Export PDF/DOCX fiel ou HTML5 PNLD-compliant
- Exercícios interativos (múltipla escolha com correção), KaTeX, vídeo embed
- Colaboração em tempo real
- Modelo plano de quebra de página (substituído por `page` container)

## Capabilities

### New Capabilities

- `document-pages`: separação de páginas, shell A4, cabeçalho/rodapé e numeração calculada
- `pedagogical-blocks`: blocos funcionais `callout`, `figure` e `activityBlock` com UI de inserção

### Modified Capabilities

- _(nenhuma — specs principais ainda não existem)_

## Impact

- **Código:** shell em `src/lib/components/editor/TipTap.svelte`; domínio TipTap (nodes, extensões e utilitários) em `src/lib/editor/`; `src/routes/+page.svelte`
- **Dependências:** possível `svelte-tiptap` para NodeViews Svelte 5
- **Pesquisa de domínio:** `search/01`, `search/02`, `search/03`, `search/00-validacao.md`
- **Persistência:** JSON TipTap com `doc.attrs.pageDefaults` e `version`
