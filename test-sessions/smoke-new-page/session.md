# Sessão: smoke-new-page

## Schema

Campos por run: `status`, `failure_class` (`selector|timing|focus|product|env|unknown`), `selector`, `hypothesis`, `next_action`, `evidence`.

## Armadilhas capturadas

### 2026-08-04 — strict mode em `getByText('Materialize')`

- **failure_class:** selector
- **Sintoma:** strict mode violation (sidebar + chrome).
- **Fix:** subtítulo único / helpers com `data-testid`.

### 2026-08-04 — drawer JSON intercepta cliques no chrome

- **failure_class:** focus (overlay)
- **Sintoma:** botões do chrome inacessíveis com drawer `aria-modal` aberto.
- **Fix:** fechar com `Escape` (`closeJsonPanel`), não clicar no toggle por baixo do overlay.

## Runs

(blocos appendados automaticamente pelos helpers)

## Run 2026-08-04T20-11-47-298Z

- **status:** FAIL
- **smoke:** smoke-new-page
- **failure_class:** unknown
- **hypothesis:** [31mTest timeout of 60000ms exceeded.[39m
- **next_action:** Inspect evidence; classify failure_class in session.md
- **evidence:** test-sessions/smoke-new-page/2026-08-04T20-11-47-298Z/evidence

## Run 2026-08-04T20-13-11-215Z

- **status:** FAIL
- **smoke:** smoke-new-page
- **failure_class:** unknown
- **hypothesis:** [31mTest timeout of 60000ms exceeded.[39m
- **next_action:** Inspect evidence; classify failure_class in session.md
- **evidence:** test-sessions/smoke-new-page/2026-08-04T20-13-11-215Z/evidence

## Run 2026-08-04T20-13-46-063Z

- **status:** PASS
- **smoke:** smoke-new-page
- **notes:** marker=e2e-smoke-1785874424012-04vzwn; pages=2

## Run 2026-08-04T20-21-52-499Z

- **status:** FAIL
- **smoke:** smoke-new-page
- **failure_class:** unknown
- **hypothesis:** Error: expect(received).toContain(expected) // indexOf

Expected substring: "e2e-smoke-1785874910143-n76s8m"
Received string:    "{
  \"type\": \"doc\",
  \"attrs\": {
    \"version\": 1,
    \"pageDefaults\": {
      \"format\": \"A4\",
  
- **next_action:** Inspect evidence; classify failure_class in session.md
- **evidence:** test-sessions/smoke-new-page/2026-08-04T20-21-52-499Z/evidence

## Run 2026-08-04T20-22-44-614Z

- **status:** PASS
- **smoke:** smoke-new-page
- **notes:** marker=e2e-smoke-1785874962195-0oiave; pages=2

## Run 2026-08-04T20-23-09-758Z

- **status:** PASS
- **smoke:** smoke-new-page
- **notes:** marker=e2e-smoke-1785874987603-a6d2en; pages=2
