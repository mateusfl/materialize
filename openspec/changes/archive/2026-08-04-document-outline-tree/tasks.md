## 1. Modelo da árvore

- [x] 1.1 Criar `buildDocumentOutline(doc)` (+ tipos `OutlineNode`) em `$lib/editor/outline/` a partir do ProseMirror (`page` → branch/leaf)
- [x] 1.2 Mapear rótulos PT-BR (Página N / livre, containers, preview de texto, freeform text/image)
- [x] 1.3 Testes unitários: doc multi-página, columns aninhadas, página freeform

## 2. Componentes DocumentTree

- [x] 2.1 Implementar `DocumentTree`, `TreeBranch`, `TreeLeaf` locais (Svelte 5; sem pacote extras; sem folder/file)
- [x] 2.2 Estilo sidebar (indent, chevron, hover) + a11y básica (`aria-expanded`, labels)
- [x] 2.3 Slot/ação opcional no `TreeBranch` para botão lateral (navegação de página)

## 3. Navegação e seção Documento

- [x] 3.1 Helper `scrollPageIntoView(editor, pagePos)` no canvas scrollport
- [x] 3.2 Evoluir `PagesSection`: título Documento, manter inserts, montar árvore com `revision`/`editor`
- [x] 3.3 Só em `kind === "page"`: botão “Ir para página” → `scrollPageIntoView`

## 4. Verificação

- [x] 4.1 Smoke: expand/collapse, insert página atualiza árvore, botão rola até a folha
- [x] 4.2 `bun run check` + testes do outline
