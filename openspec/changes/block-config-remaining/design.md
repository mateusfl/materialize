## Context

Figure e callout já usam `BLOCK_CONFIG_SCHEMAS` + `BlockConfigChrome` (Dialog, draft, Salvar). `activityBlock` ainda edita `title` e `items` inline; `asideLayout` tem attrs `side`/`ratio` e CSS, mas sem NodeView/UI. `BlockConfigValue` é escalar — listas estruturadas (itens da activity) precisam de escape hatch.

Constraints: Svelte 5 + TipTap 3; attrs públicos inalterados; sem deps novas; PT-BR em specs; código EN.

## Goals / Non-Goals

**Goals:**

- Schemas `activityBlock` (`title`) e `asideLayout` (`side`, `ratio`)
- Chrome: schema + `form` snippet no mesmo Dialog
- Activity: preview estático + `ActivityItemsEditor` no draft do Dialog; enunciado via `NodeViewContent`
- Aside: `AsideLayoutView` + Settings; células editáveis; Salvar → `updateAttributes` (mesmo efeito que `setAsideLayout`)
- Testes unitários + checklist da matriz C/A/S

**Non-Goals:**

- columnLayout / page sidebar no Dialog
- Grupos style/typography/spacing na UI
- Sub-schema genérico para arrays (`items` permanece custom)

## Decisions

### Decision: Activity híbrido (schema title + form items)

**Choice:** `title` no schema genérico; `items` só no snippet `form` (`ActivityItemsEditor`), draft clonado na abertura do Dialog, commit em Salvar junto com attrs do schema.

**Alternatives:** (A) Tudo custom sem schema — perde consistência. (B) Estender `BlockConfigValue` para arrays — overbuild.

**Rationale:** Reusa form genérico onde cabe; escape hatch documentado para o CRUD.

### Decision: Chrome renderiza schema e form juntos

**Choice:** Se `schema` e `form` existem, ambos no Dialog (schema primeiro). Abertura: `readBlockConfig` + callback/`onOpenChange` para o NodeView clonar draft de itens. Salvar: `writeBlockConfig` + merge dos attrs custom no `onSave`.

**Alternatives:** Dois Dialogs — pior UX.

### Decision: Aside schema-only + NodeView novo

**Choice:** Espelhar callout: `AsideLayoutView` com `NodeViewContent` (ou conteúdo tipado das células via renderHTML/NodeView), Settings + schema enums com labels de `ASIDE_SIDE_LABELS` / `ASIDE_RATIO_LABELS`.

**Rationale:** Caminho feliz schema-only; CSS `data-side`/`data-ratio` já existente.

### Decision: Preview activity sem Input permanente

**Choice:** Título e labels como texto estático; áreas de resposta por `lines`; botões CRUD só no Dialog.

**Rationale:** Alinha a `block-config-ui` (config fora da mancha).

## Risks / Trade-offs

- **[Risk]** Draft de `items` dessincroniza se attrs mudam com Dialog aberto → **Mitigation:** draft só na abertura; Salvar único caminho de escrita
- **[Risk]** NodeView do aside quebra edição das células → **Mitigation:** manter content `aside main`; testar digitar em ambas
- **[Risk]** Chrome `canSave` ignora validação do form custom → **Mitigation:** activity não exige validação extra além do schema title (opcional)

## Migration Plan

1. Ajustar `BlockConfigChrome` (schema + form)
2. Schemas aside + activity; testes read/write/defaults
3. `AsideLayoutView` + `addNodeView`
4. Extrair `ActivityItemsEditor`; refatorar `ActivityBlockView`
5. Unitários + `bun run check`; smoke C/A/S manual
6. Archive (atualiza specs main, inclusive aside sem “UI diferida”)

## Open Questions

- Nenhum bloqueante; `lines` por item permanece editável no editor custom (já existia via CRUD — manter ou só default 2 no MVP do editor).
