## Context

Materialize: `doc > page+` tipográfico A4. Change freeform adiciona página com posicionamento livre.

**Spike anterior:** `freeformBlock` com `content: paragraph+` (TipTap aninhado). Mover/coords funcionaram; edição TipTap e slash **não**. Custo alto vs valor nesta etapa.

**Demo de expectativa** (`~/Videos/screenrecording-2026-07-31_22-05-58.mp4`, frames em `references/demo-frames/`): objeto de texto em canvas estilo Canva/Figma — bbox azul, handles de canto/lado, double-click habilita caret/edição, toolbar de formatação flutuante (referência de produto; toolbar completa é follow-up). Sem “card” TipTap nem slash.

**Pivot:** freeform = manipulação espacial de **texto e imagens**; documento TipTap continua sendo o container da página, mas o *conteúdo do objeto* não é um mini-editor TipTap.

## Goals / Non-Goals

**Goals:**

- Página freeform + viewport fixo + coords (negativas ok) + delete se bbox total fora
- Objetos `text` e `image` com geometria persistida
- Texto: double-click → `contenteditable` → commit em `attrs.text`
- Imagem: posicionar/redimensionar; `attrs.src` (inserção MVP com placeholder ou URL)
- Seleção visual com bbox + resize handles (padrão da demo)
- JSON round-trip estável

**Non-Goals:**

- TipTap / slash / callout / activity dentro do objeto freeform
- Toolbar rica tipo Canva (font picker completo) na v1 — texto plano + resize bastam; toolbar = follow-up
- Rotação; câmera; Pretext; PDF

## Decisions

### 1. Página via `mode` (mantido)

`page.attrs.mode: "flow" | "freeform"`.

### 2. Viewport fixo (mantido)

Sem câmera; origem topo-esquerdo; clip `overflow: hidden`.

### 3. Objeto espacial atom (pivot)

- **Decisão:** `freeformBlock` é **atom** (`atom: true`, sem `content` TipTap). Attrs: `kind: "text" | "image"`, `x,y,w,h,zIndex`, `text` (texto), `src`/`alt` (imagem).
- **Por quê:** elimina nesting TipTap; alinha à demo (objeto único); serialização simples.
- **Alternativa rejeitada (spike):** `content: paragraph+` + NodeViewContent — edição/slash frágeis.

### 4. Edição de texto = DOM simples

- **Decisão:** double-click → `contenteditable` no bloco; Esc/blur grava `attrs.text`. Sem Suggestion/slash.
- **Por quê:** comportamento da demo (“clicar duas vezes habilita edição”) com custo baixo.

### 5. Geometria + delete (mantido)

Coords negativas; delete só se bbox inteiro fora (`x+w<=0 || y+h<=0 || x>=pageW || y>=pageH`).

### 6. Seleção e resize

- **Decisão:** com NodeSelection / `selected`, mostrar bbox + handles; arrastar move; handles redimensionam (reflow visual do texto via width).
- **Rotação:** follow-up (aparece na demo externa).

### 7. Imagens

- **Decisão:** `kind: "image"` com `src`; botão “Inserir imagem” cria placeholder ou pede URL no MVP.
- Upload de arquivo / asset pipeline = follow-up.

### 8. Demo `references/`

Atualizar HTML para texto/imagem sem TipTap; manter regras de coords/delete.

## Risks / Trade-offs

- [Formatação rica adiada] → Mitigação: follow-up toolbar; MVP texto plano
- [Autores esperam callout freeform] → Mitigação: non-goal explícito; páginas flow cobrem blocos pedagógicos
- [Atom sem PM text selection cross-block] → Aceitável; um objeto por vez

## Migration Plan

1. Docs/JSON do spike com `paragraph` dentro de freeformBlock: normalizar na leitura ou recriar página freeform (feature ainda não em main)
2. Branch `feat/canvas-freeform-page`

## Open Questions

- Copy UI (texto vs imagem)
- `src` inicial da imagem (URL vs file input)
- Quando trazer toolbar de formatação / rotação

## Follow-ups

- Toolbar Canva-like (fonte, tamanho, cor, alinhamento)
- Rotação
- Pretext / auto-height
- PDF snapshot
- Câmera (só se produto pedir)
- TipTap aninhado / blocos pedagógicos no freeform — **reavaliar só se houver necessidade clara** (spike mostrou custo alto)
