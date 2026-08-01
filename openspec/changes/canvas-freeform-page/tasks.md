## 1. Schema (pivot texto/imagem)

- [x] 1.1 `freeformBlock` atom: `kind` text|image, geom, `text`/`src`/`alt` — sem `content` TipTap
- [x] 1.2 Atualizar `insertFreeformPage` / insert texto / insert imagem
- [x] 1.3 Testes: legado flow; round-trip texto com coords negativas; imagem com src

## 2. Runtime NodeView

- [x] 2.1 View texto: bbox + handles quando selecionado; double-click → contenteditable; Esc/blur → `attrs.text`
- [x] 2.2 Move + resize + delete se bbox total fora (coords negativas ok)
- [x] 2.3 View imagem: render `src`, mesmos gestos de move/resize/delete
- [x] 2.4 Garantir que `/` não abre slash TipTap na edição freeform

## 3. UI

- [x] 3.1 Botões inserir texto / imagem na página freeform (rail ou sidebar)
- [x] 3.2 Manter isolamento diagramação flow / overflow

## 4. Demo e docs

- [x] 4.1 Atualizar `references/freeform-page.reference.html` para texto/imagem (sem TipTap)
- [x] 4.2 Notar demo de vídeo + frames em `references/demo-frames/`
- [x] 4.3 `bun run check` + testes freeform
