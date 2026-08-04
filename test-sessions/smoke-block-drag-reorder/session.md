# Sessão: smoke-block-drag-reorder

## Schema

Campos por run: `status`, `failure_class` (`selector|timing|focus|product|env|unknown`), `selector`, `hypothesis`, `next_action`, `evidence`.

## Escopo P0

- Página **flat** (sem colunas): 3 parágrafos → arrastar o primeiro para **depois** do terceiro via grip TipTap.
- Assert na ordem do JSON (`pageTopLevelBlockTexts`).
- **Não** cobre drag entre colunas (smoke separado / JSON mutate).

## Armadilhas

- `dragTo` com `targetPosition` no *fim* do parágrafo C ainda cai como **before** (ordem B,A,C). Para **after**, soltar com `mouse` em `box.y + box.height + 16` (além da borda inferior).
- Grip: movimento ≤4px abre o menu em vez de drag — o helper move ≥10px no eixo Y antes do trajeto.
- Fechar o JSON panel (`Escape`) antes do hover; drawer modal bloqueia o canvas.
- Describe com `retries: 1` — DnD TipTap DragHandle é o path mais flaky do harness.

## Runs

(blocos appendados automaticamente pelos helpers)

## Run 2026-08-04T20-58-01-757Z

- **status:** FAIL
- **smoke:** smoke-block-drag-reorder
- **failure_class:** unknown
- **hypothesis:** Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

  Array [
    "drag-b-1785877078045-d4n772",
-   "drag-c-1785877078045-rzd3gl",
    "drag-a-1785877078045-aqsi2n",
+   "drag-c-1785877078045-rzd3gl
- **next_action:** Inspect evidence; classify failure_class in session.md
- **evidence:** test-sessions/smoke-block-drag-reorder/2026-08-04T20-58-01-757Z/evidence

## Run 2026-08-04T20-58-06-017Z

- **status:** FAIL
- **smoke:** smoke-block-drag-reorder
- **failure_class:** unknown
- **hypothesis:** Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

  Array [
    "drag-b-1785877082197-k5y2te",
-   "drag-c-1785877082197-vvjk5g",
    "drag-a-1785877082197-o1ymmg",
+   "drag-c-1785877082197-vvjk5g
- **next_action:** Inspect evidence; classify failure_class in session.md
- **evidence:** test-sessions/smoke-block-drag-reorder/2026-08-04T20-58-06-017Z/evidence

## Run 2026-08-04T20-58-54-378Z

- **status:** PASS
- **smoke:** smoke-block-drag-reorder
- **notes:** gesture dragTo; order B,C,A; markers=drag-a-1785877130512-jbxf47,drag-b-1785877130512-o9t4nb,drag-c-1785877130512-uolo10

## Run 2026-08-04T20-59-14-659Z

- **status:** PASS
- **smoke:** smoke-block-drag-reorder
- **notes:** gesture dragTo; order B,C,A; markers=drag-a-1785877150684-ybx4sh,drag-b-1785877150684-3iklul,drag-c-1785877150684-r57ngc
