# Sessão: smoke-block-drag-columns

## Schema

Campos por run: `status`, `failure_class` (`selector|timing|focus|product|env|unknown`), `selector`, `hypothesis`, `next_action`, `evidence`.

## Escopo P1

- Página com **2 colunas** (page settings): texto A na col0, B na col1.
- **Gesto** drag-handle: A → depois de B na col1.
- Assert: origem com paragraph vazio; destino `[B, A]`.
- Contrato JSON (sem gesto) permanece em `smoke-columns-move`.

## Armadilhas

- Setup de colunas: page settings (não Diagramação global) — ver `smoke-columns-move`.
- DnD / JSON drawer: ver helpers (`dragBlockIntoColumn`); não re-listar aqui.

## Runs

(blocos appendados automaticamente pelos helpers)

## Run 2026-08-04T21-32-36-646Z

- **status:** PASS
- **smoke:** smoke-block-drag-columns
- **notes:** gesture dragIntoColumn; A after B in col1; markers=drag-col-a-1785879151090-hncaci,drag-col-b-1785879151090-gw3pzw

## Run 2026-08-04T21-33-03-770Z

- **status:** PASS
- **smoke:** smoke-block-drag-columns
- **notes:** gesture dragIntoColumn; A after B in col1; markers=drag-col-a-1785879177688-dk8bmu,drag-col-b-1785879177688-ukbwqn

## Run 2026-08-04T21-42-14-903Z

- **status:** PASS
- **smoke:** smoke-block-drag-columns
- **notes:** gesture dragIntoColumn; A after B in col1; markers=drag-col-a-1785879729180-syyy61,drag-col-b-1785879729180-8m9xmt
