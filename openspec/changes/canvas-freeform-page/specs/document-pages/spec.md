## ADDED Requirements

### Requirement: Inserção de página freeform
O sistema SHALL permitir criar uma página freeform no documento sem alterar o comportamento de inserção de páginas flow existentes.

#### Scenario: Nova página flow permanece
- **WHEN** o autor aciona a ação existente de “Nova página” (flow)
- **THEN** o editor MUST inserir uma página com modo flow (default)
- **AND** o preview MUST continuar mostrando o shell A4 tipográfico

#### Scenario: Numeração inclui freeform
- **WHEN** o documento contém páginas flow e freeform
- **THEN** a numeração sequencial em runtime MUST contar todas as páginas na ordem do documento
- **AND** o JSON MUST NOT armazenar o número como fonte de verdade
