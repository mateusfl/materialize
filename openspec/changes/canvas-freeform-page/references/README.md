# Referências — página freeform

| Arquivo | Papel |
|---------|-------|
| `freeform-page.reference.html` | Demo: texto/imagem, bbox, double-click edit, delete se bbox total fora; (a atualizar) wrap texto×imagem |
| `demo-frames/` | Frames da demo gravada (Canva-like) usada na pivotagem |

## Pivot + dynamic layout

- Objetos **texto** e **imagem** (não TipTap aninhado / slash).
- Texto em view contorna bboxes de imagens — ver `freeform-dynamic-layout` e `search/04-pretext-canvas-page.md`.
- Sibling Pretext: `pages/demos/dynamic-layout.ts` (referência de comportamento).

## Uso

1. Abra `freeform-page.reference.html` no navegador.
2. Clique = seleciona; duplo clique no texto = edita; arraste para fora por completo = remove.
3. Com wrap implementado: imagem sobre a coluna de texto → linhas contornam o retângulo.
