# Sessão: smoke-authoring-journey

## Schema

Campos por run: `status`, `failure_class` (`selector|timing|focus|product|env|unknown`), `selector`, `hypothesis`, `next_action`, `evidence`.

## Escopo

Jornada: blank → 2 colunas → **slash** Título H1 + texto → parágrafo na col1 → **drag** heading para col1 → **outline** (expandir Colunas) → navegar Página 2/1.

Asserts de contrato (coluna vazia, ordem B→H) podem espelhar outros smokes. Lógica de slash/outline deve viver em helpers.

## Armadilhas

- **Absorvido (helper):** `blockByMarker` só buscava `p` — headings são `h1`…; drag do H1 falhava. Fix em `revealBlockDragGrip` / `blockByMarker`.
- **Absorvido (helper):** pick do slash por **click** no option pode race com o plugin Suggestion e engolir prefixo do texto seguinte no range `/query`. `insertBlockViaSlash` usa filtro + **Enter**.
- DnD / JSON drawer / page-settings colunas: já cobertos por helpers e `smoke-columns-move` — não re-listar.

## Runs

(blocos appendados automaticamente pelos helpers)

## Run 2026-08-04T21-55-44-196Z

- **status:** FAIL
- **smoke:** smoke-authoring-journey
- **failure_class:** unknown
- **hypothesis:** Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
- **next_action:** Inspect evidence; classify failure_class in session.md
- **evidence:** test-sessions/smoke-authoring-journey/2026-08-04T21-55-44-196Z/evidence

## Run 2026-08-04T21-55-58-990Z

- **status:** FAIL
- **smoke:** smoke-authoring-journey
- **failure_class:** unknown
- **hypothesis:** Error: expect(locator).toBeVisible() failed

Locator: getByTestId('editor-canvas').locator('.ProseMirror p').filter({ hasText: 'jour-h-1785880544644-x0e1jx' }).first()
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log
- **next_action:** Inspect evidence; classify failure_class in session.md
- **evidence:** test-sessions/smoke-authoring-journey/2026-08-04T21-55-58-990Z/evidence

## Run 2026-08-04T21-57-56-456Z

- **status:** PASS
- **smoke:** smoke-authoring-journey
- **notes:** slash H1; drag H→col1; outline H1+B; nav pages; markers=jour-h-1785880669658-stgl8o,jour-b-1785880669658-ghs96s

## Run 2026-08-04T21-58-25-573Z

- **status:** PASS
- **smoke:** smoke-authoring-journey
- **notes:** slash H1; drag H→col1; outline H1+B; nav pages; markers=jour-h-1785880698726-343d2r,jour-b-1785880698726-7ku2iz
