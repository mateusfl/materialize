## Why

O produto precisa de edição e PDF o mais próximos possível. O preview CSS não pode ser a autoridade de impressão, e o spike TipTap→diagramador (branch `explore/pdf-export-fidelity`) mostrou que um adaptador que vira mini motor de layout falha no contrato (fail-closed, overflow, freeform). Agora congelamos a **representação intermediária** como verdade visual compartilhada pela prova lado a lado e pelo PDF. Pesquisa: `search/07-pdf-export-fidelity.md` (pivotagem 2026-08-08).

## What Changes

- Introduzir capability **page-ir**: contrato mínimo da representação intermediária (`IrDocument` / páginas / caixas text|image / chrome / diagnostics).
- Introduzir capability **print-proof**: prova lado a lado no editor (edição CSS | prova a partir da IR → DisplayList/PDF), com rótulos e aviso de overflow/degraded.
- Introduzir capability **pdf-export**: export PDF pelo mesmo pipeline da prova (compile TipTap → IR → lower diagramador WASM), fail-closed / degraded explícito; freeform entra na IR (não fica unsupported eterno).
- Fechar o papel do CSS do miolo como superfície de composição, não como promessa de impressão (documentado; sem reescrever o PageView nesta change além do necessário para a prova).
- Reusar `$lib/export` (WASM client, measure, fontes Roboto); **não** portar o adaptador monolítico da exploração.

## Non-goals

- Motor tipográfico/PDF greenfield.
- Substituir o miolo TipTap/CSS pela prova interativa (hit-testing na DisplayList).
- `autoFlow` / paginação automática entre páginas Materialize.
- Paridade pixel-perfect com className Tailwind de callouts.
- Cobrir todos os blocos pedagógicos na primeira iteração (MVP: flow heading/paragraph + chrome; freeform texto/imagem mínimo na IR).
- Alterar o crate diagramador salvo gap bloqueador.

## Capabilities

### New Capabilities

- `page-ir`: schema e regras da representação intermediária da página (autoridade visual).
- `print-proof`: prova lado a lado edição | IR→render.
- `pdf-export`: export PDF via IR + diagramador WASM (mesmo caminho da prova).

### Modified Capabilities

- _(nenhuma — specs existentes de páginas/blocos não mudam requisitos de edição; a IR é camada derivada)_

## Impact

- Código: `$lib/ir` (tipos + compile), `$lib/export` (lower + lifecycle WASM), shell em `$lib/components/editor` (painel de prova).
- Docs: manual `/docs` (já alinhado na branch); OpenSpec desta change.
- Dependência: WASM diagramador já no repo; sem nova dependência npm prevista.
- Spike: `explore/pdf-export-fidelity` permanece referência; produto nesta branch.
