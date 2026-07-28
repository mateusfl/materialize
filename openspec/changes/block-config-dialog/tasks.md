## 1. Primitivo Dialog

- [x] 1.1 Instalar o componente `dialog` do shadcn-svelte (`bunx shadcn-svelte add dialog`) e confirmar exports em `$lib/components/ui/dialog`
- [x] 1.2 Smoke: montar um Dialog mínimo (abrir/fechar) a partir de um botão temporário ou Story no editor sem quebrar o layout A4

## 2. Shell reutilizável de configuração

- [x] 2.1 Criar `BlockConfigChrome` (ou nome equivalente) em `$lib/components/editor/` com botão flutuante topo-direita (ícone Settings), estado `open`, Dialog shadcn, slots/snippets para título + formulário + ações
- [x] 2.2 Implementar draft: copiar valores ao abrir; Cancelar/fecho descarta; Salvar chama callback `onSave` com o draft
- [x] 2.3 Garantir `contenteditable="false"` no trigger/chrome e portal do Dialog para `body` (fora do `scale` da página)

## 3. Figure preview-first + form no Dialog

- [x] 3.1 Refatorar `FigureView.svelte` para remover o formulário inline e manter só prévia (imagem / placeholder / legenda / erro de load)
- [x] 3.2 Integrar `BlockConfigChrome` com formulário figure (`src`, `alt`, `caption`) usando `Input`/`Label` shadcn e validação de alt obrigatório no Salvar
- [x] 3.3 Ao Salvar, chamar `updateAttributes` com o draft; ao Cancelar, não alterar o node

## 4. Validação

- [x] 4.1 Smoke no browser: abrir config, editar URL/alt/caption, Salvar → preview e JSON atualizam; Cancelar → sem mudança
- [x] 4.2 Smoke: alt vazio bloqueia Salvar com feedback; botão não conflita com drag-handle; Dialog não fica clipado pelo scale da página
- [x] 4.3 Rodar `bun run check` e corrigir diagnostics nos arquivos tocados
