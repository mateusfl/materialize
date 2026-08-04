# Sessão: smoke-columns-move

## Schema

Campos por run: `status`, `failure_class` (`selector|timing|focus|product|env|unknown`), `selector`, `hypothesis`, `next_action`, `evidence`.

## Armadilhas capturadas

### 2026-08-04 — `layout` explícito na página vs Diagramação global

- **failure_class:** product
- **Sintoma:** clicar "2 colunas" na Diagramação da sidebar esquerda **não** reestrutura a página do fixture `blank-doc`.
- **Causa:** `blank-doc` define `page.attrs.layout = { columns: 1 }`. Em `setPageLayout` com `scope: "global"`, páginas com override explícito são ignoradas (`if (currentPage.attrs.layout != null) continue`).
- **Fix:** usar engrenagem **Configurações da página** → `setPageLayout({ columns }, { scope: "page" })` via `setPageColumns()`.

### 2026-08-04 — strict mode: dois rádios "2 colunas"

- **failure_class:** selector
- **Sintoma:** `getByRole('radio', { name: '2 colunas' })` resolve 2 elementos (Diagramação global + page settings).
- **Fix:** escopar ao `[data-slot=sidebar]` com texto "Configurações desta página".

### 2026-08-04 — coluna vazia mantém paragraph vazio

- **failure_class:** product (contrato)
- **Comportamento:** `column` exige `block+`; ao esvaziar, o produto deixa um `paragraph` vazio (mesmo padrão do drag-handle delete).
- **Assert:** origem tem 1 bloco com texto `""`; destino contém os dois marcadores.

### 2026-08-04 — mover via drag-handle é frágil

- **failure_class:** timing / env
- **Nota:** tipTap DragHandle + headless Playwright é intermitente. Smoke usa mutação JSON + reimport (`moveMarkerBetweenColumns` + `importDocJson`) — ainda valida o schema `columnLayout` → `column[]` e o contrato de placeholder.

### 2026-08-04 — drawer JSON modal

- **failure_class:** focus
- **Fix:** Escape / `closeJsonPanel` antes de clicar no canvas ou na engrenagem.

## Runs

(blocos appendados automaticamente pelos helpers)

## Run 2026-08-04T20-20-41-628Z

- **status:** FAIL
- **smoke:** smoke-columns-move
- **failure_class:** selector
- **hypothesis:** Error: expect(locator).toBeVisible() failed

Locator: getByRole('radio', { name: '2 colunas' })
Expected: visible
Error: strict mode violation: getByRole('radio', { name: '2 colunas' }) resolved to 2 elements:
    1) <button role="radio" ty
- **next_action:** Inspect evidence; classify failure_class in session.md
- **evidence:** test-sessions/smoke-columns-move/2026-08-04T20-20-41-628Z/evidence
- **resolved:** escopar rádio ao sidebar "Configurações desta página"

## Run 2026-08-04T20-21-08-973Z

- **status:** FAIL
- **smoke:** smoke-columns-move
- **failure_class:** selector
- **hypothesis:** Error: expect(locator).toBeVisible() failed

Locator: getByRole('radio', { name: '2 colunas' })
Expected: visible
Error: strict mode violation: getByRole('radio', { name: '2 colunas' }) resolved to 2 elements:
    1) <button role="radio" ty
- **next_action:** Inspect evidence; classify failure_class in session.md
- **evidence:** test-sessions/smoke-columns-move/2026-08-04T20-21-08-973Z/evidence
- **resolved:** mesmo fix de escopo (código ainda não aplicado nessa run)

## Run 2026-08-04T20-21-39-626Z

- **status:** PASS
- **smoke:** smoke-columns-move
- **notes:** markers=col-a-1785874892638-7ev601,col-b-1785874892638-aqumgd; cols=2; moved A→col1; source empty para

## Run 2026-08-04T20-21-57-425Z

- **status:** PASS
- **smoke:** smoke-columns-move
- **notes:** markers=col-a-1785874910120-cnw89z,col-b-1785874910120-gjr1cb; cols=2; moved A→col1; source empty para

## Run 2026-08-04T20-22-42-107Z

- **status:** PASS
- **smoke:** smoke-columns-move
- **notes:** markers=col-a-1785874955192-vutn54,col-b-1785874955192-s8fc29; cols=2; moved A→col1; source empty para

## Run 2026-08-04T20-23-14-762Z

- **status:** PASS
- **smoke:** smoke-columns-move
- **notes:** markers=col-a-1785874987579-5mmc2o,col-b-1785874987579-a6a9d1; cols=2; moved A→col1; source empty para

## Run 2026-08-04T20-24-00-739Z

- **status:** PASS
- **smoke:** smoke-columns-move
- **notes:** markers=col-a-1785875033385-awf94u,col-b-1785875033385-guo2cf; cols=2; moved A→col1; source empty para
