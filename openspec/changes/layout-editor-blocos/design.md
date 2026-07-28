## Context

Hoje o chrome do editor (`TipTap.svelte` + `Toolbar.svelte`) empilha: toolbar (Texto / Inserir / Diagramação / Nova página) → canvas A4 → `<details>` de JSON. O drag-handle (`blockDragHandle.ts`) já tem dropdown com “Remover bloco”, lock do handle e target hover estável.

A experimentação move inserção/conversão para o handle, diagramação para sidebar e JSON para aside direito — em três etapas no mesmo change.

Constraints: TipTap 3; Svelte 5; sem deps novas; PT-BR em specs; código EN; reutilizar comandos existentes (`insertAsideLayout`, `setPageLayout`, insertContent de callout/figure/activity).

## Goals / Non-Goals

**Goals:**
- Menu do handle: inserir abaixo (hierarquia correta) + converter + remover
- Sidebar com seção Diagramação (extensível)
- Aside JSON com toggle; corredor central limpo
- Entrega faseada (1 → 2 → 3) sem quebrar o documento TipTap

**Non-Goals:**
- Slash menu / command palette
- Persistência de UI state em backend
- Mudança de schema do doc
- Rewrite completo do drag-handle em Svelte (pode evoluir incrementalmente)

## Decisions

### Decision: três etapas no mesmo change
**Decision:** Tasks agrupadas em Etapa 1 (handle menu), Etapa 2 (sidebar), Etapa 3 (JSON aside). Cada etapa é demonstrável sozinha.  
**Rationale:** Um escopo de produto (“layout do editor”) com risco controlado e feedback intermediário.

### Decision: inserção sempre *after* o bloco hovered
**Decision:** Calcular `insertPos = hovered.pos + hovered.node.nodeSize` e inserir com `tr.insert(insertPos, node)` (ou `insertContentAt`), sem `replaceSelection` genérico da toolbar.  
**Parent:** o parent do bloco hovered permanece o mesmo — se o bloco está em `callout` / `column` / `aside` / `main` / `activityBlock` / `page`, o novo bloco nasce ali.  
**Validação:** só oferecer tipos cujo schema o parent aceita (`parent.canReplaceWith` / content match); esconder ou desabilitar o restante.  
**Alternatives:** insert no fim do parent; insert na página — rejeitados (quebram hierarquia pedida).

### Decision: conversão vs inserção
**Decision:**
- **Inserir:** cria bloco novo abaixo (callout variants, figure, activity, asideLayout, paragraph/heading/list se migrados)
- **Converter:** quando o node hovered for “conversível” (ex.: paragraph ↔ heading levels, ou paragraph → callout vazio), usar `setNode` / replace do node mantendo conteúdo textual quando possível
**v1 conversão:** priorizar tipos de texto StarterKit + embrulhar em callout; conversões destrutivas (activity ↔ figure) podem ficar como “inserir” apenas ou conversão best-effort documentada.

### Decision: expandir o dropdown DOM existente
**Decision:** Evoluir `blockDragHandle.ts` (menu DOM) com seções “Inserir” / “Converter” / “Remover”, em vez de BubbleMenu TipTap separado.  
**Alternatives:** portar menu para Svelte NodeView — melhor DX, mais trabalho; adiar para depois se o DOM ficar complexo.  
**Rationale:** aproveita lock/hover/delete já estáveis.

### Decision: shell com sidebars
**Decision (Etapa 2–3):**
```
[ Header + toolbar enxuta ]
[ Sidebar esq. (Diagramação) | Canvas A4 | Aside dir. (JSON, toggle) ]
```
- Sidebar esquerda: largura fixa ~240–280px; seções accordion/stack; primeira seção = Diagramação (mover UI de `Toolbar`)
- Aside direita: largura ~320–400px; fechado por default ou último estado em `localStorage` (opcional v1)
- Toggle JSON no header (ícone `Braces` / “JSON”)
- Remover `<details>` abaixo do canvas

**Alternatives:** drawer overlay — mais móvel, menos “painel de trabalho”; preferimos painel persistente desktop-first.

### Decision: toolbar restante
**Decision:** Manter na toolbar superior: formatação inline/block de texto (H1–H3, bold, italic, lists) e **Nova página**. Remover menu **Inserir** após Etapa 1. Remover bloco Diagramação após Etapa 2.

### Decision: shared helpers
**Decision:** Extrair helpers de inserção (`insertBlockBelow(editor, pos, json)`) e catálogo de blocos (labels/ícones já na Toolbar) para módulo compartilhado (`blockCatalog.ts`) usado pelo handle e, se necessário, pela sidebar.

## Risks / Trade-offs

- **[Risk]** Insert em parent que não aceita o tipo (ex.: asideLayout dentro de callout) → **Mitigation:** filtrar menu por schema; fallback mensagem desabilitada
- **[Risk]** Menu DOM cresce e fica frágil → **Mitigation:** seções colapsáveis; migrar para Svelte se necessário na Etapa 1.5
- **[Risk]** Conversão perde attrs/conteúdo → **Mitigation:** só converter pares seguros no v1; resto só “inserir”
- **[Risk]** Sidebars estreitar demais o canvas → **Mitigation:** colapsar sidebar/JSON; respeitar `PAGE_PREVIEW_SCALE`
- **[Risk]** Scroll jump ao inserir via handle → **Mitigation:** `scrollIntoView: false` / `preserveScroll` como no delete

## Migration Plan

- Sem migração de documento
- Rollback por etapa: reverter UI sem tocar no JSON TipTap
- Estado de toggle JSON: se usar `localStorage`, chave namespaced `materialize:json-panel`

## Open Questions

- Converter heading ↔ paragraph no menu na Etapa 1 ou só blocos pedagógicos?
- Sidebar esquerda sempre visível no desktop ou também toggle?
- Inserir `asideLayout` dentro de `column` / `aside` — permitir (schema permite) ou restringir no menu?
