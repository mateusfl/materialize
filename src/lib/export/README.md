# `$lib/export` — render diagramador (WASM)

Cliente WebAssembly do crate **diagramador** (repo irmão `material-editor`) e utilitários de medida/imagem.

Na arquitetura alvo, este módulo **não** é a ponte TipTap→PDF. A autoridade visual é a **representação intermediária** da página (`$lib/ir`). Aqui vive:

- pin + artefatos WASM (`wasm/`)
- `diagramadorClient` (`ensureDiagramadorReady`, `layoutDiagramadorJson`, `renderDiagramadorPdf`, `addImage`/`addFont`)
- `measure` (alturas a partir da DisplayList)
- `imageSize` / `units` / `constants`

O spike TipTap→Document direto permanece só na branch `explore/pdf-export-fidelity`.

## Comandos

```bash
bun run export:wasm   # rebuild a partir do pin em MATERIAL_EDITOR_PIN.txt
bun run test:unit     # inclui measure.test.ts
```

## Fontes

Faces Roboto em `static/fonts/` — mesmas usadas no preview da página e registradas no WASM.
