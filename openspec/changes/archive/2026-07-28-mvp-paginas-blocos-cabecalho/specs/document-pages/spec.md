## ADDED Requirements

### Requirement: Documento com defaults de página
O sistema SHALL persistir no JSON TipTap atributos de documento `version` e `pageDefaults` contendo formato A4, margens e cabeçalho/rodapé padrão.

#### Scenario: Serialização inclui pageDefaults
- **WHEN** o autor edita o material e o editor exporta JSON
- **THEN** o nó `doc` MUST incluir `attrs.version` e `attrs.pageDefaults` com `format`, `marginMm`, `header` e `footer`

#### Scenario: Herança de cabeçalho padrão
- **WHEN** uma `page` não possui header próprio
- **THEN** o preview MUST exibir o cabeçalho de `doc.attrs.pageDefaults.header`

### Requirement: Página first-class
O sistema SHALL modelar o documento como `doc > page+`, onde cada `page` é um container isolado com cabeçalho/rodapé próprios e conteúdo de blocos.

#### Scenario: Inserir nova página
- **WHEN** o autor aciona “Nova página” em `PagesSection`
- **THEN** o editor MUST inserir um nó `page` após a página atual
- **AND** o preview MUST mostrar uma nova folha A4 independente

#### Scenario: Cabeçalho customizado na página
- **WHEN** o autor edita `header.left`, `header.center` ou `header.right` na página
- **THEN** o preview dessa página MUST refletir esses valores
- **AND** o JSON MUST persistir os attrs no nó `page`

### Requirement: Shell visual A4 e numeração
O sistema SHALL renderizar cada `page` em um shell visual A4 com gap entre folhas, e SHALL calcular numeração sequencial em runtime sem persistir o número no JSON.

#### Scenario: Preview A4
- **WHEN** o documento é exibido no editor
- **THEN** cada `page` MUST ter largura aproximada de A4 (~210mm / ~794px) e gap entre folhas

#### Scenario: Numeração calculada
- **WHEN** o documento contém N nós `page`
- **THEN** o preview MUST mostrar números 1..N
- **AND** o JSON MUST NOT armazenar o número de página como fonte de verdade

### Requirement: Indicador visual de overflow
O sistema SHALL sinalizar visualmente, por meio de `PageOverflowIndicator`, quando o conteúdo de uma `page` exceder sua mancha A4.

#### Scenario: Conteúdo excede a página
- **WHEN** o conteúdo de uma `page` ultrapassa a altura disponível da mancha
- **THEN** o editor MUST exibir o indicador visual de overflow
- **AND** MUST NOT mover blocos entre páginas nem criar páginas automaticamente

### Requirement: Reordenação por drag handle
O sistema SHALL permitir reordenar blocos de conteúdo via handle de arraste que aparece ao lado do bloco no hover (não arrastando a página inteira pelo mesmo handle).

#### Scenario: Handle no hover
- **WHEN** o autor passa o mouse sobre um bloco dentro de uma página
- **THEN** um handle de arraste MUST aparecer à esquerda do bloco

#### Scenario: Arrastar bloco
- **WHEN** o autor arrasta o handle e solta em outra posição válida
- **THEN** o bloco MUST ser movido e o JSON MUST refletir a nova ordem
