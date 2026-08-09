# Representação intermediária (`$lib/ir`)

Camada de **autoridade visual** do Materialize: o que a prova lado a lado e o PDF devem mostrar. Em textos curtos deste repo, a sigla **IR** significa essa representação intermediária da página (não “infrared” nem outro jargão).

```
TipTap JSON (edição / IA)
        ↓  compile
   representação intermediária  ← verdade visual
        ↓  lower / render
   DisplayList / PDF (diagramador WASM em `$lib/export`)
```

## Papéis

| Camada | Responsabilidade |
|--------|------------------|
| TipTap JSON | Fonte de verdade da **edição** (estrutura, blocos, freeform attrs) |
| CSS no miolo do editor | Superfície de **composição** — não é a promessa de impressão |
| **Representação intermediária** | Página resolvida: chrome, caixas (flow + freeform), tipografia, diagnostics |
| `$lib/export` | Cliente WASM + lowering da IR → Document do diagramador + PDF |

## Estado

Scaffold inicial na branch `feat/page-ir`. O spike de adaptador TipTap→diagramador permanece intacto em `explore/pdf-export-fidelity` como referência; não é o caminho de produto.

## Próximos passos

1. Fechar o tipo mínimo em `types.ts` (página, box text/image, chrome, diagnostics).
2. Compile TipTap → representação intermediária (flow primeiro; freeform com medição Pretext/DOM).
3. Prova lado a lado (edição | IR → DisplayList) e export PDF pelo mesmo pipeline.
