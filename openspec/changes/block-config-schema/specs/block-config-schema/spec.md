## ADDED Requirements

### Requirement: Schema de configuração por tipo de bloco

O sistema SHALL manter um schema de configuração em código (TypeScript) indexado pelo nome do tipo TipTap do bloco, declarando campos com chave estável, grupo (`content` | `style` | `typography` | `spacing`), tipo de controle, rótulo em PT-BR, obrigatoriedade e default.

#### Scenario: Schema presente para figure e callout

- **WHEN** o editor carrega os schemas de configuração
- **THEN** MUST existir schema para os tipos `figure` e `callout`
- **AND** cada campo MUST mapear para um attr TipTap existente ou documentado

#### Scenario: Grupos futuros reservados

- **WHEN** o schema enumera grupos de configuração
- **THEN** MUST incluir pelo menos `content`, `style`, `typography` e `spacing`
- **AND** o MVP de UI MAY renderizar apenas o grupo `content`

### Requirement: Compatibilidade com JSON TipTap

O sistema SHALL persistir valores de configuração nos `attrs` do node TipTap de forma que `editor.getJSON()` continue a ser a serialização canônica do documento, sem store paralelo obrigatório.

#### Scenario: Round-trip figure

- **WHEN** o autor salva `src`, `alt` e `caption` via formulário de schema
- **THEN** o JSON do node `figure` MUST conter esses valores em `attrs`
- **AND** recarregar o documento MUST restaurar os mesmos valores no formulário

#### Scenario: Attr ausente usa default do schema

- **WHEN** um documento legado omite um campo declarado no schema
- **THEN** a leitura MUST aplicar o default do schema
- **AND** MUST NOT corromper o restante dos attrs

#### Scenario: Valor de enum inválido

- **WHEN** um attr de enum (ex.: `callout.attrs.variant`) contém valor fora do conjunto do schema
- **THEN** o sistema MUST rejeitar ou normalizar para um default documentado do schema

### Requirement: Formulário gerado a partir do schema

O sistema SHALL renderizar controles de formulário a partir das definições do schema dentro do shell `BlockConfigChrome` (Dialog com draft e confirmação), para os tipos cobertos pelo MVP.

#### Scenario: Controles por tipo de campo

- **WHEN** o schema declara campos `text`, `enum` e o formulário é aberto
- **THEN** a UI MUST exibir controle adequado a cada tipo (ex.: input de texto, select de enum)
- **AND** rótulos MUST seguir os labels do schema em PT-BR

#### Scenario: Salvar escreve attrs TipTap

- **WHEN** o autor confirma o Dialog com draft válido
- **THEN** o sistema MUST atualizar os attrs do node TipTap conforme o mapeamento schema→attr
- **AND** o preview do bloco MUST refletir os novos valores

#### Scenario: Escape hatch documentado

- **WHEN** um tipo de bloco precisa de UI que o renderer genérico não cobre
- **THEN** o sistema MAY usar formulário customizado ainda hospedado em `BlockConfigChrome`
- **AND** MUST permanecer no mesmo contrato de draft/Salvar/Cancelar
