## Why

Autores precisam de diagramação com **posicionamento livre** de texto e imagens (fora do fluxo A4). O padrão espacial (coords absolutas + edit in-place) resolve o canvas; o próximo salto de qualidade é o texto **fluir ao redor das imagens** na mesma página — equivalente editorial ao demo Pretext `dynamic-layout`, sem TipTap aninhado.

## What Changes

- Página freeform (`page.attrs.mode`) com viewport **fixo** (origem topo-esquerdo; **sem câmera**)
- Objetos espaciais `freeformBlock` com `kind: text | image`, geometria `x,y,w,h` (**coords negativas** ok) e conteúdo em **attrs** (`text` / `src`) — **não** fragmento TipTap aninhado
- Double-click em texto → edição DOM (`contenteditable`); view/seleção com bbox e handles de resize
- Soltar com bbox **inteiro** fora → delete; overhang parcial permanece
- UI: “Nova página livre”, inserir texto/imagem na página freeform
- **Texto freeform reage a imagens como obstáculos** (layout por faixa de linha + Pretext `layoutNextLine`), no espírito do demo `dynamic-layout`
- Páginas flow intactas

## Non-goals

- Câmera (pan/zoom)
- Aninhar blocos pedagógicos TipTap (callout, activity, slash catalog) dentro de objetos freeform nesta etapa
- Editor TipTap completo / bubble menu / marks ricos no objeto freeform (formatação avançada = follow-up; MVP = texto plano editável)
- Rotação (visível na demo de referência externa; adiada)
- tldraw/Konva; freehand; DnD cross-mode; PDF final
- Obstáculos com hull poligonal / alpha de imagem (v1 = bbox retangular das imagens)
- Texto-obstáculo para outro texto; só imagens obstaculizam texto
- Remoção explícita de `zIndex` / motor de camadas (se o wrap tornar empilhamento irrelevante, ótimo; não é prioridade forçar)

## Capabilities

### New Capabilities

- `freeform-canvas-page`: página freeform com objetos texto/imagem posicionados, ciclo view ↔ edit DOM simples, serialização no JSON
- `freeform-dynamic-layout`: fluxo de texto ao redor de imagens na página freeform (Pretext + band carving), espelhando o demo dynamic-layout

### Modified Capabilities

- `document-pages`: inserção/reconhecimento de páginas freeform no `doc > page+`

## Impact

- Código: `freeformBlock` atom + NodeView; `PageView` freeform; UI de inserção; facade Pretext + reflow ao mover/redimensionar imagem ou editar texto
- Dependência: `@chenglou/pretext` no npm (medição/`layoutNextLine`; geometria de carve adaptada dos demos, não exportada no pacote)
- JSON: `mode`, geometria, `kind`, `text`/`src` — layout wrap derivado em runtime
- Specs/design/tasks + search `04`/`06` alinhados
- Referência: `references/` + frames da demo em `references/demo-frames/`; demos Pretext `dynamic-layout` como paridade de produto
