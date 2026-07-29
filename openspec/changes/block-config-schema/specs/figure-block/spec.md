## MODIFIED Requirements

### Requirement: Configuração da figura via Dialog

O sistema SHALL permitir editar `src`, `alt` e `caption` do node `figure` exclusivamente através do Dialog do shell de configuração de bloco, com campos definidos pelo schema de configuração compartilhado mapeados aos attrs TipTap.

#### Scenario: Campos disponíveis

- **WHEN** o autor abre a configuração de uma figura
- **THEN** o Dialog MUST apresentar campos para URL da imagem, texto alternativo e legenda

#### Scenario: Alt obrigatório ao salvar

- **WHEN** o autor tenta salvar a configuração da figura com texto alternativo vazio ou só espaços
- **THEN** o sistema MUST impedir o salvamento
- **AND** MUST informar que o alt é obrigatório

#### Scenario: Persistência no JSON TipTap

- **WHEN** o autor salva URL, alt e legenda válidos
- **THEN** os attrs `src`, `alt` e `caption` do node `figure` MUST refletir os valores salvos no documento TipTap

#### Scenario: Formulário a partir do schema

- **WHEN** o Dialog da figure é aberto
- **THEN** os campos MUST ser renderizados a partir do schema de configuração do tipo `figure`
