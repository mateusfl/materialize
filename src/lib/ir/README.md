# Representação intermediária (`$lib/ir`)

Camada de **autoridade visual** do Materialize: o que a prova lado a lado e o PDF devem mostrar. Em textos curtos deste repo, a sigla **IR** significa essa representação intermediária da página (não “infrared” nem outro jargão).

```
TipTap JSON (edição / IA)
        ↓  compileToIr
   IrDocument  ← verdade visual
        ↓  lowerIrToDiagramador
   Document diagramador → renderPdf / prova por página
```

## Papéis

| Camada | Responsabilidade |
|--------|------------------|
| TipTap JSON | Fonte de verdade da **edição** (estrutura, blocos, freeform attrs) |
| CSS no miolo do editor | Superfície de **composição** — não é a promessa de impressão |
| **Representação intermediária** | Página resolvida: chrome, caixas (flow + freeform), tipografia, diagnostics |
| `$lib/export` | Cliente WASM + jobs serializados + PDF / prova a partir da IR |

## Contrato v1 (`IrDocument`)

- `schemaVersion: 1`
- Páginas A4 (`210×297` mm) com `marginMm`, `header`/`footer` (strings L/C/R já resolvidas), `boxes[]`, `diagnostics?`
- Caixas discriminadas por `kind`: `text` (blocks + rect mm, `chrome?`), `image` (`src` + rect mm) ou `shape` (wash de coluna, ex. aside)
- `IrBoxChrome`: `fill`, `radiusMm`, `paddingMm`, `border` — `sides` sempre com os quatro bools (o WASM defaulta omitidos para `true`)
- Callout/activity: chrome a partir de `attrs.className` (fallback preset); título custom de `attrs.title`
- Lateral (`aside`): shape atrás da coluna com wash lilás + borda superior (espelha `.editor-aside-cell`)
- Overflow da mancha: clip + diagnostic `code: "overflow"` (sem stretch silencioso fora do media box)

## Compile MVP

- Colunas geométricas: `columnLayout` e `asideLayout` viram segmentos lado a lado (mesmo `y`); cada coluna empilha com `stackFlowAtoms`; altura da linha = max das colunas. Layout aninhado dentro de coluna → `CompileIrError`.
- Conteúdo: `heading`, `paragraph`, `callout`, `figure`, `activityBlock`, `bulletList`, `orderedList` (+ marks bold/italic/strike/underline)
- Figuras viram caixa `image`; callout e activity viram painel (`FlowAtom panel`) com `IrBoxChrome` mapeado de `blockStyle/irChrome` (fill + border no frame de texto)
- Freeform: `freeformBlock` text|image com rect TipTap (px → mm via `A4_WIDTH_PX` / `A4_WIDTH_MM`)
- Qualquer outro tipo → `CompileIrError` nomeando o tipo

## API

| Função | Papel |
|--------|--------|
| `compileToIr(doc)` | TipTap JSON → `IrDocument` |
| `lowerIrToDiagramador(ir)` | IR → Document do diagramador (frames) |
| factories (`createIrPage`, …) | Construção tipada para testes e lower |

## Estado

Change OpenSpec `page-ir-foundation` — pipeline core (compile / lower / export / prova por página). UI de prova e botão de export ficam nas tasks 4–5.
