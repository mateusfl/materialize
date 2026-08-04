# editor-chrome-layout Specification

## Purpose
TBD - created by archiving change layout-editor-blocos. Update Purpose after archive.
## Requirements
### Requirement: Shell com corredor central limpo
O sistema SHALL organizar a UI do editor de modo que o canvas do material ocupe o corredor central, com chrome de diagramação na sidebar e preview JSON em Drawer à direita, fora desse eixo vertical principal.

#### Scenario: Layout após Etapas 2 e 3
- **WHEN** o editor está montado com sidebar e painel JSON disponíveis
- **THEN** o preview A4 MUST permanecer no centro
- **AND** MUST NOT haver bloco de JSON empilhado abaixo do canvas como painel principal permanente

### Requirement: Sidebar extensível de diagramação e páginas
O sistema SHALL exibir `EditorSidebar` (desktop-first), composto por `EditorSidebarSection`, `PageLayoutSection` e a seção de documento (`PagesSection` ou equivalente), contendo Diagramação, controles de inserção de páginas e a **árvore de estrutura do documento** (outline).

#### Scenario: Controles na sidebar
- **WHEN** o autor altera colunas, margem, espaçamento ou escopo na sidebar
- **THEN** o efeito MUST ser o mesmo dos comandos TipTap já existentes (`setPageLayout` e afins)
- **AND** a chrome superior MUST NOT duplicar esses controles

#### Scenario: Extensibilidade de seções
- **WHEN** a sidebar estiver implementada
- **THEN** a estrutura MUST permitir adicionar futuras seções além de Diagramação sem redesenhar o shell

#### Scenario: Outline na sidebar de documento
- **WHEN** o editor está montado com a sidebar esquerda aberta
- **THEN** a seção de documento MUST exibir a árvore de páginas/blocos conforme a capability `document-outline`
- **AND** MUST manter as ações de nova página (flow e livre)

### Requirement: Drawer JSON à direita com ações
O sistema SHALL oferecer `JsonPanel.svelte` como Drawer shadcn/vaul-svelte à direita, com JSON TipTap atualizado (`getJSON`), ativável e desativável por controle explícito na chrome do editor.

#### Scenario: Abrir painel
- **WHEN** o autor ativa o toggle de JSON
- **THEN** o Drawer direito MUST mostrar o JSON do documento atual
- **AND** atualizações no editor MUST refletir no painel enquanto estiver aberto

#### Scenario: Fechar painel
- **WHEN** o autor desativa o toggle
- **THEN** o Drawer MUST fechar sem ocupar o corredor central

#### Scenario: Inspecionar e exportar JSON
- **WHEN** o Drawer está aberto
- **THEN** o autor MUST poder copiar ou baixar o JSON
- **AND** a área de código MUST usar `data-vaul-no-drag`

#### Scenario: Remoção do preview inferior
- **WHEN** a Etapa 3 estiver concluída
- **THEN** o editor MUST NOT depender do `<details>` de JSON abaixo do canvas como superfície principal de inspeção

