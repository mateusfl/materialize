# Metodologia E2E (Playwright)

Objetivo: smokes determinísticos + contrato legível por agentes. TipTap é frágil; preferimos JSON do doc e helpers.

## Princípios

1. Preferir estado do documento (painel JSON / fixture) a detalhes de NodeView.
2. UI só no gesto necessário; evitar drag/slash no smoke inicial.
3. Marcadores únicos (`uniqueMarker()`).
4. Em FAIL: Playwright grava screenshot/video; `archiveFailureEvidence` copia para `test-sessions/<smoke>/<runId>/evidence/` e anexa bloco em `session.md`.
5. Classificar falhas: `selector | timing | focus | product | env | unknown`.

### Regras para agentes (iteração E2E)

- **Não editar smokes** para fazer o teste passar. Se o assert expressa um contrato útil e a UI falha, corrigir **produto** ou **helpers** (`e2e/helpers/`), não afrouxar o teste.
- Duplicar asserts de **contrato/regra de negócio** entre smokes é ok (ex.: coluna vazia deixa paragraph placeholder). **Não** duplicar lógica auxiliar de gesto/seleção — estender o helper.
- Em `session.md`, documentar só armadilhas **ainda abertas** ou descobertas novas. Se o fix já entrou no helper/produto, **não** recopiar a armadilha em outros smokes — cite o helper (ex.: `dragBlockRelativeTo` / `performGripPointerDrag`).
- DnD TipTap: usar `dragBlockRelativeTo` / `dragBlockIntoColumn` (offset “after”, armamento do grip e fechamento do JSON já estão no helper). Não reimplementar `dragTo`/coords nos `.e2e.ts`.

## Harness

| Peça | Caminho |
|------|---------|
| Helpers | `e2e/helpers/` (`gotoEditor`, `loadFixture`, `insertPage`, …) |
| Fixtures | `e2e/fixtures/blank-doc.json` |
| Resultados machine-readable | `test-results/results.json` |
| Sessões | `test-sessions/<smoke>/session.md` |

### `data-testid` estáveis

- `editor-root`, `editor-canvas`
- `page-node`
- `toggle-json-panel`, `doc-json-import`, `doc-json-preview`
- `insert-page`, `insert-freeform-page`
- `block-drag-grip` (TipTap drag-handle grip)

Slash / outline: preferir roles (`listbox`/`option`, `tree` “Estrutura do documento”, `Ir para Página N`) via helpers — sem `data-testid` extra nesta jornada.

## Comandos

```bash
bun run test:e2e:install          # chromium (uma vez)
bun run test:e2e                  # build + preview (default)
bun run test:e2e:ci               # CI=1 (retries, sem reuse frouxo)
bun run test:e2e:iter             # vite dev + reuse (iteração rápida; suba o port se já estiver ocupado)
bunx playwright test --ui
bunx playwright show-report
```

Env úteis: `PW_WEB_SERVER=dev|preview`, `PW_REUSE=1`, `PW_BASE_URL=…`.

## Smokes

- `e2e/smoke-new-page.e2e.ts` — fixture blank → nova página → digitar → JSON.
- `e2e/smoke-columns-move.e2e.ts` — blank → 2 colunas (page settings) → texto por coluna → move bloco (JSON) → origem vazia, destino com ambos.
- `e2e/smoke-block-drag-reorder.e2e.ts` — 3 parágrafos flat → **gesto** drag-handle (A após C) → ordem B,C,A.
- `e2e/smoke-block-drag-columns.e2e.ts` — 2 colunas → **gesto** drag-handle (A da col0 após B na col1) → origem vazia, destino B,A.
- `e2e/smoke-authoring-journey.e2e.ts` — slash H1 + drag entre colunas + outline (expandir) + navegar páginas.
