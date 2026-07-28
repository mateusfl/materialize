## Why

A toolbar superior concentra inserção de blocos, formatação e diagramação, enquanto o preview JSON ocupa o corredor abaixo do material — padrão pouco familiar a editores block-based modernos e que compete visualmente com a mancha A4. Experimentar um fluxo centrado no **dropdown do drag-handle** (já existente, hoje só com exclusão), uma **sidebar de diagramação** e um **painel JSON lateral** limpa o eixo central e alinha a UX a Notion/similar, sem mudar o modelo TipTap do documento.

## What Changes

Entrega em **três etapas** sob o mesmo escopo (“layout do editor”):

### Etapa 1 — Menu do bloco (handle)
- Expandir o dropdown do drag-handle: além de “Remover”, oferecer **inserir** tipos de bloco e **converter** o bloco selecionado (controles que hoje vivem em Inserir / parte da toolbar de texto-bloco)
- **Sempre** inserir o novo node **abaixo** do bloco sob o handle, respeitando a hierarquia do parent (ex.: `p` dentro de `callout` → novo bloco ainda dentro do callout, logo após o `p`)
- Remover da toolbar superior os controles de inserção de blocos pedagógicos (e afins) que migrarem para o menu

### Etapa 2 — Sidebar de diagramação
- Mover a seção **Diagramação** (colunas, margem, espaçamento, escopo) da toolbar para uma **sidebar** dedicada, ainda agrupada sob o rótulo Diagramação (estrutura preparada para futuras seções)
- Liberar altura vertical na chrome superior (formatação de texto / ações globais restantes)

### Etapa 3 — Drawer JSON à direita
- Substituir o `<details>` de JSON abaixo do canvas por um **Drawer** à direita (vaul-svelte / shadcn), ativável por **toggle**
- Oferecer cópia e download do JSON; a área de código não participa do gesto de drag (`data-vaul-no-drag`)

## Non-goals

- Slash commands (`/`) ou palette global de comandos nesta change
- Redesign semântico dos nodes (callout title rich text, etc.)
- Alterar o schema JSON TipTap do documento (só a UI de preview)
- Multi-sidebars complexas / dock persistido em backend
- TipTap Pro / deps novas sem necessidade clara
- Refator amplo do reflow ou do asideLayout

## Capabilities

### New Capabilities

- `block-handle-menu`: menu contextual no drag-handle para inserir (abaixo, na hierarquia correta) e converter o bloco selecionado, incluindo exclusão já existente
- `editor-chrome-layout`: shell do editor com sidebar de diagramação e painel JSON lateral com toggle, corredor central limpo

### Modified Capabilities

- `diagram-layout`: controles de Diagramação passam a viver na sidebar (não na toolbar superior); comportamento dos comandos TipTap permanece

## Impact

- **Código:** `blockDragHandle.ts`, `TipTap.svelte`, `EditorSidebar`, `EditorSidebarSection`, `PageLayoutSection`, `PagesSection`, `JsonPanel.svelte` e componentes do menu
- **UX:** toolbar mais enxuta; inserção/conversão no handle; diagramação e JSON fora do fluxo vertical do material
- **Specs:** novas `block-handle-menu` e `editor-chrome-layout`; delta em `diagram-layout`
- **Pesquisa:** alinhamento a editores block-based (`search/02` TipTap/páginas; padrões de boxes em `search/01`)
- **Dependências:** nenhuma prevista
- **Risco:** regressão de inserção em containers (`callout`, `column`, `aside`/`main`, `activityBlock`) se a posição “abaixo” for calculada errada
