## 1. Modelo de layout

- [x] 1.1 Estender `types.ts` com `PageLayout`, presets (`MarginPreset`, `SpacingPreset`, `ColumnCount`), mapas mm/gap e defaults (`columns: 1`, `marginPreset: 'normal'`, `spacingPreset: 'normal'`)
- [x] 1.2 Incluir `layout` em `pageDefaults` (`document.ts`) e attrs opcionais de `layout` no node `page` (`page.ts`), com parse/serialize JSON e fallback para docs legados
- [x] 1.3 Adicionar helper `resolvePageLayout` + conversão mm→px compartilhada; verificar no JSON preview que defaults aparecem após reload do demo

## 2. Comandos TipTap

- [x] 2.1 Implementar comando `setPageLayout` na extensão `Page` (merge parcial de attrs na página sob o cursor; sincronizar `marginMm` derivado do preset)
- [x] 2.2 Garantir que `insertPage` copia `pageDefaults.layout` para a nova página; testar undo/redo após `setPageLayout` no browser

## 3. Render visual (PageView)

- [x] 3.1 Aplicar margens efetivas no shell A4 via CSS vars (remover padding fixo conflitante do corpo); confirmar visualmente compact/normal/comfortable
- [x] 3.2 Aplicar `column-count` + `column-gap` a partir do layout; adicionar `break-inside: avoid` nos blocos tipados; smoke com callout/figure/atividade em 2 e 3 colunas
- [x] 3.3 Se CSS columns quebrar drag handle ou NodeViews de forma bloqueante, pivô documentado: nodes `columnLayout`/`column` (sem mudar contratos da toolbar) — **pivô aplicado**: CSS columns removido; grid estrutural ativo

## 4. Toolbar Diagramação

- [x] 4.1 Criar seção separada “Diagramação” em `Toolbar.svelte` (mesmo padrão visual das outras seções) com segmented control 1/2/3 colunas ligado a `setPageLayout`
- [x] 4.2 Adicionar selects/menus de presets de margem e espaçamento; refletir estado da página ativa via `revision`
- [x] 4.3 Validar no browser: mudar colunas/margens/espaçamento na pág. 1 sem alterar pág. 2; round-trip pelo JSON preview

## 5. Conteúdo demo e fechamento

- [x] 5.1 Atualizar `demoContent` com pelo menos uma página em 2 colunas e presets distintos para demonstração rápida
- [x] 5.2 Checklist manual: seção Diagramação isolada; 1/2/3 colunas; presets; persistência JSON; undo; drag handle ainda funcional
