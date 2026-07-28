# figure-block Specification

## Purpose
TBD - created by archiving change block-config-dialog. Update Purpose after archive.
## Requirements
### Requirement: Preview compacto da figura na página

O sistema SHALL renderizar o bloco `figure` na mancha principalmente como prévia visual (imagem, legenda e/ou placeholder), sem o formulário de URL/alt/legenda embutido no card da página.

#### Scenario: Página sem formulário inline

- **WHEN** o autor visualiza um bloco `figure` na página
- **THEN** o sistema MUST NOT exibir os campos de URL, texto alternativo e legenda no corpo do card fora do Dialog de configuração

#### Scenario: Placeholder sem URL

- **WHEN** o attr `src` da figura está vazio
- **THEN** o sistema MUST exibir um placeholder indicando que a URL ainda não foi informada

#### Scenario: Legenda na prévia

- **WHEN** o attr `caption` está preenchido
- **THEN** o sistema MUST exibir a legenda na prévia da figura na página

### Requirement: Configuração da figura via Dialog

O sistema SHALL permitir editar `src`, `alt` e `caption` do node `figure` exclusivamente através do Dialog do shell de configuração de bloco.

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

### Requirement: Acessibilidade mínima da figura

O sistema SHALL tratar o texto alternativo como obrigatório para figuras configuradas, alinhado ao requisito P0 de acessibilidade de mídia.

#### Scenario: Figura com imagem e alt

- **WHEN** a figura tem `src` não vazio e `alt` preenchido
- **THEN** a prévia MUST renderizar a imagem com o `alt` correspondente no elemento visual

