## 1. Modelo de dados e helpers

- [x] 1.1 Criar `src/lib/editor/utils/columnWidths.ts` com `normalizeWidths`, `equalWidths`, `applyGutterDelta` e `MIN_FRACTION` (frações que somam ≈1; clamp mínimo)
- [x] 1.2 Cobrir helpers com testes unitários rápidos (casos: default 2/3 cols, delta no gutter, widths inválidos → equal)

## 2. Schema TipTap `columnLayout`

- [x] 2.1 Estender attrs de `ColumnLayout` em `columns.ts` com `widths` (parse/render HTML `data-widths`, default omitido/iguais)
- [x] 2.2 Adicionar comando `setColumnWidths(widths)` que acha o `columnLayout` ancestral, valida via helpers e faz `setNodeMarkup` (undoable)
- [x] 2.3 Atualizar `buildPageContentForColumns` / criação em `pageReflow` para setar `widths` iguais (ou limpar) ao mudar contagem de colunas
- [ ] 2.4 Verificar no browser: JSON export/import restaura `widths`; Diagramação 2↔3 reseta para iguais _(manual — browser Cursor instável)_

## 3. NodeView e gutter

- [x] 3.1 Criar `ColumnLayoutView.svelte` com `NodeViewWrapper` + conteúdo das colunas; aplicar `grid-template-columns` a partir de `widths` (preview local durante drag)
- [x] 3.2 Registrar `addNodeView` + `SvelteNodeViewRenderer` em `ColumnLayout`; ajustar CSS em `layout.css` (gutter hit-area, cursor `col-resize`, indicador visual)
- [x] 3.3 Implementar pointer drag no gutter (N−1 handles): preview CSS no move, `setColumnWidths`/`updateAttributes` no `pointerup`, Esc cancela
- [ ] 3.4 Verificar no browser: hover `↔`, drag altera proporções vizinhas, min-width respeitado, undo reverte um gesto _(manual — browser Cursor instável)_

## 4. Demo e validação do experimento

- [x] 4.1 Atualizar `demoContent.ts` com `columnLayout` 1:1, `columnLayout` ~1:3 (`widths` ~`[0.25, 0.75]`) e manter um `asideLayout` para comparação
- [ ] 4.2 Smoke manual: editar texto nas colunas redimensionadas; confirmar que `asideLayout` continua intacto; anotar no PR/notas se a UX unificada parece suficiente para substituir aside depois _(manual)_
