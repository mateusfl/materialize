# Pretext e página canvas (Materialize)

Fonte: investigação local do sibling `/home/mateus/Projects/pretext` (`@chenglou/pretext` v0.0.8), em apoio à change `canvas-freeform-page`.

## O que é

Biblioteca TypeScript de **medição e quebra de linha multilinha**. Não é motor de cena Miro (sem drag, hit-test de shapes, pan/zoom, double-click → editor).

Duas fases:

1. **Prepare** (`prepare` / `prepareWithSegments`) — segmenta texto e mede larguras via `OffscreenCanvas` `measureText` (cache).
2. **Layout** (`layout` / `layoutNextLine` / …) — aritmética pura sobre larguras cacheadas; sem DOM e sem canvas de pintura.

O canvas interno é 1×1 só para métricas. Demos renderizam em DOM (spans) ou `fillText` em canvas de exibição.

## Útil para Materialize

| Objetivo | Valor |
|----------|--------|
| Overflow preditivo (páginas flow) | Alto (follow-up flow) |
| Altura/largura de texto freeform com `width` variável | Alto |
| Texto fluindo ao redor de imagens (obstáculos por banda + `layoutNextLine`) | **Alto — escopo atual da change** |
| Virtualização / masonry | Médio |
| Ciclo canvas ↔ DOM editor (double-click) | Nenhum — fica no Materialize |
| Motor de cena / PDF | Nenhum / parcial (só métricas) |

## Dynamic layout (alvo freeform)

O demo `pages/demos/dynamic-layout.ts` **não** exporta obstáculos na lib. Padrão:

1. `prepareWithSegments(text, font)`
2. Por faixa de linha `[bandTop, bandBottom)`: retângulos/polígonos → intervalos bloqueados → `carveTextLineSlots`
3. `layoutNextLine(prepared, cursor, slotWidth)` → posicionar a linha no slot
4. Avançar cursor / `lineTop`

No Materialize freeform (capability `freeform-dynamic-layout`):

- Obstáculos v1 = **bbox** dos `kind: image` (sem hull alpha)
- Textos **sempre** reagem; textos **não** obstaculizam outros textos
- Wrap na **view**; edição `contenteditable` retangular + reflow no blur
- Geometria de carve: código local em `$lib/editor/freeform/` (adaptar demos; não estão em `exports`)

## Integridade canvas ↔ DOM

- `font` passado a `prepare()` deve espelhar o CSS do bloco (evitar `system-ui` no macOS).
- Mesmo `lineHeight` / `letterSpacing` nos dois modos.
- `prepare()` é caro: só no texto/fonte; no resize/move só o loop de `layoutNextLine`.
- Bloco vazio: `lineCount: 0` vs DOM com 1× line-height — normalizar com `Math.max(1, lineCount)`.

## Ponteiros

- Core: `pretext/src/layout.ts`, `measurement.ts`, `analysis.ts`
- Demos: `pages/demos/dynamic-layout.ts`, `wrap-geometry.ts`, `editorial-engine.ts`
- Docs: `README.md`, `RESEARCH.md`, `PLATFORM_BUGS.md`

## Superfície sugerida

```ts
import { prepareWithSegments, layoutNextLine } from "@chenglou/pretext";
```

Facade Materialize: `$lib/editor/freeform/pretext.ts` + `$lib/editor/freeform/bandCarve.ts` + `$lib/editor/freeform/layoutText.ts`.

## Implicação para `canvas-freeform-page`

Pretext entra no caminho crítico do freeform para **view wrap** texto×imagem. Flow A4 / overflow preditivo continua follow-up separado.

## Status de implementação (seção 5)

- Dep: `@chenglou/pretext` (versão publicada no npm).
- Código: `$lib/editor/freeform/pretext.ts` (font CSS → string canvas + cache `prepare`), `bandCarve.ts`, `layoutText.ts`, `pageObstacles.ts`.
- UI: `FreeformBlockView` — view com spans por linha; edit retangular; reflow em blur/Esc e em transactions (move/resize de imagem/texto); auto-height de `h`.
- Referência: `openspec/changes/canvas-freeform-page/references/freeform-page.reference.html` (carve simplificado com `measureText`).
- Testes: `bandCarve.test.ts`, `layoutText.test.ts` (engine stub sem canvas), `pretext.test.ts`.
