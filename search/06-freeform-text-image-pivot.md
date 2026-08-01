# Pivot freeform: texto/imagem (não TipTap aninhado)

Fonte: spike `canvas-freeform-page` + demo gravada `screenrecording-2026-07-31_22-05-58.mp4` (frames em `openspec/changes/canvas-freeform-page/references/demo-frames/`).

## O que a demo mostra

- Objeto de **texto** em canvas com grid
- Seleção: bbox azul, handles de canto/lado, (rotação na demo externa — follow-up)
- Double-click → caret / seleção de texto + toolbar de formatação flutuante (referência de produto)
- Sem card TipTap, sem slash de blocos pedagógicos

## Pivot

| Antes (spike) | Agora (MVP) |
|---------------|-------------|
| `freeformBlock` com `paragraph+` TipTap | Atom com `kind: text \| image` |
| Edição = TipTap aninhado | Edição texto = `contenteditable` → `attrs.text` |
| Slash / catálogo de blocos | Fora de escopo no freeform |
| Foco “qualquer bloco TipTap” | Foco **texto + imagem** espaciais |

## Próximo (mesma change): dynamic layout

Texto em **view** flui ao redor dos bboxes das **imagens** (Pretext `layoutNextLine` + carve por banda), no espírito do demo `dynamic-layout`. Spec: `freeform-dynamic-layout`. Camadas/`zIndex` não são prioridade.

## Contexto do spike (não reabrir agora)

Mover/coords OK; TipTap/slash dentro do card não. Custo da integração TipTap aninhada não vale nesta etapa.
