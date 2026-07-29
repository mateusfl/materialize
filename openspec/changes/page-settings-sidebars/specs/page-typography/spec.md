## ADDED Requirements

### Requirement: Escala tipográfica no documento

O sistema SHALL persistir em `pageDefaults` (e opcionalmente override em `page`) uma escala tipográfica com entradas para H1, H2, H3, H4 e Body, cada uma com tamanho em px e peso (heading: semibold|bold; body: regular|medium).

#### Scenario: Defaults tipográficos

- **WHEN** um documento novo é criado
- **THEN** `pageDefaults` MUST incluir uma escala tipográfica com valores padrão alinhados ao mock de referência (ex.: H1 25/bold, H2 24/semibold, H3 16/semibold, H4 14/semibold, Body 12/regular)
- **AND** MUST incluir entradas de chrome `header` e `footer` (tamanho em px + peso regular|medium)

#### Scenario: Aplicação no preview

- **WHEN** a escala tipográfica efetiva de uma página muda
- **THEN** o preview A4 MUST refletir tamanhos/pesos nos estilos tipográficos correspondentes (headings TipTap / corpo)
- **AND** o texto de cabeçalho e rodapé da página MUST usar as entradas `header`/`footer` da escala efetiva

#### Scenario: Override por página

- **WHEN** o autor altera tipografia na sidebar da página
- **THEN** o JSON daquela `page` MUST persistir o override
- **AND** outras páginas sem override MUST permanecer nos defaults do documento

#### Scenario: Extensão da escala na UI

- **WHEN** um novo nível tipográfico é adicionado ao modelo (`TypographyScale` + metadados de UI)
- **THEN** as sidebars de diagramação MUST renderizar o novo nível sem duplicar markup hard-coded por nível
