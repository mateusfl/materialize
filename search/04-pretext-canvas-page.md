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
| Overflow preditivo (substituir/complementar `getBoundingClientRect` em `PageOverflowIndicator`) | Alto |
| Altura/largura de texto em blocos com `width` variável na página canvas | Alto |
| Texto fluindo ao redor de figuras (obstáculos por banda + `layoutNextLine`) | Alto (demos) |
| Virtualização / masonry com alturas pré-calculadas | Médio |
| Ciclo canvas ↔ DOM editor (double-click) | Nenhum — fica no Materialize |
| Motor de cena / PDF Dickson | Nenhum / parcial (só métricas) |

## Integridade canvas ↔ DOM

- `font` passado a `prepare()` deve espelhar o CSS do bloco TipTap (evitar `system-ui` no macOS).
- Mesmo `lineHeight` / `letterSpacing` nos dois modos.
- `prepare()` é caro: só no texto/fonte; no resize só `layout()`.
- Bloco vazio: `lineCount: 0` vs DOM com 1× line-height — normalizar com `Math.max(1, lineCount)`.

## Ponteiros

- Core: `pretext/src/layout.ts`, `measurement.ts`, `analysis.ts`, `rich-inline.ts`
- Demos editoriais: `pages/demos/dynamic-layout.ts`, `wrap-geometry.ts`, `editorial-engine.ts`, `bubbles-shared.ts`
- Docs: `README.md`, `RESEARCH.md`, `PLATFORM_BUGS.md`

## Superfície sugerida

```ts
import { prepare, layout, layoutNextLine, measureLineStats } from "@chenglou/pretext";
```

Dependência local: `"@chenglou/pretext": "file:../pretext"` (ou build do pacote). Em Materialize: facade em `$lib/layout/pretext.ts` (`resolveCanvasFontFromCss`, `prepareBlockText`, `measureBlockHeight`).

Demos `wrap-geometry` / `dynamic-layout` **não** estão em `exports` do npm — copiar/adaptar se precisar de obstáculos.

## Implicação para `canvas-freeform-page`

Pretext é camada de **texto e overflow**. A página freeform precisa de motor de cena + overlay TipTap próprios; Pretext entra para medir/alinhar texto entre modos view/edit e, depois, overflow preditivo nas páginas flow.
