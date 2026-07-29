## MODIFIED Requirements

### Requirement: Shell de configuração de bloco

O sistema SHALL oferecer um padrão de UI reutilizável que combina um botão flutuante de configurações com um Dialog modal para editar atributos tipados de um bloco TipTap, sem embutir o formulário no fluxo visual da página. O formulário MUST ser alimentado pelo schema de configuração do tipo (ou por escape hatch documentado), não por markup ad hoc exclusivo de um único bloco.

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

## ADDED Requirements

### Requirement: Seções de formulário por grupo de schema

O sistema SHALL organizar o formulário de configuração em seções correspondentes aos grupos do schema quando houver mais de um grupo habilitado na UI.

#### Scenario: Apenas content no MVP

- **WHEN** somente o grupo `content` está habilitado para UI
- **THEN** o Dialog MUST listar os campos de `content` sem exigir seções vazias de estilo/tipografia/espaçamento
