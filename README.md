# Materialize

Editor de materiais didáticos com páginas A4, blocos pedagógicos e diagramação multi-coluna. Construído com TipTap sobre SvelteKit.

## Manual técnico

Há um **manual** em `/docs` (no servidor de desenvolvimento: [http://localhost:5173/docs](http://localhost:5173/docs)) com capítulos sobre o modelo mental do produto, o JSON TipTap, o shell do editor, modos de página, blocos e layouts, tipografia, a representação intermediária / prova / PDF e o papel de `search/` / OpenSpec.

## Stack

- **SvelteKit 2** + **Svelte 5** (runes)
- **TipTap 3** + `svelte-tiptap`
- **Tailwind CSS 4** + **[shadcn-svelte](https://www.shadcn-svelte.com/)** (preset Vega)
- **bun** (package manager)
- **OpenSpec** para mudanças planejadas (`openspec/`)

## Desenvolvimento

```sh
bun install
bun run dev
```

Outros comandos:

```sh
bun run check    # svelte-check + TypeScript
bun run build    # build de produção
bun run preview  # preview do build
```

## Estrutura do projeto

```
src/
├── lib/
│   ├── components/
│   │   ├── ui/          # primitivos shadcn-svelte (Button, Input, Select, …)
│   │   └── editor/      # shell da aplicação (TipTap, sidebar, painel JSON)
│   ├── docs/            # catálogo e conteúdo do manual (/docs)
│   ├── editor/          # domínio TipTap (nodes, extensions, utils, drag-handle)
│   ├── ir/              # representação intermediária (autoridade visual: prova + PDF)
│   ├── export/          # cliente diagramador WASM (render)
│   └── utils.ts         # utilitário cn() e tipos auxiliares do shadcn
├── routes/
│   ├── +page.svelte     # entrada do editor
│   ├── docs/            # rota do manual técnico
│   └── layout.css       # tema global + CSS estrutural do ProseMirror
openspec/                # specs e changes (workflow OpenSpec)
search/                  # notas de pesquisa que fundamentam decisões
```

### Convenções

| Pasta | Conteúdo |
|-------|----------|
| `$lib/components/ui` | Componentes shadcn instalados via CLI |
| `$lib/components/editor` | UI do editor (não é domínio TipTap) |
| `$lib/editor` | Extensões, nodes, plugins e lógica do documento |
| `$lib/docs` | Capítulos do manual servido em `/docs` |
| `$lib/ir` | Representação intermediária da página (prova + PDF) |
| `$lib/export` | Cliente WASM do diagramador e utilitários de render |

## Adicionar componente UI

```sh
bunx shadcn-svelte@latest add <nome>
```

Configuração em [`components.json`](components.json).

## Funcionalidades atuais

- Páginas A4 com cabeçalho/rodapé editáveis
- Blocos: parágrafos, títulos, listas, callouts, figuras, atividades, aside, colunas
- Diagramação global ou por página (colunas, margens, espaçamento)
- Colunas redimensionáveis estilo Notion (`columnLayout` com `resizable: true`)
- Menu do bloco (inserir, converter, remover) via drag handle
- Bubble menu de formatação (negrito, itálico, tachado, código)
- Indicador de overflow (highlight âmbar, sem reflow automático)
- Painel JSON lateral com toggle
- **Representação intermediária / prova / PDF em construção** — autoridade visual em `$lib/ir`; render WASM em `$lib/export`; ver `/docs/exportacao-pdf`. Spike do adaptador TipTap→diagramador permanece em `explore/pdf-export-fidelity`.

## Licença

Projeto privado.
