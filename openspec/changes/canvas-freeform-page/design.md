## Context

Materialize: `doc > page+` tipográfico A4 + páginas freeform com objetos texto/imagem, wrap Pretext e chrome Canva-like (handles, rotação, tipografia, hull).

Fontes: `search/04-pretext-canvas-page.md`, `@chenglou/pretext`, demos Pretext `wrap-geometry` / `dynamic-layout`.

## Goals / Non-Goals

**Goals:**

- Página freeform + viewport fixo + coords (negativas ok) + delete se AABB total fora
- Objetos `text` / `image` com geometria, **rotation**, tipografia de bloco
- Texto: double-click → contenteditable; view com wrap
- Imagem: modal URL/upload; move/resize/rotate
- **8 handles** + handle de rotação (frame local rotacionado)
- **Toolbar** de formatação (fonte, tamanho, cor, alinhamento)
- Wrap com obstáculos por **hull/alpha** (fallback rect); reflow; auto-height
- JSON round-trip estável (linhas derivadas)

**Non-Goals:**

- TipTap / slash / callout dentro do objeto
- Marcas rich parciais; multi-slot; câmera; PDF
- Texto como obstáculo de outro texto

## Decisions

### 1–5. Página, viewport, atom, edição, geom+delete (mantidos)

Ver histórico da change. Delete usa AABB do retângulo **rotacionado**.

### 6. Dynamic layout (mantido + hull)

Pretext `prepareWithSegments` + `layoutNextLine`. Obstáculos = imagens. Carve local. v1: um slot (mais largo).

**Hull:** extrair contorno via raster+alpha (padrão `getWrapHull`); transformar por `x,y,w,h,rotation`; `getPolygonIntervalForBand` na faixa; fallback rect se falhar / enquanto async.

### 7. Multi-handles

Oito handles N/S/E/W/NE/NW/SE/SW; resize a partir da âncora oposta; mínimos de `w`/`h`.

### 8. Rotação

`attrs.rotation` em graus (default 0). CSS `transform: rotate` no conteúdo; handles no frame local. Handle de giro acima do topo; Shift = snap 15°.

### 9. Tipografia + toolbar

Attrs: `fontFamily`, `fontSize`, `color`, `textAlign`, `fontWeight`, `fontStyle`. Toolbar flutuante com texto selecionado (não editing). Font string Pretext / lineHeight derivados de `fontSize`.

### 10. Camadas / zIndex

Não priorizar remoção; wrap ignora zIndex.

## Risks / Trade-offs

- [Caret vs wrap] → wrap só em view
- [Hull async] → rect até resolver; cache por src
- [Performance] → prepare cache; hull cache
- [Fonte CSS ≠ Pretext] → facade tipográfica

## Migration Plan

1. Attrs novos com defaults (docs legados carregam)
2. Branch `feat/canvas-freeform-page`

## Open Questions

- Cache de linhas no JSON (não)
- Lista completa de famílias tipográficas do produto

## Follow-ups

- Multi-slot por linha
- PDF snapshot; câmera
- TipTap aninhado
- Filtrar reflow por attrs
- Asset pipeline (evitar data URL gigante)
