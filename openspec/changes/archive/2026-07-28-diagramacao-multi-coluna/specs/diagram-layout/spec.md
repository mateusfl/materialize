## ADDED Requirements

### Requirement: Controles de diagramação na barra lateral
O sistema SHALL exibir `PageLayoutSection` dentro de `EditorSidebar` para os controles de diagramação, separado da formatação de texto, inserção de blocos e “Nova página”.

#### Scenario: Seção visível
- **WHEN** o editor está montado com um documento carregado
- **THEN** `EditorSidebar` MUST mostrar `PageLayoutSection` com controles de colunas, margens e espaçamento

#### Scenario: Independência das outras seções
- **WHEN** o autor usa controles de texto, inserção ou páginas
- **THEN** `PageLayoutSection` MUST permanecer disponível e MUST NOT misturar seus controles nesses grupos

### Requirement: Seleção de colunas da mancha
O sistema SHALL permitir ao autor escolher o número de colunas da mancha tipográfica entre 1, 2 e 3.

#### Scenario: Coluna única (padrão)
- **WHEN** o documento usa o default de layout (ou o autor seleciona 1 coluna)
- **THEN** o preview da página MUST renderizar o corpo em uma única coluna
- **AND** o JSON MUST persistir `columns: 1` (ou equivalente) no layout aplicado

#### Scenario: Duas colunas
- **WHEN** o autor seleciona 2 colunas em `PageLayoutSection`
- **THEN** o preview da página atual MUST exibir o corpo em duas colunas
- **AND** o JSON MUST refletir `columns: 2`

#### Scenario: Três colunas
- **WHEN** o autor seleciona 3 colunas em `PageLayoutSection`
- **THEN** o preview da página atual MUST exibir o corpo em três colunas
- **AND** o JSON MUST refletir `columns: 3`

### Requirement: Presets de margem
O sistema SHALL oferecer margens apenas via presets nomeados (não valores livres nesta iteração), mapeados para milímetros e aplicados visualmente no shell da página.

#### Scenario: Aplicar preset de margem
- **WHEN** o autor escolhe um preset de margem em `PageLayoutSection`
- **THEN** o padding/margem visual do corpo da página MUST atualizar conforme o preset
- **AND** o JSON MUST persistir o preset (e/ou os `marginMm` derivados) no layout do documento ou da página

#### Scenario: Preset padrão compacto
- **WHEN** um documento novo é criado sem configuração explícita
- **THEN** o layout MUST usar o preset de margem `compact` (~12 mm) e espaçamento `tight`, priorizando área útil de conteúdo no editor

### Requirement: Presets de espaçamento
O sistema SHALL oferecer espaçamentos predefinidos que controlem pelo menos o gap entre colunas (e, se aplicável, o ritmo vertical da mancha), sem entrada numérica livre nesta iteração.

#### Scenario: Alterar espaçamento entre colunas
- **WHEN** o autor seleciona um preset de espaçamento com a página em 2 ou 3 colunas
- **THEN** o gap visual entre colunas MUST mudar conforme o preset
- **AND** o JSON MUST persistir o preset escolhido

#### Scenario: Espaçamento com uma coluna
- **WHEN** a página está em 1 coluna e o autor altera o preset de espaçamento
- **THEN** o sistema MUST persistir a escolha
- **AND** MUST NOT quebrar o layout de coluna única

### Requirement: Escopo global ou por página
O sistema SHALL permitir ao autor escolher, em `PageLayoutSection`, se as alterações de layout se aplicam à página atual ou ao documento inteiro (global).

#### Scenario: Aplicar por página
- **WHEN** o escopo “Por página” está selecionado e o autor altera colunas, margens ou espaçamento
- **THEN** somente a página sob o cursor MUST ser atualizada
- **AND** as demais páginas MUST conservar seu layout

#### Scenario: Aplicar global
- **WHEN** o escopo “Global” está selecionado e o autor altera colunas, margens ou espaçamento
- **THEN** `doc.attrs.pageDefaults.layout` MUST ser atualizado
- **AND** todas as páginas do documento MUST refletir o novo layout
- **AND** páginas novas MUST herdar esse layout via `pageDefaults`

#### Scenario: Controles refletem o escopo
- **WHEN** o autor alterna o rádio entre “Por página” e “Global”
- **THEN** os controles de colunas/margens/espaçamento MUST exibir os valores do escopo ativo (página atual vs defaults do documento)

### Requirement: Indicador visual de overflow na mancha A4
O sistema SHALL exibir `PageOverflowIndicator` quando o conteúdo exceder a altura disponível da mancha A4, sem reflow automático.

#### Scenario: Conteúdo excede a mancha
- **WHEN** o conteúdo de uma página, em qualquer número de colunas, ultrapassa a altura disponível
- **THEN** o preview MUST destacar visualmente o overflow por `PageOverflowIndicator`
- **AND** MUST NOT mover blocos para outra coluna ou página
- **AND** MUST NOT criar páginas automaticamente

### Requirement: Persistência TipTap do layout
O sistema SHALL persistir a configuração de diagramação no JSON TipTap (attrs de documento e/ou de página), atualizável por comandos do editor, sem fonte de verdade paralela fora do documento.

#### Scenario: Round-trip JSON
- **WHEN** o autor define colunas, margem e espaçamento e o editor exporta JSON
- **THEN** um reload com o mesmo JSON MUST restaurar colunas, margens e espaçamentos no preview

#### Scenario: Atualização via comando
- **WHEN** o autor altera um controle da seção Diagramação
- **THEN** a mudança MUST ocorrer via cadeia/comando TipTap (update de attrs ou transformação de nodes)
- **AND** o histórico undo/redo do editor MUST poder reverter a alteração
