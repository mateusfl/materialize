# diagram-layout Specification

## Purpose
TBD - created by archiving change diagramacao-multi-coluna. Update Purpose after archive.
## Requirements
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
O sistema SHALL persistir a configuração de diagramação no JSON TipTap (attrs de documento e/ou de página), atualizável por comandos do editor, sem fonte de verdade paralela fora do documento. Quando a página usa `columnLayout` multi-coluna, o sistema SHALL também persistir `widths` no node `columnLayout` (além de `columns` / layout de página), de modo que proporções customizadas sobrevivam a reload.

#### Scenario: Round-trip JSON
- **WHEN** o autor define colunas, margem e espaçamento e o editor exporta JSON
- **THEN** um reload com o mesmo JSON MUST restaurar colunas, margens e espaçamentos no preview

#### Scenario: Atualização via comando
- **WHEN** o autor altera um controle da seção Diagramação
- **THEN** a mudança MUST ocorrer via cadeia/comando TipTap (update de attrs ou transformação de nodes)
- **AND** o histórico undo/redo do editor MUST poder reverter a alteração

#### Scenario: Overflow sem reflow automático
- **WHEN** conteúdo de uma mancha ou seção redimensionável ultrapassa a área útil da página
- **THEN** `PageOverflowIndicator` MUST poder sinalizar o overflow
- **AND** o sistema MUST NOT depender de `pageReflow` para mover conteúdo automaticamente

#### Scenario: Round-trip de widths no columnLayout
- **WHEN** o autor redimensiona colunas e o editor exporta JSON
- **THEN** o node `columnLayout` MUST incluir `widths` com as frações resultantes
- **AND** um reload com o mesmo JSON MUST restaurar as proporções visuais

### Requirement: Separação entre mancha multi-coluna e seção aside
O sistema SHALL tratar o layout de mancha (`columnLayout` / controles de Diagramação) e a seção com lateral (`asideLayout`) como primitives distintas: a primeira configura colunas iguais de página; a segunda é um bloco de seção inserível no miolo.

#### Scenario: Controles de Diagramação não gerenciam aside
- **WHEN** o autor usa os controles de colunas, margem ou espaçamento na seção Diagramação
- **THEN** o sistema MUST NOT criar, remover ou alterar attrs de nodes `asideLayout`

#### Scenario: Inserir aside não altera page.layout.columns
- **WHEN** o autor insere uma seção com lateral pelo menu de blocos no fluxo pleno de uma página
- **THEN** `page.attrs.layout.columns` (ou o default de mancha) MUST permanecer inalterado por essa inserção

### Requirement: Diagramação fora da toolbar superior
O sistema SHALL manter a capacidade de configurar colunas da mancha, presets de margem/espaçamento e escopo página/global, porém a UI desses controles MUST residir na sidebar de diagramação após a Etapa 2 — não na toolbar superior.

#### Scenario: Chrome sem seção Diagramação
- **WHEN** a Etapa 2 estiver concluída
- **THEN** `TipTap.svelte` MUST manter os controles de diagramação fora da chrome superior
- **AND** esses controles MUST estar acessíveis em `PageLayoutSection` dentro de `EditorSidebar`

#### Scenario: Comandos TipTap inalterados em efeito
- **WHEN** o autor muda o layout pela sidebar
- **THEN** o documento MUST atualizar via a mesma cadeia de comandos TipTap de diagramação já existente
- **AND** o JSON TipTap MUST continuar refletindo `page` / `pageDefaults.layout` como hoje

### Requirement: Renderização de columnLayout por modo
O sistema SHALL renderizar o `columnLayout` com CSS Grid usando as frações de `widths` quando válidas. A mancha criada pela Diagramação MUST usar `resizable: false`; seções inseridas pelo catálogo com “Colunas redimensionáveis” MUST usar `resizable: true` e `ColumnLayoutView`.

#### Scenario: Grid com template fracionário
- **WHEN** um `columnLayout` de 2 colunas tem `widths: [0.3, 0.7]`
- **THEN** o container MUST aplicar `grid-template-columns` proporcional a essas frações (ex.: `minmax(0, 0.3fr) minmax(0, 0.7fr)` ou CSS var equivalente)
- **AND** o gap entre colunas MUST continuar respeitando o espaçamento da diagramação da página

#### Scenario: Seção redimensionável não é mancha
- **WHEN** o autor insere “Colunas redimensionáveis” pelo catálogo
- **THEN** o `columnLayout` MUST permanecer um bloco no fluxo pleno da `page`, com `resizable: true`
- **AND** a conversão estrutural de mancha MUST continuar em `buildPageContentForColumns` de `columnStructure.ts`

#### Scenario: Sync widths ao mudar contagem de colunas
- **WHEN** o autor altera o número de colunas da mancha de 2 para 3 via Diagramação
- **THEN** o `columnLayout` resultante MUST ter 3 colunas
- **AND** `widths` MUST ser recalculado para três frações iguais (ou omitido com default igual)
- **AND** MUST NOT reutilizar um array `widths` de comprimento 2

#### Scenario: Sync widths ao reduzir colunas
- **WHEN** o autor altera de 3 para 2 colunas via Diagramação
- **THEN** o conteúdo das colunas extras MUST ser fundido conforme as regras existentes de `resizeColumnBlocks`
- **AND** `widths` MUST ter comprimento 2 (iguais ou omitido)

