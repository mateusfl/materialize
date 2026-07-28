## ADDED Requirements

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

## MODIFIED Requirements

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
