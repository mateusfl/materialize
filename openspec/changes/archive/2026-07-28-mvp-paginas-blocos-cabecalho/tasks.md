## 1. Fundação do editor

- [x] 1.1 Instalar `svelte-tiptap` e criar estrutura `src/lib/editor/` (extensions, nodes, types, plugins)
- [x] 1.2 Extender `Document` com `attrs.version` e `attrs.pageDefaults` (A4, margens, header/footer)
- [x] 1.3 Organizar o shell em `src/lib/components/editor/TipTap.svelte` e o domínio TipTap em `src/lib/editor/`; atualizar import em `+page.svelte`

## 2. Blocos pedagógicos

- [x] 2.1 Implementar extensão `Callout` (`content: 'block+'`, variants P0) + `CalloutView.svelte`
- [x] 2.2 Implementar extensão `Figure` (`src`, `alt`, `caption`) + `FigureView.svelte` com validação de alt e estado de erro de imagem
- [x] 2.3 Implementar extensão `ActivityBlock` (enunciado + `items` abertos) + `ActivityBlockView.svelte` com add/remove/reorder e área de resposta

## 3. Páginas e cabeçalho

- [x] 3.1 Implementar extensão `Page` (`doc > page+`, container isolado com attrs de header/footer) + `PageView.svelte` com edição de cabeçalho
- [x] 3.2 Implementar shell visual A4 (`pageChrome` CSS + resolução de header/footer/numeração por seção)
- [x] 3.3 Garantir que numeração é calculada em runtime e não persistida no JSON

## 4. UI e demo

- [x] 4.1 Inserção de callout (por variant), figure, activityBlock e headings pelo menu do drag handle (`blockCatalog` / `blockDragHandle`); “Nova página” em `PagesSection`
- [x] 4.2 Disponibilizar formatação textual em `TextFormattingBubbleMenu` e configuração preview-first de figura via Dialog (`BlockConfigChrome`)
- [x] 4.3 Exibir `PageOverflowIndicator` como alerta visual, sem reflow ou paginação automática
- [x] 4.4 Conteúdo inicial demo cobrindo smoke test CA-21 (capítulo EF com os blocos P0)
- [x] 4.5 Atualizar `+page.svelte` para apresentar o editor como superfície principal do MVP
- [x] 4.6 Rodar `svelte-autofixer` nos `.svelte` tocados e `bun run check`; corrigir erros

## 5. Verificação

- [x] 5.1 Validar manualmente CA-01..CA-23 relevantes (páginas, callouts, figure, activity, JSON round-trip via getJSON)
- [x] 5.2 Marcar tasks concluídas e reportar gaps remanescentes
