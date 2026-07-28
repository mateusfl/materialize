## ADDED Requirements

### Requirement: Diagramação fora da toolbar superior
O sistema SHALL manter a capacidade de configurar colunas da mancha, presets de margem/espaçamento e escopo página/global, porém a UI desses controles MUST residir na sidebar de diagramação após a Etapa 2 — não na toolbar superior.

#### Scenario: Toolbar sem seção Diagramação
- **WHEN** a Etapa 2 estiver concluída
- **THEN** a toolbar superior MUST NOT exibir a seção rotulada Diagramação com os controles de colunas/margem/espaçamento/escopo
- **AND** esses controles MUST estar acessíveis na sidebar

#### Scenario: Comandos TipTap inalterados em efeito
- **WHEN** o autor muda o layout pela sidebar
- **THEN** o documento MUST atualizar via a mesma cadeia de comandos TipTap de diagramação já existente
- **AND** o JSON TipTap MUST continuar refletindo `page` / `pageDefaults.layout` como hoje
