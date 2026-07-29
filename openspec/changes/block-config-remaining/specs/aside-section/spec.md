## MODIFIED Requirements

### Requirement: Lado e proporção pela API de comandos

O sistema SHALL persistir no node `asideLayout` o lado da lateral (`left` | `right`) e a proporção por preset (`1-2` | `1-3`), com defaults `left` e `1-3`. Os comandos `insertAsideLayout` e `setAsideLayout` expõem esses attrs. A edição autorável de lado e proporção MUST estar disponível via Dialog `BlockConfigChrome` alimentado pelo schema de configuração do tipo `asideLayout`.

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

#### Scenario: Alterar lado e proporção no Dialog

- **WHEN** o autor abre a configuração do `asideLayout`, altera `side` e/ou `ratio` e salva
- **THEN** o layout visual MUST refletir os novos valores
- **AND** o JSON TipTap MUST persistir `side` e `ratio` correspondentes
- **AND** desfazer MUST reverter esses attrs
