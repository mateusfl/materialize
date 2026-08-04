## Why

Autores precisam de diagramação com **posicionamento livre** de texto e imagens (fora do fluxo A4). O padrão espacial (coords absolutas + edit in-place) resolve o canvas; o texto **flui ao redor das imagens**; e o chrome de edição aproxima a demo Canva (handles, rotação, tipografia do bloco, obstáculos por forma).

## What Changes

- Página freeform (`page.attrs.mode`) com viewport **fixo** (origem topo-esquerdo; **sem câmera**)
- Objetos espaciais `freeformBlock` com `kind: text | image`, geometria `x,y,w,h`, **`rotation`**, tipografia do bloco (`fontFamily`, `fontSize`, `color`, `textAlign`, …) e payload em attrs — **não** fragmento TipTap aninhado
- Double-click em texto → edição DOM; view/seleção com bbox e **8 handles** + handle de **rotação**
- Soltar com AABB **inteiro** fora → delete; overhang parcial permanece
- UI: “Nova página livre”, inserir texto/imagem; **toolbar de formatação** do bloco texto
- Texto freeform reage a imagens como obstáculos (Pretext + carve); obstáculos usam **hull/alpha** (SVG/raster) com fallback para bbox
- Páginas flow intactas

## Non-goals

- Câmera (pan/zoom)
- Aninhar blocos pedagógicos TipTap / slash dentro de objetos freeform
- Marcas rich misturadas no mesmo bloco (bold parcial etc.) — só estilo **do bloco** inteiro
- Multi-slot na mesma linha (texto dos dois lados)
- tldraw/Konva; freehand; DnD cross-mode; PDF final
- Texto-obstáculo para outro texto
- Remoção forçada de `zIndex` / motor de camadas

## Capabilities

### New Capabilities

- `freeform-canvas-page`: página freeform com objetos texto/imagem, ciclo view ↔ edit, handles, rotação, tipografia, serialização JSON
- `freeform-dynamic-layout`: fluxo de texto ao redor de imagens (Pretext + band carving + hull)

### Modified Capabilities

- `document-pages`: inserção/reconhecimento de páginas freeform no `doc > page+`

## Impact

- Código: NodeViews freeform; facade Pretext; carve/hull; toolbar
- Dependência: `@chenglou/pretext` no npm
- JSON: `mode`, geom, `rotation`, tipografia, `text`/`src` — layout wrap derivado
- Specs/design/tasks + search alinhados
