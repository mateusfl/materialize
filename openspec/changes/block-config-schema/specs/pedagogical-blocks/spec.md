## MODIFIED Requirements

### Requirement: Callout pedagógico com variantes

O sistema SHALL oferecer um bloco `callout` com variantes P0 `objetivo`, `conceituacao`, `glossario`, `atencao` e `dica`, corpo editável como conteúdo TipTap (`block+`), e rótulo/estilo distintos por variante. A configuração de `variant` e `title` MUST ser editável via schema de configuração de bloco e Dialog `BlockConfigChrome`, mantendo attrs TipTap serializáveis.

#### Scenario: Inserir callout por variante

- **WHEN** o autor escolhe inserir um callout de uma variante P0
- **THEN** o editor MUST inserir um nó `callout` com `attrs.variant` correspondente
- **AND** a UI MUST exibir rótulo e estilo associados à variante

#### Scenario: Corpo editável

- **WHEN** o autor digita dentro de um callout
- **THEN** o sistema MUST permitir parágrafos, listas e marcas inline no corpo
- **AND** o conteúdo MUST serializar como `content` do nó (não como string em attrs)

#### Scenario: Variant inválida rejeitada

- **WHEN** um documento tenta carregar `callout` com `variant` fora do conjunto P0
- **THEN** o schema/editor MUST rejeitar ou normalizar para um valor válido documentado

#### Scenario: Configurar variante e título no Dialog

- **WHEN** o autor abre a configuração do callout e altera variante e título
- **AND** confirma o salvamento
- **THEN** `attrs.variant` e `attrs.title` MUST persistir no JSON
- **AND** o preview MUST refletir rótulo/estilo da nova variante e o título salvo

### Requirement: Figura com acessibilidade

O sistema SHALL oferecer um bloco `figure` com URL da imagem, texto alternativo obrigatório na confirmação e legenda opcional, em fluxo preview-first com Dialog `BlockConfigChrome` alimentado pelo schema de configuração compartilhado (campos mapeados aos attrs TipTap existentes).

#### Scenario: Alt obrigatório

- **WHEN** o autor confirma no Dialog uma figure sem `alt` preenchido
- **THEN** a UI MUST impedir a confirmação ou MUST exigir `alt` não vazio antes de persistir

#### Scenario: Legenda opcional

- **WHEN** o autor define `caption`
- **THEN** o preview MUST exibir a legenda abaixo da imagem
- **AND** o JSON MUST incluir `attrs.caption`

#### Scenario: URL inválida

- **WHEN** a URL da imagem falha ao carregar
- **THEN** o preview MUST exibir estado de erro visível

#### Scenario: Campos descritos pelo schema

- **WHEN** o formulário da figure é renderizado
- **THEN** MUST usar as definições do schema de configuração do tipo `figure` para `src`, `alt` e `caption`
