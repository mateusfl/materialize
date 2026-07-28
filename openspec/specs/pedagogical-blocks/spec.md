# pedagogical-blocks Specification

## Purpose
TBD - created by archiving change mvp-paginas-blocos-cabecalho. Update Purpose after archive.
## Requirements
### Requirement: Callout pedagógico com variantes
O sistema SHALL oferecer um bloco `callout` com variantes P0 `objetivo`, `conceituacao`, `glossario`, `atencao` e `dica`, corpo editável como conteúdo TipTap (`block+`), e rótulo/estilo distintos por variante.

#### Scenario: Inserir callout por variante
- **WHEN** o autor escolhe inserir um callout de uma variante P0
- **THEN** o editor MUST inserir um nó `callout` com `attrs.variant` correspondente
- **AND** a UI MUST exibir rótulo e estilo associados à variante

#### Scenario: Corpo editável
- **WHEN** o autor digita dentro de um callout
- **THEN** o sistema MUST permitir parágrafos, listas e marcas inline no corpo
- **AND** o conteúdo MUST serializar como `content` do nó (não como string em attrs)

#### Scenario: Variant inválida rejeitada
- **WHEN** um documento tenta carregar `callout` com `variant` fora do conjunto P0
- **THEN** o schema/editor MUST rejeitar ou normalizar para um valor válido documentado

### Requirement: Figura com acessibilidade
O sistema SHALL oferecer um bloco `figure` com URL da imagem, texto alternativo obrigatório na confirmação e legenda opcional, em fluxo preview-first com Dialog `BlockConfigChrome`.

#### Scenario: Alt obrigatório
- **WHEN** o autor confirma no Dialog uma figure sem `alt` preenchido
- **THEN** a UI MUST impedir a confirmação ou MUST exigir `alt` não vazio antes de persistir

#### Scenario: Legenda opcional
- **WHEN** o autor define `caption`
- **THEN** o preview MUST exibir a legenda abaixo da imagem
- **AND** o JSON MUST incluir `attrs.caption`

#### Scenario: URL inválida
- **WHEN** a URL da imagem falha ao carregar
- **THEN** o preview MUST exibir estado de erro visível

### Requirement: Bloco de atividade aberta
O sistema SHALL oferecer um bloco `activityBlock` com enunciado rico e itens abertos numerados, com área de resposta visual por item no preview.

#### Scenario: Enunciado e itens
- **WHEN** o autor insere um `activityBlock` e adiciona três itens abertos
- **THEN** o preview MUST mostrar enunciado editável e itens numerados `1.`, `2.`, `3.`
- **AND** cada item MUST exibir área de resposta visual

#### Scenario: Reordenar itens
- **WHEN** o autor reordena itens da atividade
- **THEN** a numeração MUST atualizar automaticamente
- **AND** a ordem MUST persistir no JSON

### Requirement: Inserção de blocos pela UI
O sistema SHALL permitir inserir callout, figure e activityBlock pelo menu do drag handle (`blockCatalog` / `blockDragHandle`) sem editar código.

#### Scenario: Smoke test de página EF
- **WHEN** o autor monta um material com heading, parágrafos, callout `conceituacao`, figure, activityBlock com 3 itens e uma `page` com cabeçalho customizado
- **THEN** o editor MUST permitir a montagem apenas pela UI
- **AND** `editor.getJSON()` MUST produzir documento válido com todos os nós e attrs

