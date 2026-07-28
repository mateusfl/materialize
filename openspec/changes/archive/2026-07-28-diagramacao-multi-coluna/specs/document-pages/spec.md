## ADDED Requirements

### Requirement: Layout de mancha em pageDefaults
O sistema SHALL incluir em `doc.attrs.pageDefaults` (e, quando houver override, nos attrs da `page`) a configuração de layout de mancha: número de colunas, preset de margem e preset de espaçamento, além do `marginMm` já previsto.

#### Scenario: Serialização do layout
- **WHEN** o editor exporta JSON após configurar diagramação
- **THEN** `pageDefaults` (e/ou a `page` com override) MUST incluir campos de layout suficientes para restaurar colunas, margens e espaçamento

#### Scenario: Defaults compatíveis com o MVP atual
- **WHEN** um documento legado só possui `format`, `marginMm`, `header` e `footer` em `pageDefaults`
- **THEN** o editor MUST tratar colunas como 1 e usar os presets padrão `normal` de margem e espaçamento
- **AND** MUST NOT falhar ao carregar o JSON

### Requirement: Margens renderizadas no shell A4
O sistema SHALL aplicar visualmente as margens configuradas no corpo da página por CSS vars no `PageView` (não apenas persistir `marginMm` no JSON).

#### Scenario: Preview reflete marginMm / preset
- **WHEN** `pageDefaults.marginMm` ou o preset de margem ativo define valores distintos do default visual hardcoded
- **THEN** o padding do corpo da `page` no preview MUST corresponder a esses valores (convertidos para px/CSS no render)
- **AND** cabeçalho/rodapé MUST permanecer fora da mancha de conteúdo de forma consistente com o shell A4

### Requirement: Override de layout por página
O sistema SHALL permitir que a página atual receba override de layout (colunas / presets) sem obrigar todas as páginas do documento a mudarem juntas.

#### Scenario: Página com colunas diferentes
- **WHEN** o autor define 2 colunas na página 1 e 1 coluna na página 2
- **THEN** o preview MUST mostrar cada página com seu próprio número de colunas
- **AND** o JSON MUST persistir o override na respectiva `page` (ou equivalente explícito por página)

### Requirement: Colunas estruturais
O sistema SHALL representar a mancha multi-coluna com os nodes TipTap estruturais `columnLayout` e `column`, renderizados em grid CSS.

#### Scenario: Alterar contagem de colunas
- **WHEN** `setPageLayout` altera a quantidade de colunas da página
- **THEN** o editor MUST reempacotar o conteúdo nos nodes `columnLayout` / `column` compatíveis com a contagem escolhida
- **AND** o JSON MUST preservar essa estrutura explícita
