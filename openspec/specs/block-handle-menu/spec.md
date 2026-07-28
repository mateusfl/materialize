# block-handle-menu Specification

## Purpose
TBD - created by archiving change layout-editor-blocos. Update Purpose after archive.
## Requirements
### Requirement: Menu contextual no drag-handle
O sistema SHALL exibir no dropdown do drag-handle (já usado para exclusão) ações de inserção e, quando aplicável, conversão do bloco sob o handle, além da remoção existente.

#### Scenario: Abrir menu
- **WHEN** o autor clica no grip do drag-handle de um bloco hovered
- **THEN** o menu MUST mostrar seções de inserção (e conversão quando houver opções) e a ação de remover

#### Scenario: Remover permanece disponível
- **WHEN** o autor escolhe remover no menu
- **THEN** o comportamento MUST permanecer o já especificado para exclusão de blocos (incl. unwrap de `asideLayout` preservando `main`, quando aplicável)

### Requirement: Inserção abaixo do bloco na mesma hierarquia
O sistema SHALL inserir novos blocos sempre **imediatamente abaixo** do bloco associado ao handle, como irmão no mesmo parent — nunca forçando o topo da página nem saindo do container ancestral (callout, column, aside, main, activityBlock, page, etc.), salvo quando o schema do parent não permitir o tipo escolhido.

#### Scenario: Inserir dentro de callout
- **WHEN** o handle está sobre um parágrafo filho de um `callout` e o autor insere outro bloco permitido
- **THEN** o novo node MUST aparecer logo após esse parágrafo
- **AND** MUST permanecer filho do mesmo `callout`

#### Scenario: Inserir na página / coluna
- **WHEN** o handle está sobre um bloco filho direto de `page` ou `column` e o autor insere um bloco permitido
- **THEN** o novo node MUST ser inserido imediatamente após esse bloco no mesmo parent

#### Scenario: Tipo incompatível com o parent
- **WHEN** o parent do bloco hovered não aceita determinado tipo de inserção
- **THEN** essa opção MUST estar ausente ou desabilitada no menu
- **AND** MUST NOT produzir documento inválido

### Requirement: Inserções centralizadas no menu do handle
O sistema SHALL disponibilizar no menu do handle as inserções de blocos pedagógicos e demais tipos do `blockCatalog`, sem depender de um menu “Inserir” na chrome superior.

#### Scenario: Toolbar sem Inserir
- **WHEN** a Etapa 1 estiver concluída
- **THEN** a toolbar superior MUST NOT exibir o dropdown “Inserir” de blocos
- **AND** o autor MUST conseguir inserir callout, figure, activity e seção com lateral via o menu do handle

### Requirement: Conversão do bloco selecionado
O sistema SHALL oferecer no menu, quando houver pares suportados, ações para converter o bloco hovered para outro tipo, preservando o máximo possível do conteúdo textual.

#### Scenario: Converter parágrafo em heading
- **WHEN** o bloco hovered é um parágrafo e o autor escolhe converter para um nível de heading suportado
- **THEN** o node MUST mudar de tipo no mesmo `pos`
- **AND** o texto MUST ser preservado

#### Scenario: Sem conversão segura
- **WHEN** não houver conversão segura definida para o tipo hovered
- **THEN** a seção Converter MAY ficar oculta
- **AND** o autor MUST ainda poder inserir blocos abaixo

