## ADDED Requirements

### Requirement: Schema para activityBlock e asideLayout

O sistema SHALL manter schemas de configuração para os tipos TipTap `activityBlock` e `asideLayout`, mapeando campos escalares aos attrs públicos existentes sem alterar nomes no JSON.

#### Scenario: Schema activityBlock com title

- **WHEN** o editor carrega os schemas de configuração
- **THEN** MUST existir schema para `activityBlock` com campo `title` no grupo `content`
- **AND** o attr TipTap correspondente MUST permanecer `title`

#### Scenario: Schema asideLayout com side e ratio

- **WHEN** o editor carrega os schemas de configuração
- **THEN** MUST existir schema para `asideLayout` com enums `side` e `ratio`
- **AND** os valores MUST corresponder a `left`|`right` e `1-2`|`1-3` com defaults `left` e `1-3`

#### Scenario: Enum inválido de aside normaliza

- **WHEN** `readBlockConfig` recebe `side` ou `ratio` fora do conjunto do schema
- **THEN** MUST aplicar o default documentado do campo

### Requirement: Escape hatch schema e form no mesmo Dialog

O sistema SHALL permitir que um bloco combine formulário gerado pelo schema com um snippet de formulário custom no mesmo `BlockConfigChrome`, sob o contrato de draft/Salvar/Cancelar.

#### Scenario: Ambos renderizados juntos

- **WHEN** o NodeView fornece `schema` e `form` ao shell
- **THEN** o Dialog MUST exibir os controles do schema e o conteúdo do snippet `form`
- **AND** Cancelar MUST descartar alterações de ambos
- **AND** Salvar MUST persistir attrs do schema e os attrs custom fornecidos pelo NodeView
