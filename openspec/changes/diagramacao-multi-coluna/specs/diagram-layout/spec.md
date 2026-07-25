## ADDED Requirements

### Requirement: Controles de diagramação na toolbar
O sistema SHALL exibir na toolbar superior uma seção visualmente separada rotulada “Diagramação”, distinta das seções de formatação de texto, inserção de blocos e “Nova página”.

#### Scenario: Seção visível
- **WHEN** o editor está montado com um documento carregado
- **THEN** a toolbar MUST mostrar a seção “Diagramação” com controles de colunas, margens e espaçamento

#### Scenario: Independência das outras seções
- **WHEN** o autor usa controles de Texto ou Inserir
- **THEN** a seção Diagramação MUST permanecer disponível e MUST NOT misturar seus controles dentro dessas seções

### Requirement: Seleção de colunas da mancha
O sistema SHALL permitir ao autor escolher o número de colunas da mancha tipográfica entre 1, 2 e 3.

#### Scenario: Coluna única (padrão)
- **WHEN** o documento usa o default de layout (ou o autor seleciona 1 coluna)
- **THEN** o preview da página MUST renderizar o corpo em uma única coluna
- **AND** o JSON MUST persistir `columns: 1` (ou equivalente) no layout aplicado

#### Scenario: Duas colunas
- **WHEN** o autor seleciona 2 colunas na seção Diagramação
- **THEN** o preview da página atual MUST exibir o corpo em duas colunas
- **AND** o JSON MUST refletir `columns: 2`

#### Scenario: Três colunas
- **WHEN** o autor seleciona 3 colunas na seção Diagramação
- **THEN** o preview da página atual MUST exibir o corpo em três colunas
- **AND** o JSON MUST refletir `columns: 3`

### Requirement: Presets de margem
O sistema SHALL oferecer margens apenas via presets nomeados (não valores livres nesta iteração), mapeados para milímetros e aplicados visualmente no shell da página.

#### Scenario: Aplicar preset de margem
- **WHEN** o autor escolhe um preset de margem na seção Diagramação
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
O sistema SHALL permitir ao autor escolher, via controle de rádio na seção Diagramação, se as alterações de layout se aplicam à página atual ou ao documento inteiro (global).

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

### Requirement: Reflow automático na mancha A4
O sistema SHALL limitar cada página à altura visual A4 e SHALL mover blocos que excedam a mancha para o próximo slot de diagramação, preservando a ordem de leitura.

#### Scenario: Overflow em página de coluna única
- **WHEN** o conteúdo de uma página com 1 coluna ultrapassa a altura da mancha
- **THEN** o primeiro bloco que ultrapassa (e todos os seguintes nessa página) MUST ser movido para a página seguinte
- **AND** uma nova página MUST ser criada se não houver página seguinte

#### Scenario: Overflow em diagramação multi-coluna
- **WHEN** um bloco ultrapassa a mancha dentro de uma coluna que não é a última
- **THEN** esse bloco e os seguintes da mesma coluna MUST ir para o início da próxima coluna à direita

#### Scenario: Overflow na última coluna
- **WHEN** um bloco ultrapassa a mancha na última coluna da página
- **THEN** esse bloco e os seguintes da coluna MUST ir para a coluna mais à esquerda da página seguinte (criando a página se necessário)

#### Scenario: Bloco maior que a mancha
- **WHEN** um único bloco é mais alto que a mancha disponível
- **THEN** o sistema MUST NOT entrar em loop movendo esse bloco indefinidamente
- **AND** MAY deixar esse bloco na página atual mesmo que transborde visualmente

### Requirement: Persistência TipTap do layout
O sistema SHALL persistir a configuração de diagramação no JSON TipTap (attrs de documento e/ou de página), atualizável por comandos do editor, sem fonte de verdade paralela fora do documento.

#### Scenario: Round-trip JSON
- **WHEN** o autor define colunas, margem e espaçamento e o editor exporta JSON
- **THEN** um reload com o mesmo JSON MUST restaurar colunas, margens e espaçamentos no preview

#### Scenario: Atualização via comando
- **WHEN** o autor altera um controle da seção Diagramação
- **THEN** a mudança MUST ocorrer via cadeia/comando TipTap (update de attrs ou transformação de nodes)
- **AND** o histórico undo/redo do editor MUST poder reverter a alteração
