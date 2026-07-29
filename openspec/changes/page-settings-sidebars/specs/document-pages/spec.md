## ADDED Requirements

### Requirement: Header e footer editados na sidebar da página

O sistema SHALL editar `header` e `footer` da página ativa na sidebar direita (seções dedicadas), com os mesmos campos de hoje (esquerda/centro/direita; checkbox de número da página no cabeçalho), e MUST NOT exibir esses inputs embutidos no shell A4.

#### Scenario: Editar cabeçalho na sidebar

- **WHEN** o autor altera `header.center` na sidebar da página
- **THEN** o preview da folha MUST refletir o valor
- **AND** o JSON MUST persistir em `page.attrs.header`

#### Scenario: Canvas sem formulário de chrome

- **WHEN** o autor visualiza a página no corredor central
- **THEN** MUST NOT haver campos de input de cabeçalho/rodapé no corpo da folha

### Requirement: Herança de chrome no preview

O sistema SHALL, no preview, usar `page.attrs.header`/`footer` quando definidos; se vazios ou ausentes de forma que indiquem herança, MUST exibir os valores de `doc.attrs.pageDefaults.header`/`footer`.

#### Scenario: Página sem header próprio

- **WHEN** a página não define header próprio
- **THEN** o preview MUST exibir o cabeçalho de `pageDefaults`

## MODIFIED Requirements

### Requirement: Página first-class

O sistema SHALL modelar o documento como `doc > page+`, onde cada `page` é um container isolado com conteúdo de blocos e attrs opcionais de layout/tipografia/chrome; a edição de chrome e diagramação da página ocorre na sidebar direita, e a folha prioriza a visualização do resultado.

#### Scenario: Inserir nova página

- **WHEN** o autor aciona “Nova página”
- **THEN** o editor MUST inserir um nó `page` após a página atual
- **AND** o preview MUST mostrar uma nova folha A4 independente

#### Scenario: Cabeçalho customizado na página

- **WHEN** o autor edita `header.left`, `header.center` ou `header.right` na sidebar da página
- **THEN** o preview dessa página MUST refletir esses valores
- **AND** o JSON MUST persistir os attrs no nó `page`
