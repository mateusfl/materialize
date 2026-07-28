## 1. Etapa 1 — Fundação do menu e inserção abaixo

- [x] 1.1 Extrair catálogo de blocos (labels, tipos, payloads TipTap) de `Toolbar.svelte` para módulo compartilhado (`blockCatalog.ts` ou similar)
- [x] 1.2 Implementar helper `insertBlockBelow(editor, hoveredPos, content)` que insere imediatamente após o node hovered no mesmo parent
- [x] 1.3 Filtrar opções de inserção pelo schema do parent (`canReplaceWith` / content match) e desabilitar/ocultar tipos inválidos
- [x] 1.4 Expandir o dropdown do `blockDragHandle.ts` com seção “Inserir” usando o catálogo + helper (callout variants, figure, activity, asideLayout, e tipos de texto migrados)
- [x] 1.5 Adicionar seção “Converter” para pares seguros (ex.: paragraph ↔ heading); ocultar quando não houver opções
- [x] 1.6 Remover o dropdown “Inserir” da toolbar superior e validar no browser: inserção dentro de callout/column/aside/main/page + delete ainda funciona

## 2. Etapa 2 — Sidebar de diagramação

- [x] 2.1 Criar shell com sidebar esquerda no `TipTap.svelte` (estrutura extensível a futuras seções)
- [x] 2.2 Mover controles de Diagramação (colunas, margem, espaçamento, escopo) da `Toolbar.svelte` para seção “Diagramação” na sidebar, reusando os mesmos comandos TipTap
- [x] 2.3 Remover a seção Diagramação da toolbar superior; manter formatação de texto e “Nova página”
- [x] 2.4 Validar no browser: alterar layout página/global pela sidebar atualiza o documento e o preview A4 como antes

## 3. Etapa 3 — Painel JSON lateral

- [x] 3.1 Implementar aside direito com toggle na chrome do editor mostrando `editor.getJSON()` ao vivo
- [x] 3.2 Remover o `<details>` de JSON abaixo do canvas
- [x] 3.3 Ajustar layout (larguras, colapso do painel) para o corredor central focar no material; validar abrir/fechar e edição refletindo no JSON
- [x] 3.4 Smoke final das três etapas juntas: handle insert/convert/delete, sidebar diagramação, JSON toggle
