## ADDED Requirements

### Requirement: Shell com corredor central limpo
O sistema SHALL organizar a UI do editor de modo que o canvas do material ocupe o corredor central, com chrome de diagramação e preview JSON fora desse eixo vertical principal.

#### Scenario: Layout após Etapas 2 e 3
- **WHEN** o editor está montado com sidebar e painel JSON disponíveis
- **THEN** o preview A4 MUST permanecer no centro
- **AND** MUST NOT haver bloco de JSON empilhado abaixo do canvas como painel principal permanente

### Requirement: Sidebar de diagramação
O sistema SHALL exibir uma sidebar (desktop-first) contendo uma seção rotulada “Diagramação” com os controles de colunas, presets de margem/espaçamento e escopo (página/global) que hoje vivem na toolbar.

#### Scenario: Controles na sidebar
- **WHEN** o autor altera colunas, margem, espaçamento ou escopo na sidebar
- **THEN** o efeito MUST ser o mesmo dos comandos TipTap já existentes (`setPageLayout` e afins)
- **AND** a toolbar superior MUST NOT duplicar esses controles após a Etapa 2

#### Scenario: Extensibilidade de seções
- **WHEN** a sidebar estiver implementada
- **THEN** a estrutura MUST permitir adicionar futuras seções além de Diagramação sem redesenhar o shell

### Requirement: Painel JSON lateral com toggle
O sistema SHALL oferecer um painel à direita com o JSON TipTap atualizado (`getJSON`), ativável e desativável por um controle explícito (toggle) na chrome do editor.

#### Scenario: Abrir painel
- **WHEN** o autor ativa o toggle de JSON
- **THEN** o aside direito MUST mostrar o JSON do documento atual
- **AND** atualizações no editor MUST refletir no painel enquanto estiver aberto

#### Scenario: Fechar painel
- **WHEN** o autor desativa o toggle
- **THEN** o aside MUST ocultar-se
- **AND** o corredor central MUST ganhar o espaço correspondente

#### Scenario: Remoção do preview inferior
- **WHEN** a Etapa 3 estiver concluída
- **THEN** o editor MUST NOT depender do `<details>` de JSON abaixo do canvas como superfície principal de inspeção
