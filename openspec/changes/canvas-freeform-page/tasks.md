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
- [x] 3.3 Modal de imagem (URL + FileDropZone) e insert com `src` real

## 4. Demo e docs (MVP espacial)

- [x] 4.1 Atualizar `references/freeform-page.reference.html` para texto/imagem (sem TipTap)
- [x] 4.2 Notar demo de vídeo + frames em `references/demo-frames/`
- [x] 4.3 `bun run check` + testes freeform

## 5. Dynamic layout (texto × imagens)

- [x] 5.1 Adicionar `@chenglou/pretext` e facade `$lib/editor/freeform/pretext.ts` (font CSS → string Pretext; prepare cache)
- [x] 5.2 Implementar carve local (intervalos por banda + slots) para obstáculos retangulares; testes unitários
- [x] 5.3 Layout de um bloco texto: `layoutNextLine` + lista de imagens da página → linhas `{x,y,text,width}` + `h` sugerido
- [x] 5.4 FreeformBlockView (texto): modo view renderiza linhas wrap; edit continua retangular; blur dispara reflow
- [x] 5.5 Ao mover/redimensionar imagem (ou texto), reflowar textos da mesma página freeform
- [x] 5.6 Auto-height: persistir `h` atualizado quando o layout exigir
- [x] 5.7 Atualizar `references/freeform-page.reference.html` + `search/04` com o comportamento wrap
- [x] 5.8 `bun run check` + testes de layout/carve; smoke manual texto+imagem intersectando

## 6. Chrome Canva-like (handles, rotação, tipografia, hull)

- [x] 6.1 Atualizar OpenSpec (proposal/design/specs) para handles, rotation, tipografia, hull
- [x] 6.2 Helpers de resize (8 handles, âncora oposta) + wire em FreeformBlockView
- [x] 6.3 Attr `rotation` + handle de giro (Shift=15°) + AABB para delete-fora
- [x] 6.4 Attrs de tipografia + FreeformTextToolbar + font/lineHeight no layout Pretext
- [x] 6.5 Portar hull/alpha (`wrapHull`) + polígono no carve com rotation; fallback rect
- [x] 6.6 Testes unitários + `bun run check` + smoke handles/rotação/toolbar/hull
