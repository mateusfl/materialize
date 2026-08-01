## Why

Autores precisam de diagramação com **posicionamento livre** de texto e imagens (fora do fluxo A4). O padrão espacial (coords absolutas + edit in-place) resolve isso. Um spike com TipTap aninhado nos cards mostrou custo alto (slash, foco, Nesting) sem ganho nesta etapa — o foco do MVP freeform é **manipulação de texto e imagens** estilo Canva/Figma (ver demo gravada).

## What Changes

- Página freeform (`page.attrs.mode`) com viewport **fixo** (origem topo-esquerdo; **sem câmera**)
- Objetos espaciais `freeformBlock` com `kind: text | image`, geometria `x,y,w,h` (**coords negativas** ok) e conteúdo em **attrs** (`text` / `src`) — **não** fragmento TipTap aninhado
- Double-click em texto → edição DOM (`contenteditable`); view/seleção com bbox e handles de resize
- Soltar com bbox **inteiro** fora → delete; overhang parcial permanece
- UI: “Nova página livre”, inserir texto/imagem na página freeform
- Páginas flow intactas

## Non-goals

- Câmera (pan/zoom)
- Aninhar blocos pedagógicos TipTap (callout, activity, slash catalog) dentro de objetos freeform nesta etapa
- Editor TipTap completo / bubble menu / marks ricos no objeto freeform (formatação avançada = follow-up; MVP = texto plano editável)
- Rotação (visível na demo de referência externa; adiada)
- tldraw/Konva; freehand; DnD cross-mode; PDF final; Pretext no caminho crítico

## Capabilities

### New Capabilities

- `freeform-canvas-page`: página freeform com objetos texto/imagem posicionados, ciclo view ↔ edit DOM simples, serialização no JSON

### Modified Capabilities

- `document-pages`: inserção/reconhecimento de páginas freeform no `doc > page+`

## Impact

- Código: `freeformBlock` atom + NodeView; `PageView` freeform; UI de inserção
- JSON: `mode`, geometria, `kind`, `text`/`src` — sem content TipTap dentro do bloco
- Specs/design/tasks alinhados à pivotagem
- Referência: `references/` + frames da demo em `references/demo-frames/`
- Contexto de spike: mover coords OK; TipTap/slash dentro do card **não** — abandonado de propósito nesta etapa
