## Why

O editor já entrega páginas A4 e blocos pedagógicos, mas a mancha tipográfica continua presa a **uma coluna** com margens só no JSON (`marginMm`) e sem UI. Materiais escolares — sobretudo EM — precisam de coluna dupla/tripla e presets de margem/espaçamento (`search/01`, `search/03`). Sem controles de diagramação na toolbar, o autor não consegue ajustar o layout editorial.

## What Changes

- Permitir layout de mancha em **1, 2 ou 3 colunas** configurável pelo usuário
- Expor **margens e espaçamentos predefinidos** (presets) aplicáveis ao documento/página, com render visual real (hoje `marginMm` não afeta o CSS)
- Adicionar na toolbar superior uma **seção separada “Diagramação”** (independente de Texto / Inserir / Nova página)
- Preferir o modelo TipTap atual (`doc > page+`, attrs, comandos, NodeViews); **estender só o necessário** — tipicamente attrs de layout + nodes leves de coluna, sem motor de reflow tipográfico
- Avaliar e documentar no design se colunas entram como **attrs da página** (CSS columns / grid no `PageView`) vs **nodes TipTap** (`columns` / `column`) — decisão guiada por “usar TipTap ao máximo, custom mínimo”

## Non-goals

- Reflow / paginação tipográfica automática ao digitar
- Larguras de coluna redimensionáveis por drag (estilo InDesign)
- Formatos além de A4, ou margens em valores livres (só presets nesta iteração)
- Export PDF fiel à mancha tipográfica
- Biblioteca TipTap Pro paga (Page Layout) ou dependências de colunas de terceiros sem necessidade clara
- Três colunas aninhadas / layouts assimétricos complexos

## Capabilities

### New Capabilities

- `diagram-layout`: controles de diagramação (colunas 1–3, presets de margem e espaçamento) com persistência no JSON TipTap e UI na toolbar

### Modified Capabilities

- `document-pages`: `pageDefaults` / página passam a incluir (ou aplicar de fato) layout de mancha — colunas, margens renderizadas e espaçamento — além do shell A4 já especificado

## Impact

- **Código:** `Toolbar.svelte` (nova seção), `PageView.svelte` (aplicar margens/colunas), `types.ts` / `document.ts` / `page.ts` (attrs e defaults), possivelmente novos nodes em `src/lib/editor/nodes/`
- **Specs:** delta em `document-pages`; nova capability `diagram-layout`
- **Pesquisa:** `search/01` (mancha EF/EM, margens PNLD ~20 mm), `search/03` (coluna única EF vs dupla EM)
- **Dependências:** preferência por zero deps novas; só adicionar extensão TipTap comunitária se o custom node for claramente pior
- **UX:** toolbar ganha seção “Diagramação”; defaults preservam o comportamento atual (1 coluna)
