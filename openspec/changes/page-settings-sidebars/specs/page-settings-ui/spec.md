## ADDED Requirements

### Requirement: Sidebar esquerda só com defaults globais

O sistema SHALL exibir na sidebar esquerda (já existente) os controles de diagramação e tipografia do **material** (`doc.attrs.pageDefaults`), sem toggle de escopo página/global misturado no mesmo painel.

#### Scenario: Edição global

- **WHEN** o autor altera colunas, margens ou tipografia na sidebar esquerda
- **THEN** o sistema MUST persistir os valores em `doc.attrs.pageDefaults`
- **AND** páginas sem override MUST refletir os novos defaults no preview

#### Scenario: Visual alinhado ao mock

- **WHEN** a seção de diagramação global está aberta
- **THEN** a UI MUST seguir o layout de referência em `references/diagramacao-panel` (cards de colunas, margens em mm por lado, escala tipográfica)

### Requirement: Sidebar direita de configurações da página

O sistema SHALL oferecer uma Sidebar shadcn à **direita** dedicada à página ativa, com título indicando qual página está sendo editada e seções de diagramação, tipografia, cabeçalho e rodapé.

#### Scenario: Abrir pela engrenagem

- **WHEN** o autor ativa o botão de configurações (ícone Settings) no canto superior direito de uma página
- **THEN** a sidebar direita MUST abrir para aquela página
- **AND** MUST exibir o índice/rótulo da página (ex.: “Página 2”)

#### Scenario: Fechar

- **WHEN** o autor fecha a sidebar direita ou abre as configurações de outra página
- **THEN** o estado MUST refletir a página alvo atual (ou fechar se nenhuma)

#### Scenario: Escopo implícito sem controle “Aplicar a”

- **WHEN** a sidebar esquerda ou a direita está aberta
- **THEN** MUST NOT haver controle “Esta página / Todo o material”
- **AND** o escopo MUST ser implícito (esquerda = material; direita = página atual)

### Requirement: Gatilhos Settings e lixeira na página

O sistema SHALL posicionar no canto superior direito do chrome da página: (1) botão ícone Settings para abrir a sidebar da página; (2) botão ícone lixeira para remover a página (quando houver mais de uma).

#### Scenario: Remover página por ícone

- **WHEN** o documento tem mais de uma página
- **AND** o autor ativa o ícone de lixeira
- **THEN** a página correspondente MUST ser removida
- **AND** MUST NOT haver botão textual “Remover página” no canvas

#### Scenario: Última página

- **WHEN** o documento tem apenas uma página
- **THEN** o ícone de lixeira MUST estar ausente ou desabilitado

### Requirement: Herança página → documento

O sistema SHALL resolver valores efetivos de layout/tipografia/chrome priorizando attrs da `page`; se o campo (ou o objeto parcial) estiver ausente/nulo, MUST usar o correspondente em `doc.attrs.pageDefaults`.

#### Scenario: Página sem tipografia própria

- **WHEN** a página não define tipografia
- **THEN** o preview MUST usar a escala tipográfica de `pageDefaults`

#### Scenario: Override parcial de margens

- **WHEN** a página define margens próprias
- **THEN** o preview MUST usar essas margens
- **AND** as demais páginas sem override MUST continuar com os defaults do documento
