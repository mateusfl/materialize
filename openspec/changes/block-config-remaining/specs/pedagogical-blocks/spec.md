## MODIFIED Requirements

### Requirement: Bloco de atividade aberta

O sistema SHALL oferecer um bloco `activityBlock` com enunciado rico (`NodeViewContent`), título e itens abertos numerados configuráveis via `BlockConfigChrome` (schema para `title` + escape hatch para `items`), com área de resposta visual por item no preview. O preview MUST exibir título e labels de forma estática; a edição de título/itens MUST ocorrer no Dialog.

#### Scenario: Enunciado e itens

- **WHEN** o autor insere um `activityBlock` e, no Dialog, adiciona três itens abertos e salva
- **THEN** o preview MUST mostrar enunciado editável na mancha e itens numerados `1.`, `2.`, `3.`
- **AND** cada item MUST exibir área de resposta visual

#### Scenario: Reordenar itens

- **WHEN** o autor reordena itens da atividade no Dialog e confirma Salvar
- **THEN** a numeração MUST atualizar automaticamente no preview
- **AND** a ordem MUST persistir no JSON (`attrs.items`)

#### Scenario: Draft de itens descartado no Cancelar

- **WHEN** o autor abre o Dialog, reordena ou adiciona itens e cancela
- **THEN** `attrs.items` MUST permanecer inalterado

#### Scenario: Título só no Dialog

- **WHEN** o preview da activity está visível na mancha
- **THEN** MUST NOT haver Input permanente de título no header do bloco
- **AND** o título salvo MUST aparecer como texto estático

#### Scenario: Round-trip JSON

- **WHEN** o autor salva título e itens e exporta `getJSON`
- **THEN** um editor recarregado com esse JSON MUST restaurar o mesmo `title` e a mesma ordem de `items`
