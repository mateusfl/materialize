## 1. Chrome híbrido

- [x] 1.1 Permitir `schema` + `form` juntos em `BlockConfigChrome` (ambos no Dialog; Salvar/Cancelar cobrem draft de ambos)
- [x] 1.2 Atualizar comentário de extensão em `blockConfig/index.ts` / `types.ts` sobre escape hatch com schema

## 2. Schemas

- [x] 2.1 Adicionar `ASIDE_CONFIG_SCHEMA` (`side`, `ratio`) e `ACTIVITY_CONFIG_SCHEMA` (`title`) em `schemas.ts` + exports
- [x] 2.2 Estender `blockConfig.test.ts` (C5 defaults/enum inválido; S8 round-trip aside; activity title; regressão F1/K2)

## 3. Aside

- [x] 3.1 Criar `AsideLayoutView.svelte` com `BlockConfigChrome` + schema; células editáveis
- [x] 3.2 Registrar `addNodeView` em `aside.ts` via `SvelteNodeViewRenderer`

## 4. Activity

- [x] 4.1 Extrair `ActivityItemsEditor.svelte` (label, add/remove/reorder, draft bindable)
- [x] 4.2 Refatorar `ActivityBlockView`: preview estático + Dialog (schema title + editor de itens); commit só em Salvar

## 5. Validação

- [x] 5.1 `bun test` em `blockConfig` + `bun run check`
- [ ] 5.2 Checklist smoke C1–C4, A1–A7, S1–S8 e regressão F/K (documentar pendências manuais se aplicável)
