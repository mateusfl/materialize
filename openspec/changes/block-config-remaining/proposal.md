## Why

A change `block-config-schema` cobriu figure e callout no contrato schema + `BlockConfigChrome`, deixando `activityBlock` e `asideLayout` como non-goals. Sem essa migração, activity ainda edita título/itens inline na mancha e aside só expõe lado/proporção via API — UX inconsistente e gap frente às specs de `block-config-ui` / `aside-section`.

## What Changes

- Migrar `activityBlock` para schema (`title`) + escape hatch no Dialog para `items` (CRUD com draft/Salvar), preview estático na mancha; enunciado rico permanece `NodeViewContent`
- Migrar `asideLayout` para schema (`side`, `ratio`) + NodeView com `BlockConfigChrome`; células `aside`/`main` continuam editáveis
- Permitir no `BlockConfigChrome` schema e snippet `form` juntos no mesmo Dialog
- Estender testes unitários do módulo `blockConfig` e validar matriz C/A/S (unit + smoke)

## Non-goals

- Dialog ou schema para `columnLayout` (gutters espacials)
- Unificar sidebar de página (`page` tipografia/margens) com config de bloco
- Grupos `style` / `typography` / `spacing` editáveis na UI
- Renomear attrs públicos (`title`, `items`, `side`, `ratio`) — **sem BREAKING**

## Capabilities

### New Capabilities

<!-- nenhuma — estende contrato existente -->

### Modified Capabilities

- `block-config-schema`: schemas para `activityBlock` (title) e `asideLayout` (side/ratio); escape hatch schema+form no mesmo Dialog
- `block-config-ui`: chrome renderiza form genérico e snippet custom juntos quando ambos existem; activity/aside usam o shell
- `pedagogical-blocks`: activity com config no Dialog (preview sem Input permanente); itens via escape hatch com draft
- `aside-section`: controles de UI para `side`/`ratio` deixam de ser diferidos — Dialog via schema

## Impact

- Código: `schemas.ts`, `BlockConfigChrome.svelte`, `ActivityBlockView.svelte`, novo `ActivityItemsEditor.svelte`, novo `AsideLayoutView.svelte`, `aside.ts` (`addNodeView`), `blockConfig.test.ts`, exports em `index.ts`
- JSON TipTap: forma inalterada (`ActivityItem`, attrs flat)
- Specs main atualizadas no archive desta change (aside deixa de dizer UI diferida)
