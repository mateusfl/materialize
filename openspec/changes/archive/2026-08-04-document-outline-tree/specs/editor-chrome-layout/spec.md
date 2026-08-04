## MODIFIED Requirements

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
