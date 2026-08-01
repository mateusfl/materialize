## Context

Materialize: `doc > page+` tipográfico A4. Change freeform adiciona página com posicionamento livre.

**Spike / pivot:** objetos atom texto/imagem (sem TipTap aninhado). Move, resize, edição contenteditable e insert de imagem já funcionam.

**Próximo salto:** replicar o comportamento do demo Pretext **`dynamic-layout`**: texto que flui ao redor de obstáculos. No Materialize freeform, obstáculos = **sempre imagens**; **sempre** os textos reagem a elas.

Fontes: `search/04-pretext-canvas-page.md`, pacote npm `@chenglou/pretext` (demos de referência no repo Pretext: `wrap-geometry.ts` / `dynamic-layout.ts`).

## Goals / Non-Goals

**Goals:**

- Página freeform + viewport fixo + coords (negativas ok) + delete se bbox total fora
- Objetos `text` e `image` com geometria persistida
- Texto: double-click → `contenteditable` → commit em `attrs.text`
- Imagem: posicionar/redimensionar; `attrs.src` via modal URL/upload
- Seleção visual com bbox + resize handles
- **View de texto com wrap ao redor dos bboxes das imagens que intersectam a região do texto** (padrão band + `layoutNextLine`)
- Reflow ao mover/redimensionar imagem ou ao alterar texto/largura do bloco de texto
- JSON round-trip estável (geometria + attrs; linhas derivadas)

**Non-Goals:**

- TipTap / slash / callout / activity dentro do objeto freeform
- Toolbar rica tipo Canva na v1
- Rotação; câmera; PDF
- Hull poligonal / shape-outside por alpha da imagem (v1 = retângulo `x,y,w,h` da imagem)
- Texto como obstáculo de outro texto
- Forçar remoção de camadas/`zIndex` no schema (não priorizar)

## Decisions

### 1. Página via `mode` (mantido)

`page.attrs.mode: "flow" | "freeform"`.

### 2. Viewport fixo (mantido)

Sem câmera; origem topo-esquerdo; clip `overflow: hidden`.

### 3. Objeto espacial atom (mantido)

`freeformBlock` atom: `kind: "text" | "image"`, `x,y,w,h,zIndex`, `text` / `src`/`alt`.

### 4. Edição de texto = DOM simples (mantido, com modo view wrap)

- Double-click → `contenteditable`; Esc/blur grava `attrs.text`.
- **View (não editando):** render das linhas produzidas pelo layout wrap (posições absolutas por linha dentro do bloco).
- **Edit:** região retangular simples (largura do bbox do texto), sem carve ao vivo; ao sair da edição, reflow com obstáculos. Evita caret frágil em linhas fragmentadas.

### 5. Geometria + delete (mantido)

Coords negativas; delete só se bbox inteiro fora.

### 6. Dynamic layout (novo)

- **Decisão:** integrar `@chenglou/pretext` (`prepareWithSegments` + `layoutNextLine`). Obstáculos = todos os `kind: image` da **mesma** página freeform cuja bbox intersecta a banda da linha dentro da região do texto (`x,y,w,h` do bloco texto).
- **Carve:** portar/adaptar lógica dos demos (`getRectIntervalsForBand` + `carveTextLineSlots`) para `$lib/editor/freeform/` (demos Pretext **não** estão no `exports` do pacote).
- **Região de fluxo:** o bbox do objeto texto é a coluna/área base; por faixa `[lineTop, lineTop+lineHeight)` calcula slots livres e escolhe o slot (v1: o mais largo; se vários, preferir o da esquerda).
- **Altura:** se o texto não couber em `h` após wrap, **crescer `h`** do bloco texto o suficiente para as linhas (auto-height); ao encolher conteúdo/largura, pode reduzir `h` até um mínimo.
- **Padding:** padding horizontal/vertical pequeno ao redor do rect da imagem (constante) para o texto não colar na foto.
- **Por quê Pretext:** métricas estáveis sem DOM; mesmo padrão do demo editorial; `prepare` só quando texto/fonte mudam, `layoutNextLine` no resize/move.

### 7. Camadas / zIndex

Wrap por geometria torna “quem está por cima” menos relevante para leitura. **Não** priorizar remover `zIndex` nem impedir overlap visual de imagens entre si nesta etapa. Texto em view é pintado nas linhas; imagens continuam `<img>` absolutas.

### 8. Imagens (mantido + trigger de reflow)

Insert via modal; move/resize de imagem dispara reflow de **todos** os textos da página.

### 9. Demo `references/`

Atualizar HTML de referência para mostrar texto contornando ao menos uma imagem (mesmo algoritmo simplificado ou nota de paridade).

## Risks / Trade-offs

- [Caret vs wrap] → Mitigação: wrap só em view; edit retangular + reflow no blur
- [Fonte CSS ≠ fonte Pretext] → Mitigação: facade `resolveCanvasFontFromCss` alinhada ao CSS do bloco (evitar `system-ui` divergente)
- [Performance com muitos textos/imagens] → Mitigação: prepare cacheado por `(text, font)`; reflow só na página afetada
- [Dependência Pretext 0.0.x] → Mitigação: pin de versão; facade local isola API
- [Overlap imagem-sobre-imagem] → Aceito; não é foco

## Migration Plan

1. Docs/JSON já no pivot atom — sem mudança de schema obrigatória para wrap (layout derivado)
2. Adicionar dep Pretext; reflow em runtime
3. Branch `feat/canvas-freeform-page`

## Open Questions

- Múltiplos slots na mesma linha (texto dos dois lados da imagem) vs um único slot — **default v1: um slot (mais largo)**; multi-slot = follow-up se o demo exigir paridade total
- Line-height / font-size editáveis pelo autor (hoje fixos no CSS do bloco)
- Cache de linhas no JSON (provavelmente não)

## Follow-ups

- Toolbar Canva-like
- Rotação
- Multi-slot por linha; **hull / caminho externo de SVG** como obstáculo (além do bbox)
- PDF snapshot
- Câmera
- TipTap aninhado — só se necessidade clara
- Filtrar reflow por página/attrs (performance)
