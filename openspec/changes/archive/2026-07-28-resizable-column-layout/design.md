## Context

O editor já tem `columnLayout` + `column` (mancha 2–3 colunas iguais via CSS Grid `repeat(n, 1fr)`) e `asideLayout` (lateral + main com presets `1-2` / `1-3`). A dualidade complica schema e UX. O experimento (branch `experiment/resizable-columns`, ver `EXPERIMENT.md`) testa se um único modelo com `widths: number[]` + gutter arrastável cobre ambos os padrões, no estilo Notion (referência: screen recording local).

Stack: TipTap 3, Svelte 5 NodeViews (`svelte-tiptap`), Tailwind. Sem deps novas. `asideLayout` permanece intacto neste worktree.

## Goals / Non-Goals

**Goals:**
- Attrs `widths` e `resizable` em `columnLayout`, com validação/normalização
- NodeView Svelte com handles entre colunas (pointer drag)
- Comando `setColumnWidths` + undo/redo + round-trip JSON
- Demo 1:1 e ~1:3 ao lado de `asideLayout` para avaliação UX
- Ao mudar contagem de colunas via Diagramação, sincronizar `widths`

**Non-Goals:**
- Remover / migrar `asideLayout`
- Gesture “arrastar bloco ao lado” para criar colunas
- Mudanças no algoritmo de reflow de página
- UI de input numérico de frações (só drag + defaults)

## Decisions

### Decision: `widths` e `resizable` no `columnLayout`, não por `column`
**Context:** Precisamos de N−1 gutters que redistribuem massa entre pares adjacentes.  
**Options:** (1) fração em cada `column` — (2) array no layout pai — (3) attrs `side`/`ratio` além de columns.  
**Decision:** **(2)** `widths: number[]` no `columnLayout`, junto de `resizable: boolean`. A mancha gerada por Diagramação recebe `resizable: false`; seções inseríveis no estilo Notion recebem `resizable: true`.
**Rationale:** O layout pai descreve template e modo de interação; drag só atualiza índices vizinhos sem transformar a mancha de página em seção.

### Decision: frações que somam 1 (não pixels)
**Context:** Largura da mancha muda com margens/zoom; pixels absolutos quebram.  
**Decision:** Persistir frações `[0,1]` com soma ≈ 1; converter para `grid-template-columns` via `minmax(0, ${w}fr)`. Default omitido ou `1/n`.  
**Rationale:** Independente da largura do container; fácil comparar com ratios aside (`0.25/0.75` ≈ `1-3`).

### Decision: NodeView no `columnLayout` para handles
**Context:** `renderHTML` puro não captura pointer drag nem overlays entre células.  
**Options:** (1) plugin ProseMirror de decorations — (2) NodeView Svelte no layout — (3) handles CSS-only sem persistência.  
**Decision:** **(2)** `ColumnLayoutView.svelte` via `SvelteNodeViewRenderer`, somente quando `resizable: true`. Conteúdo das colunas continua via `NodeViewContent` / estrutura de nodes `column`; a mancha não redimensionável mantém o DOM padrão.
**Rationale:** Já é o padrão do projeto; fácil amarrar `updateAttributes` / comando no fim do drag.

### Decision: atualização durante drag vs commit no pointerup
**Context:** TipTap/ProseMirror: muitas transações no mousemove poluem history.  
**Decision:** Durante o drag, atualizar só CSS local (state do NodeView). No `pointerup`, chamar `setColumnWidths` **uma vez** (uma entrada de undo). Cancelar (Esc / pointer cancel) descarta o preview.  
**Rationale:** Undo granular por gesto; performance estável.

### Decision: min width e normalização
**Decision:** Clamp por coluna `MIN_FRACTION = 0.15` (ajustável). Helpers `normalizeWidths(widths, count)` e `applyGutterDelta(widths, index, delta)` em módulo puro testável (`columnWidths.ts`). Ao criar/redimensionar contagem via `buildPageContentForColumns`, gerar `widths` iguais de comprimento `count`.
**Rationale:** Evita colunas inutilizáveis; um lugar só para a matemática.

### Decision: `asideLayout` permanece; comparação só na demo
**Decision:** Não unificar schemas neste change. Demo mostra `columnLayout` 1:1, `columnLayout` ~1:3 e um `asideLayout` existente. Decisão de substituição fica para depois do experimento.  
**Rationale:** Escopo do `EXPERIMENT.md`; reduz risco de regressão.

### Decision: colunas redimensionáveis vazias colapsam
**Decision:** A extensão `resizableColumnsCollapse` remove uma coluna de seção `columnLayout` com `resizable: true` quando ela fica efetivamente vazia, preservando a estrutura da mancha (`resizable: false`).
**Rationale:** Evita gutters e células vazias persistentes sem confundir esse comportamento com a transformação de colunas da Diagramação.

### Decision: sem dependência nova
**Decision:** Pointer events nativos + CSS Grid; sem lib de resize.  
**Rationale:** Regra do projeto; gesto é simples (1 eixo).

## Risks / Trade-offs

- **[Risk]** NodeView em `columnLayout` pode interferir em seleção/drag-handle de blocos internos → **Mitigation:** handles só numa faixa estreita do gutter (`pointer-events` localizados); manter `skipColumnLayout` / prioridades de hit-test existentes.
- **[Risk]** Mudar largura muda wrap e pode gerar overflow → **Mitigation:** `PageOverflowIndicator` mede e decora overflow; `columnStructure.ts` / `buildPageContentForColumns` continuam responsáveis apenas pela estrutura da mancha.
- **[Risk]** Documentos antigos sem `widths` → **Mitigation:** default igual; parse tolerante.
- **[Trade-off]** Frações livres não replicam o “estilo box” do aside (borda/fundo da lateral) → aceitável no experimento; unificação visual seria change separado.

## Migration Plan

1. Implementar helpers + attrs + comando (docs antigos continuam válidos).
2. Ligar NodeView + CSS.
3. Atualizar `buildPageContentForColumns` em `columnStructure.ts` para criar a mancha com larguras iguais e `resizable: false`.
4. Atualizar `demoContent`.
5. Rollback: reverter branch; JSON com `widths` é ignorável se o attr for removido do schema (ou ignorado no parse).

## Open Questions

- Após o experimento: migrar `asideLayout` → `columnLayout`+`widths`+estilo, ou manter aside como primitive semântica (box lateral)?
- `MIN_FRACTION` em fração vs px mínimos da mancha?
- O indicador de overflow é suficiente após resize, ou a paginação automática será uma evolução futura?
