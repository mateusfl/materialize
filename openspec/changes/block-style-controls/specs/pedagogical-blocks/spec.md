## ADDED Requirements

### Requirement: Estilo visual customizável em blocos pedagógicos

O sistema SHALL permitir que figure, callout e activityBlock persistam e exibam estilo customizado via attr de classes Tailwind, configurável na seção Estilo do Dialog de configuração do bloco.

#### Scenario: Callout com fundo e padding alterados

- **WHEN** o autor salva um callout com fundo e paddings customizados
- **THEN** o JSON do node `callout` MUST incluir o attr de estilo com as classes correspondentes
- **AND** o preview MUST refletir o estilo sem remover o corpo editável (`content`)

#### Scenario: Figure e activity no mesmo contrato

- **WHEN** o autor configura estilo em `figure` ou `activityBlock`
- **THEN** o comportamento de persistência e preview MUST seguir o mesmo contrato de attr + classes
- **AND** os attrs de conteúdo existentes (`src`/`alt`/`caption`, `title`/`items`) MUST permanecer intactos
