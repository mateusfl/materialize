## ADDED Requirements

### Requirement: Sidebar direita de página no chrome

O sistema SHALL integrar uma Sidebar shadcn no lado direito do shell do editor para configurações da página ativa, sem empilhar esse painel abaixo do canvas e sem substituir o Drawer JSON.

#### Scenario: Coexistência com JSON Drawer

- **WHEN** a sidebar de página está aberta
- **AND** o autor abre o Drawer JSON
- **THEN** ambos MUST permanecer utilizáveis (empilhamento/z-index coerente; o canvas permanece no corredor central)

#### Scenario: Corredor central limpo

- **WHEN** sidebars esquerda e/ou direita estão abertas
- **THEN** o preview A4 MUST permanecer no `Sidebar.Inset` / corredor central

## MODIFIED Requirements

### Requirement: Sidebar extensível de diagramação e páginas

O sistema SHALL exibir a sidebar esquerda (shadcn) com diagramação/tipografia **global**, e a sidebar direita com overrides e chrome da **página ativa**. Controles de “Nova página” podem permanecer na chrome superior.

#### Scenario: Controles globais à esquerda

- **WHEN** o autor altera diagramação na sidebar esquerda
- **THEN** o efeito MUST persistir em `pageDefaults` via comandos TipTap

#### Scenario: Extensibilidade

- **WHEN** a sidebar esquerda estiver implementada
- **THEN** a estrutura MUST permitir adicionar futuras seções além de Diagramação sem redesenhar o shell
