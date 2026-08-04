## Why

Autores com várias páginas e blocos aninhados (colunas, boxes, freeform) precisam enxergar a estrutura do material e saltar entre folhas sem depender só do scroll no canvas. A sidebar esquerda já é o lugar do chrome de documento (`PagesSection` só insere páginas); a árvore TipTap (`doc → page → …`) já existe — falta uma superfície de navegação/outline.

## What Changes

- Nova seção de **estrutura do documento** na sidebar esquerda (nível documento), com **tree view** espelhando o JSON/ProseMirror.
- Nós expansíveis para páginas e elementos pai (containers); nós folha para blocos finais.
- Nomenclatura adaptada ao domínio editorial (**página / container / bloco** — sem “folder/file” da lib de inspiração).
- Em nós de **página**, botão ao lado do rótulo que **rola o viewport** até essa folha (única ação de navegação no MVP).
- Manter ações existentes de inserir página (flow e livre) na mesma área ou imediatamente associada.
- Componentes de tree **locais** (inspirados em [shadcn-svelte-extras Tree View](https://shadcn-svelte-extras.com/docs/components/tree-view#composition)), **sem** instalar essa lib nem copiar a API folder/file.

## Non-goals

- Instalar `@ieedan/shadcn-svelte-extras` / `tree-view` pronto.
- Clique em bloco/container selecionar ou focar o nó no editor (follow-up).
- Reordenar páginas/blocos por drag na árvore.
- Renomear páginas inline na árvore.
- Ícones customizados ricos por tipo de bloco (MVP: rótulo + tipo genérico basta).
- Outline separado por página na sidebar direita de settings.

## Capabilities

### New Capabilities

- `document-outline`: árvore do documento na sidebar esquerda; sync com o doc TipTap; expand/collapse; botão “ir à página” no viewport.

### Modified Capabilities

- `editor-chrome-layout`: sidebar passa a incluir a seção de estrutura/outline (além de Diagramação e inserção de páginas).

## Impact

- UI: `EditorSidebar.svelte`, `PagesSection.svelte` (evoluir ou complementar), novos componentes em `$lib/components/editor/` (e/ou `$lib/components/ui/document-tree/`).
- Dados: leitura de `editor.state.doc` (+ `revision` já usado na sidebar); helper para percorrer páginas e filhos.
- Viewport: scroll do container do canvas até o DOM da `page` (`nodeDOM` / `scrollIntoView`).
- Specs: novo `document-outline`; delta em `editor-chrome-layout`.
- Referência de domínio: paginação explícita e estrutura editorial em `search/01` / `search/02`; sem research novo obrigatório.
- Sem dependência npm nova.
