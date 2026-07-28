# resizable-columns Specification

## Purpose
TBD - created by archiving change resizable-column-layout. Update Purpose after archive.
## Requirements
### Requirement: Larguras fracionárias em seções redimensionáveis
O sistema SHALL persistir no node `columnLayout` os atributos `widths` e `resizable`. `widths` é um array de frações positivas com o mesmo comprimento do número de colunas filhas, cuja soma MUST ser aproximadamente `1` (tolerância ≤ 0.001). Na ausência de `widths` válido, o sistema MUST tratar as colunas como iguais (`1/n` cada).

#### Scenario: Default igual em layout novo
- **WHEN** um `columnLayout` de 2 colunas é criado sem `widths` explícito (ex.: via Diagramação)
- **THEN** a renderização MUST usar larguras iguais
- **AND** o JSON MAY omitir `widths` ou persistir `[0.5, 0.5]`

#### Scenario: Modos de columnLayout
- **WHEN** a Diagramação cria a mancha multi-coluna de uma página
- **THEN** o `columnLayout` MUST usar `resizable: false`
- **WHEN** o autor insere “Colunas redimensionáveis” pelo catálogo
- **THEN** o `columnLayout` MUST usar `resizable: true`

#### Scenario: Layout assimétrico persistido
- **WHEN** o JSON TipTap contém `columnLayout` com `widths: [0.25, 0.75]`
- **THEN** o preview MUST renderizar a primeira coluna com ~1/4 e a segunda com ~3/4 da largura útil
- **AND** um reload com o mesmo JSON MUST restaurar essas proporções

#### Scenario: widths inválido cai no default
- **WHEN** `widths` tem comprimento diferente do número de colunas, contém valores ≤ 0, ou a soma difere de 1 além da tolerância
- **THEN** o sistema MUST ignorar esse `widths` na renderização
- **AND** MUST aplicar larguras iguais `1/n`

### Requirement: Gutter arrastável entre colunas
O sistema SHALL exibir, por `ColumnLayoutView`, um handle de resize no divisor vertical entre cada par de colunas adjacentes de um `columnLayout` com `resizable: true`, com cursor horizontal de redimensionamento (`col-resize` / `↔`), no estilo do Notion.

#### Scenario: Hover no divisor
- **WHEN** o autor posiciona o ponteiro sobre o gutter entre duas colunas
- **THEN** o cursor MUST indicar resize horizontal
- **AND** um indicador visual do divisor MUST ficar aparente

#### Scenario: Arrastar altera proporções vizinhas
- **WHEN** o autor arrasta o gutter entre a coluna `i` e a coluna `i+1`
- **THEN** a largura visual de `i` e `i+1` MUST mudar em sentido oposto
- **AND** as demais colunas MUST manter suas frações
- **AND** o texto em cada coluna MUST reflowar conforme a nova largura

#### Scenario: Limite mínimo por coluna
- **WHEN** o autor arrasta o gutter até o limite
- **THEN** nenhuma coluna envolvida MUST ficar abaixo de uma fração mínima configurada (ex.: 0.15 ou equivalente em px)
- **AND** o layout MUST permanecer utilizável (sem colapso total da coluna)

### Requirement: Comando setColumnWidths
O sistema SHALL expor um comando TipTap `setColumnWidths(widths)` que atualiza o `columnLayout` sob o cursor (ou o layout selecionado), normaliza/valida as frações e participa do histórico undo/redo.

#### Scenario: Atualizar via comando
- **WHEN** o autor conclui um drag de resize (ou um caller invoca `setColumnWidths`)
- **THEN** o JSON TipTap MUST refletir o novo `widths`
- **AND** a mudança MUST ser desfazível com undo

#### Scenario: Comando fora de columnLayout
- **WHEN** o cursor não está dentro de um `columnLayout` e `setColumnWidths` é invocado
- **THEN** o comando MUST retornar false
- **AND** MUST NOT alterar o documento

### Requirement: Demo comparável ao asideLayout
O sistema SHALL incluir no conteúdo de demonstração pelo menos um `columnLayout` com proporções ~iguais (1:1) e um com proporções ~1:3, para o autor comparar visualmente com a seção `asideLayout` existente (que permanece disponível neste experimento).

#### Scenario: Demo carrega ambos os padrões
- **WHEN** o editor abre com o conteúdo demo do experimento
- **THEN** MUST existir um `columnLayout` com larguras aproximadamente iguais
- **AND** MUST existir um `columnLayout` com a primeira coluna claramente mais estreita (~1:3)
- **AND** MUST continuar existindo ao menos um `asideLayout` para comparação lado a lado

