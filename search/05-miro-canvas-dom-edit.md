# Canvas render ↔ DOM edit (estilo Miro)

Fonte: pesquisa web em apoio à change `canvas-freeform-page` (engenharia Miro, tldraw, Excalidraw e clones TipTap).

## Padrão

Ciclo de dois modos:

1. **View** — objetos no mundo da câmera (pan/zoom), pintados (Canvas 2D, SVG ou HTML transformado). Sem caret nativo no canvas.
2. **Edit** — double-click/Enter: esconde o item de view e monta editor DOM real (`textarea`, Ace, TipTap) nas mesmas coordenadas.
3. **Commit** — blur/Esc serializa de volta ao modelo; view re-renderiza.

Miro documenta isso para texto e code block ([Why we developed a code block widget](https://medium.com/miro-engineering/why-we-developed-a-code-block-widget-in-miro-f6c5ec23085c)). Para *desenhar* rich HTML no canvas, passaram por `foreignObject` → SVG → imagem e depois motor próprio de `fillText` ([How we learned to draw text on HTML5 Canvas](https://medium.com/miro-engineering/how-we-learned-to-draw-text-on-html5-canvas-9f5613e64f5)).

**Invariante:** modelo espacial + view performática + edit via DOM. Não exige Canvas 2D para shapes — tldraw usa HTML/SVG para shapes e Canvas só para overlays.

## Estratégias

| Estratégia | Prós | Contras |
|------------|------|---------|
| **A** Canvas 2D + overlay DOM (Miro, Excalidraw, Konva) | Escala; pan/zoom barato | Fidelity tipográfica difícil; CSS `transform` quebra editores baseados em `getBoundingClientRect` |
| **B** HTML/SVG shapes + câmera CSS (tldraw) | View e edit compartilham tipografia → alta fidelity; TipTap real | Culling com muitos nós; scrollIntoView pode puxar o canvas |
| **C** Híbrido: canvas para gráficos + DOM permanente para cards (xyflow/GetSticky) | Rich text sem swap visual | Sync de coords; z-order |
| **D** SVG `foreignObject` | HTML no vetorial | Fonts externas, quirks; Miro abandonou como path principal |
| **E** Canvas-only + caret sintético | Controle total | Overkill; a11y/IME pesados |

## Integridade (armadilhas)

- Jump visual view↔edit → mesma stack tipográfica, width efetiva compartilhada, hide shape durante edit.
- Zoom no editor → preferir zoom no **world layer**, não `scale` no ProseMirror isolado (Miro rejeitou CodeMirror por isso).
- Pan durante edit → lock câmera ou reposicionar overlay a cada frame.
- contentEditable `scrollIntoView` → `overflow: hidden` no host ([tldraw #7797](https://github.com/tldraw/tldraw/issues/7797)).
- Undo → sessão de edit = uma transação no histórico.
- Evitar `foreignObject` como render principal.

## Refs úteis

- Miro: [code block](https://medium.com/miro-engineering/why-we-developed-a-code-block-widget-in-miro-f6c5ec23085c), [Ace no canvas](https://medium.com/miro-engineering/how-we-integrated-a-code-editor-on-the-miro-canvas-a41e0eff7f21), [draw text](https://medium.com/miro-engineering/how-we-learned-to-draw-text-on-html5-canvas-9f5613e64f5)
- [Excalidraw textWysiwyg](https://github.com/excalidraw/excalidraw/blob/master/packages/excalidraw/wysiwyg/textWysiwyg.tsx)
- [tldraw](https://tldraw.dev/), [GetSticky (xyflow+TipTap)](https://github.com/techfulness/getsticky)

## Recomendação Materialize

- Novo **tipo de página isolado** (`mode: "canvas"` / `canvasPage`), sem misturar com `columnLayout`/fluxo A4 na v1.
- Preferir **estratégia B/C (DOM-first)** + TipTap no bloco — não canvas-only `fillText` + caret sintético.
- Conteúdo TipTap por bloco; câmera `{ x, y, zoom }`; filhos com `x, y, w, h, zIndex`.
- Zoom no world layer; lock câmera no edit; commit = uma transaction.
- Export PDF: snapshot ou frames absolutos — não assumir o pipeline tipográfico A4.
- Spike: 1 sticky TipTap arrastável → multi-select/resize → serialização JSON → freehand/tldraw depois.

Ver também `04-pretext-canvas-page.md` (medição de texto / overflow, não motor de cena).
