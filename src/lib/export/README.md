# `$lib/export` — render diagramador (WASM)

Cliente WebAssembly do crate **diagramador** (repo irmão `material-editor`) e utilitários de medida/imagem.

A autoridade visual é a **representação intermediária** (`$lib/ir`). Este módulo faz lower/render via WASM:

- pin + artefatos WASM (`wasm/`)
- `diagramadorClient` (`beginDiagramadorJob`, `reloadDiagramadorFonts`, `renderDiagramadorPdf`, …)
- `job` — fila/mutex; cada job faz `clearResources` + re-fontes
- `imageBytesCache` — bytes de imagem por URL entre jobs (evita re-fetch na prova)
- `exportDocumentPdf` / `renderProofPages` — compile→lower→PDF (prova = um PDF por `IrPage`)
- `paintPdfPage` — rasteriza PDF → canvas via PDF.js (prova sem flash). Worker em `static/pdfjs/` (`scripts/sync-pdfjs-worker.sh`). A rota do editor usa `ssr = false`.
- `measure` / `imageSize` / `units` / `constants`

O spike TipTap→Document direto permanece só na branch `explore/pdf-export-fidelity`.

## Comandos

```bash
bun run export:wasm   # rebuild a partir do pin em MATERIAL_EDITOR_PIN.txt
bun test src/lib/ir src/lib/export
```

## Fontes

Faces Roboto em `static/fonts/` — mesmas usadas no preview da página e registradas no WASM.
