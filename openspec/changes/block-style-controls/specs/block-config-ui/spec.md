## ADDED Requirements

### Requirement: Seção Estilo no Dialog de bloco

O sistema SHALL incluir na modal do shell de configuração uma seção **Estilo** dedicada (rótulo em PT-BR), separada dos campos de conteúdo, para editar aparência do bloco com draft/Salvar/Cancelar do mesmo chrome.

#### Scenario: Estilo no mesmo Dialog

- **WHEN** o autor abre o Dialog de um bloco com suporte a estilo
- **THEN** MUST ver a seção Estilo no mesmo modal (não em painel paralelo obrigatório)
- **AND** Cancelar MUST descartar alterações de estilo não salvas
- **AND** Salvar MUST persistir estilo junto com os demais attrs do formulário quando aplicável

#### Scenario: Conteúdo e estilo coexistentes

- **WHEN** o bloco tem campos de conteúdo (schema e/ou form custom) e estilo
- **THEN** o Dialog MUST apresentar ambos sem exigir reabrir o modal

### Requirement: Controles de estilo com copy amigável e borda em dois modos

O sistema SHALL apresentar na seção Estilo controles com rótulos amigáveis em PT-BR (não tokens Tailwind como rótulo primário) e SHALL incluir o seletor de aplicação de borda **Todas as bordas** / **Por lado**, além de arredondamento geral e padding em cruz.

#### Scenario: Rótulos legíveis para o autor

- **WHEN** o autor vê o controle de arredondamento
- **THEN** as opções MUST usar copys amigáveis (ex.: Nenhum, Médio, Grande, Completo)
- **AND** a persistência MUST usar os tokens/utilities mapeados (ex.: Médio → `md` → `rounded-md`)

#### Scenario: Alternar modo de borda no Dialog

- **WHEN** o autor alterna entre **Todas as bordas** e **Por lado**
- **THEN** a UI MUST trocar o layout dos controles de espessura/cor conforme o modo
- **AND** o arredondamento MUST permanecer um único controle geral
