## ADDED Requirements

### Requirement: Grupo style habilitado na UI

O sistema SHALL tratar o grupo `style` como habilitado para UI nos tipos de bloco cobertos pelo MVP de estilo, de modo que a configuração de aparência faça parte do contrato de schema (campo/attr de estilo + seção dedicada), sem abandonar attrs TipTap flat.

#### Scenario: Schema declara suporte a estilo

- **WHEN** o editor carrega o schema de um tipo coberto (ex.: `figure`, `callout`, `activityBlock`)
- **THEN** MUST existir mapeamento para o attr de estilo serializável
- **AND** a UI MUST poder abrir a seção Estilo para esse tipo

#### Scenario: Tipografia ainda fora do MVP

- **WHEN** o schema enumera grupos
- **THEN** `typography` MAY permanecer sem editor dedicado nesta change
- **AND** MUST NOT bloquear o uso do grupo `style`
