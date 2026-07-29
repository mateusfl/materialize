## MODIFIED Requirements

### Requirement: Shell de configuração de bloco

O sistema SHALL oferecer um padrão de UI reutilizável que combina um botão flutuante de configurações com um Dialog modal para editar atributos tipados de um bloco TipTap, sem embutir o formulário no fluxo visual da página. O formulário MUST ser alimentado pelo schema de configuração do tipo e/ou por escape hatch documentado (snippet `form`), inclusive ambos no mesmo Dialog quando fornecidos.

#### Scenario: Abrir configuração pelo botão

- **WHEN** o autor ativa o botão de configurações de um bloco que usa o shell
- **THEN** o sistema MUST abrir um Dialog modal com o formulário daquele tipo de bloco

#### Scenario: Cancelar descarta rascunho

- **WHEN** o Dialog está aberto com alterações não salvas no formulário
- **AND** o autor cancela ou fecha o Dialog sem salvar
- **THEN** o sistema MUST NOT aplicar essas alterações aos attrs do node TipTap

#### Scenario: Salvar persiste attrs

- **WHEN** o autor confirma o salvamento no Dialog com dados válidos
- **THEN** o sistema MUST atualizar os attrs do node TipTap correspondentes
- **AND** o preview do bloco na página MUST refletir os novos valores

#### Scenario: Extensão por tipo de bloco

- **WHEN** um tipo de bloco registra schema de configuração (e opcionalmente form custom)
- **THEN** o sistema MUST renderizar a configuração dentro do Dialog sem exigir reimplementação do botão flutuante ou do chrome modal

#### Scenario: Callout usa o shell

- **WHEN** o autor configura um `callout`
- **THEN** a edição de `variant` e `title` MUST ocorrer no Dialog do shell (não em controles permanentes no preview da mancha)

#### Scenario: Activity usa o shell

- **WHEN** o autor configura um `activityBlock`
- **THEN** a edição de `title` e `items` MUST ocorrer no Dialog do shell
- **AND** o preview na mancha MUST NOT exibir Input permanente de título nem controles CRUD de itens

#### Scenario: Aside usa o shell

- **WHEN** o autor configura um `asideLayout`
- **THEN** a edição de `side` e `ratio` MUST ocorrer no Dialog do shell alimentado pelo schema

## ADDED Requirements

### Requirement: Schema e form custom no mesmo Dialog

O sistema SHALL renderizar, quando ambos forem fornecidos, o formulário gerado pelo schema e o snippet `form` custom no mesmo Dialog do shell, na mesma sessão de draft.

#### Scenario: Activity combina title schema e editor de itens

- **WHEN** o Dialog da activity está aberto
- **THEN** MUST exibir o campo de título do schema
- **AND** MUST exibir o editor de itens (add/remove/reorder) no snippet custom
- **AND** alterações nos itens MUST aplicar-se aos attrs TipTap somente após Salvar
