# aside-section Specification

## Purpose
TBD - created by archiving change secao-aside. Update Purpose after archive.
## Requirements
### Requirement: Inserção de seção com lateral
O sistema SHALL permitir inserir uma seção tipográfica com coluna lateral (`aside`) e fluxo principal (`main`) via a UI de inserção de blocos, distinta dos controles de colunas da mancha (Diagramação).

#### Scenario: Inserir pelo menu de blocos
- **WHEN** o autor escolhe inserir “Seção com lateral” (ou rótulo equivalente) com o cursor em um local que aceita blocos
- **THEN** o editor MUST inserir um node `asideLayout` contendo `aside` e `main` com pelo menos um bloco editável em cada célula

#### Scenario: Não confundir com diagramação de mancha
- **WHEN** o autor altera o seletor 1/2/3 colunas na seção Diagramação
- **THEN** essa ação MUST NOT criar nem remover nodes `asideLayout`
- **AND** MUST continuar afetando apenas o `columnLayout` / layout de mancha da página

### Requirement: Lado e proporção pela API de comandos
O sistema SHALL persistir no node `asideLayout` o lado da lateral (`left` | `right`) e a proporção por preset (`1-2` | `1-3`), com defaults `left` e `1-3`. Os comandos `insertAsideLayout` e `setAsideLayout` expõem esses attrs; controles de UI para alterá-los são diferidos.

#### Scenario: Defaults na inserção
- **WHEN** uma seção é inserida sem opções extras
- **THEN** `aside` MUST aparecer à esquerda
- **AND** a proporção visual MUST corresponder ao preset `1-3` (lateral mais estreita)

#### Scenario: Alterar lado pelo comando
- **WHEN** um caller invoca `setAsideLayout` com o lado `right`
- **THEN** a lateral MUST renderizar à direita do fluxo principal
- **AND** o JSON TipTap MUST refletir `side: "right"`

#### Scenario: Alterar proporção pelo comando
- **WHEN** um caller invoca `setAsideLayout` com o preset `1-2`
- **THEN** a lateral MUST ficar visualmente mais larga que no preset `1-3`
- **AND** o JSON TipTap MUST refletir `ratio: "1-2"`

### Requirement: Conteúdo editável nas células
O sistema SHALL permitir editar blocos tipados (`paragraph`, headings, `callout`, `figure`, `activityBlock`, listas, etc. conforme o schema) dentro de `aside` e de `main`, com drag-handle nos blocos internos — não no wrapper da seção.

#### Scenario: Digitar no aside e no main
- **WHEN** o autor foca cada célula e digita
- **THEN** o conteúdo MUST ser persistido na célula correspondente no JSON

#### Scenario: Drag-handle interno
- **WHEN** o autor passa o cursor sobre um parágrafo dentro de `main`
- **THEN** o drag-handle MUST aparecer para esse bloco
- **AND** MUST NOT selecionar/arrastar o `asideLayout` inteiro como alvo preferencial do handle aninhado

### Requirement: Alturas independentes (sem wrap)
O sistema SHALL renderizar `aside` e `main` em grid com `align-items` no início, de modo que a célula mais curta NÃO estique até a altura da outra e o texto do `main` NÃO flua por baixo do `aside` no v1.

#### Scenario: Aside mais curto que o main
- **WHEN** o `aside` tem pouco conteúdo e o `main` tem muito
- **THEN** o `aside` MUST terminar visualmente antes do `main`
- **AND** o `main` MUST manter a largura da sua coluna até o fim da seção

### Requirement: Overflow decorado sem reflow
O sistema SHALL NÃO executar reflow interno entre `aside` e `main` nem mover automaticamente o `asideLayout`. `PageOverflowIndicator` MUST poder inspecionar as células para sinalizar visualmente seus blocos que ultrapassarem a mancha.

#### Scenario: Seção que ultrapassa a página
- **WHEN** um `asideLayout` ultrapassa o limite inferior da mancha
- **THEN** o sistema MUST sinalizar o overflow nos blocos aplicáveis de `aside` e/ou `main`
- **AND** MUST NOT separar, mover ou refluir `aside` e `main` automaticamente

### Requirement: Persistência TipTap
O sistema SHALL serializar `asideLayout` (attrs + filhos) no JSON TipTap de forma que um reload com o mesmo JSON restaure lado, proporção e conteúdo das células.

#### Scenario: Round-trip JSON
- **WHEN** o autor insere uma seção, edita aside/main e exporta `getJSON`
- **THEN** um editor recarregado com esse JSON MUST exibir a mesma estrutura visual e de conteúdo

### Requirement: Undo/redo
O sistema SHALL incluir inserção, remoção e mudanças de attrs (`side`, `ratio`) da seção no histórico de undo/redo do editor.

#### Scenario: Desfazer inserção
- **WHEN** o autor insere uma seção e pressiona desfazer
- **THEN** a seção MUST ser removida do documento

