## Why

Hoje o editor tem **dois schemas de colunas**: `columnLayout` (colunas iguais da mancha) e `asideLayout` (lateral + main com ratio discreto `1-2` / `1-3`). Isso duplica insert/delete/overflow e impede proporções livres. O Notion resolve com um único bloco de N colunas e **gutter arrastável** (`↔`) — referência em vídeo local do experimento. Este worktree valida se `columnLayout` + `widths` pode cobrir ambos os casos sem remover `asideLayout` ainda.

## What Changes

- Estender attrs de `columnLayout` com `widths: number[]` (frações que somam ~1) e `resizable`
- Adicionar NodeView (Svelte) com handles de resize entre colunas (cursor `↔`, drag horizontal)
- Introduzir comando TipTap `setColumnWidths` com persistência no JSON e undo/redo
- Demo no conteúdo de exemplo: layouts 1:1 e ~1:3, para comparar UX com `asideLayout`
- Manter `asideLayout` intacto neste experimento (só validação lado a lado)

## Non-goals

- Remover `asideLayout` do produto / migrar documentos existentes
- Gesture Notion “arrastar bloco ao lado de outro para criar coluna” (MVP: insert via menu)
- Alterar o reflow automático de página (já discutido no master)
- Proporções livres na UI de aside (presets `1-2` / `1-3` permanecem)
- TipTap Pro / dependências novas de colunas
- Export PDF fiel às larguras

## Capabilities

### New Capabilities

- `resizable-columns`: seção `columnLayout` com `resizable: true`, gutter arrastável, larguras fracionárias persistidas e atualizáveis por comando TipTap

### Modified Capabilities

- `diagram-layout`: a mancha criada pela Diagramação usa `columnLayout` com `resizable: false`; seções Notion-style usam `resizable: true`

## Impact

- **Código:** `src/lib/editor/nodes/columns.ts` (attrs + commands), `ColumnLayoutView.svelte` (handles), `resizableColumnsCollapse`, `columnStructure.ts`, `PageOverflowIndicator`, CSS, `demoContent.ts` e catálogo
- **Specs:** nova `resizable-columns`; delta em `diagram-layout`
- **Referência UX:** screen recording Notion (`screenrecording-2026-07-28_11-46-14.mp4`) — divisor vertical, cursor `↔`, reflow do texto ao arrastar
- **Pesquisa:** `search/01` / `search/03` (mancha multi-coluna EM); hipótese de unificação com padrão aside documentada no design
- **Dependências:** nenhuma nova — TipTap custom node + Svelte NodeView + pointer events
- **UX:** resize só no gutter; insert de colunas continua pelo menu existente
