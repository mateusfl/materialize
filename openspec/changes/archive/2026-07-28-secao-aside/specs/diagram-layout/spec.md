## ADDED Requirements

### Requirement: Separação entre mancha multi-coluna e seção aside
O sistema SHALL tratar o layout de mancha (`columnLayout` / controles de Diagramação) e a seção com lateral (`asideLayout`) como primitives distintas: a primeira configura colunas iguais de página; a segunda é um bloco de seção inserível no miolo.

#### Scenario: Controles de Diagramação não gerenciam aside
- **WHEN** o autor usa os controles de colunas, margem ou espaçamento na seção Diagramação
- **THEN** o sistema MUST NOT criar, remover ou alterar attrs de nodes `asideLayout`

#### Scenario: Inserir aside não altera page.layout.columns
- **WHEN** o autor insere uma seção com lateral pelo menu de blocos no fluxo pleno de uma página
- **THEN** `page.attrs.layout.columns` (ou o default de mancha) MUST permanecer inalterado por essa inserção
