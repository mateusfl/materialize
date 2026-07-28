# block-config-ui Specification

## Purpose
TBD - created by archiving change block-config-dialog. Update Purpose after archive.
## Requirements
### Requirement: Shell de configuração de bloco

O sistema SHALL oferecer um padrão de UI reutilizável que combina um botão flutuante de configurações com um Dialog modal para editar atributos tipados de um bloco TipTap, sem embutir o formulário no fluxo visual da página.

#### Scenario: Abrir configuração pelo botão

- **WHEN** o autor ativa o botão de configurações de um bloco que usa o shell
- **THEN** o sistema MUST abrir um Dialog modal com o formulário específico daquele tipo de bloco

#### Scenario: Cancelar descarta rascunho

- **WHEN** o Dialog está aberto com alterações não salvas no formulário
- **AND** o autor cancela ou fecha o Dialog sem salvar
- **THEN** o sistema MUST NOT aplicar essas alterações aos attrs do node TipTap

#### Scenario: Salvar persiste attrs

- **WHEN** o autor confirma o salvamento no Dialog com dados válidos
- **THEN** o sistema MUST atualizar os attrs do node TipTap correspondentes
- **AND** o preview do bloco na página MUST refletir os novos valores

#### Scenario: Extensão por tipo de bloco

- **WHEN** um NodeView fornece título e formulário ao shell de configuração
- **THEN** o sistema MUST renderizar esse formulário dentro do Dialog sem exigir reimplementação do botão flutuante ou do chrome modal

### Requirement: Posicionamento do gatilho

O sistema SHALL posicionar o botão de configurações no canto superior direito da área do bloco, de modo que não conflite com o drag-handle à esquerda.

#### Scenario: Âncora superior direita

- **WHEN** o botão de configurações está visível
- **THEN** ele MUST aparecer ancorado ao topo-direita do bloco
- **AND** MUST permanecer utilizável sobre o conteúdo do preview (`contenteditable="false"` no controle)

