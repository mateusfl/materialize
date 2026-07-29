## ADDED Requirements

### Requirement: Margens em milímetros por lado

O sistema SHALL permitir editar margens `top` / `right` / `bottom` / `left` em milímetros (como no mock), persistidas em `pageDefaults.marginMm` e, quando houver override, na configuração efetiva da página.

#### Scenario: Ajuste global de margem

- **WHEN** o autor altera a margem superior para 5 mm nos defaults globais
- **THEN** `doc.attrs.pageDefaults.marginMm.top` MUST ser 5
- **AND** páginas sem override MUST atualizar o padding visual correspondente

#### Scenario: Override de margem na página

- **WHEN** o autor define margens na sidebar da página atual
- **THEN** o preview daquela página MUST usar esses mm
- **AND** o documento MUST persistir o override na página (não alterar defaults das demais)

## MODIFIED Requirements

### Requirement: Controles de diagramação na barra lateral

O sistema SHALL exibir controles de diagramação (colunas, margens mm, tipografia) na sidebar esquerda como **defaults globais** do material, e na sidebar direita como **overrides da página ativa**, alinhados ao mock visual de referência. O toggle de escopo misturado num único painel MUST NOT permanecer como modelo principal.

#### Scenario: Seção global visível

- **WHEN** o editor está montado com um documento carregado
- **THEN** a sidebar esquerda MUST mostrar a seção de diagramação/tipografia do material

#### Scenario: Independência das outras seções

- **WHEN** o autor usa formatação de texto ou inserção de blocos
- **THEN** os controles de diagramação MUST permanecer nas sidebars dedicadas e MUST NOT misturar-se ao bubble de texto

### Requirement: Escopo global ou por página

O sistema SHALL aplicar alterações de diagramação/tipografia no escopo implícito da UI: sidebar esquerda → `pageDefaults` (global); sidebar direita → attrs da página ativa. Comandos TipTap MUST continuar permitindo escopo explícito na API.

#### Scenario: Global pela sidebar esquerda

- **WHEN** o autor altera colunas na sidebar esquerda
- **THEN** o sistema MUST atualizar `doc.attrs.pageDefaults.layout` (e reaplicações coerentes com o modelo atual de mancha)

#### Scenario: Página pela sidebar direita

- **WHEN** o autor altera colunas na sidebar direita da página N
- **THEN** somente a página N MUST receber o override de layout
- **AND** o JSON das demais páginas MUST permanecer inalterado quanto a esse override

## REMOVED Requirements

### Requirement: Presets de margem

**Reason**: Substituído por edição direta de margens em mm por lado (mock de referência).
**Migration**: Mapear presets legados (`compact`/`normal`/`comfortable`) para `marginMm` na leitura; novos documentos usam mm explícitos. Controles de select de preset saem da UI.

### Requirement: Presets de espaçamento

**Reason**: O mock de diagramação desta change não inclui espaçamento nomeado; ritmo vertical/tipográfico passa a ser coberto pela escala tipográfica e pelas margens. Gap entre colunas permanece **interno** (derivado do layout estrutural / preset legado), sem controle na UI.
**Migration**: Manter `spacingPreset` (ou equivalente) no modelo para compatibilidade e cálculo interno; remover o select da UI; default atual permanece. Expor mm de gap fica para follow-up.
