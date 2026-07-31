## ADDED Requirements

### Requirement: Persistência de estilo como classes Tailwind

O sistema SHALL persistir o estilo visual customizado de um bloco em um attr TipTap string (ex.: `className`) contendo nomes de classes Tailwind whitelistadas, separados por espaço, de forma que `editor.getJSON()` preserve o valor no round-trip.

#### Scenario: Salvar gera classes no JSON

- **WHEN** o autor confirma fundo, borda e paddings válidos no Dialog
- **THEN** o attr de estilo do node MUST conter as classes Tailwind correspondentes ao catálogo
- **AND** recarregar o documento a partir do JSON MUST restaurar o mesmo attr

#### Scenario: Attr ausente usa default vazio

- **WHEN** um documento legado omite o attr de estilo
- **THEN** a leitura MUST tratar como string vazia
- **AND** MUST NOT aplicar classes de override além das classes base do NodeView

#### Scenario: Classe fora do catálogo é ignorada na UI

- **WHEN** o attr contém um token que não pertence ao catálogo do MVP
- **THEN** a UI de estilo MUST ignorar esse token ao hidratar os controles
- **AND** MUST preservar ou descartar de forma documentada sem corromper os tokens válidos restantes

### Requirement: Catálogo de utilities do MVP

O sistema SHALL mapear controles de estilo a um catálogo finito de utilities Tailwind cobrindo: cor de fundo, borda (unificada ou por lado), arredondamento geral e padding por lado (top/right/bottom/left).

#### Scenario: Controles cobrem o MVP

- **WHEN** a seção Estilo é exibida
- **THEN** MUST existir controle para fundo, aplicação de borda (todas ou por lado), espessura e cor de borda conforme o modo, arredondamento e os quatro paddings
- **AND** cada valor escolhido MUST corresponder a pelo menos uma utility do catálogo

### Requirement: Copys amigáveis na UI mapeados a tokens Tailwind

O sistema SHALL exibir na seção Estilo rótulos amigáveis em PT-BR para o autor, enquanto o estado serializado e o attr de estilo usam os tokens/utilities do catálogo Tailwind (ex.: copy **Médio** ↔ token `md` ↔ class `rounded-md`).

#### Scenario: Arredondamento usa copy amigável

- **WHEN** o autor escolhe a opção rotulada **Médio** no controle de arredondamento
- **THEN** o attr de estilo MUST incluir `rounded-md` (ou equivalente do catálogo para o token `md`)
- **AND** a UI MUST NOT exigir que o autor veja ou digite o token `md` como rótulo primário

#### Scenario: Modo de borda usa copy amigável

- **WHEN** o autor escolhe **Todas as bordas** ou **Por lado**
- **THEN** a UI MUST refletir o modo correspondente (`all` ou `sides`)
- **AND** ao salvar, as utilities geradas MUST seguir o modo (unificadas vs `border-t-*` / `border-r-*` / `border-b-*` / `border-l-*`)

### Requirement: Borda unificada ou por lado

O sistema SHALL permitir configurar a borda do bloco no modo **todas as bordas** (mesma espessura e cor em todos os lados) ou **por lado** (espessura e cor independentes por lado), serializando para as utilities Tailwind correspondentes. O arredondamento SHALL permanecer geral (um valor para todos os cantos) no MVP.

#### Scenario: Modo todas as bordas

- **WHEN** o autor está em **Todas as bordas**, define espessura e cor, e salva
- **THEN** o attr MUST conter utilities unificadas de espessura e cor (ex.: `border-2 border-indigo-500`)
- **AND** MUST NOT exigir utilities por lado para representar essa escolha

#### Scenario: Modo por lado

- **WHEN** o autor está em **Por lado**, define espessuras e/ou cores distintas por lado, e salva
- **THEN** o attr MUST conter utilities por lado para os lados com espessura > 0 (ex.: `border-t-2 border-t-indigo-500`)
- **AND** a UI MUST identificar visualmente cada lado (Superior, Direita, Inferior, Esquerda)

#### Scenario: Hidratação detecta o modo

- **WHEN** o attr contém utilities de borda por lado do catálogo
- **THEN** a UI MUST abrir no modo **Por lado**
- **WHEN** o attr contém apenas utilities unificadas de borda do catálogo
- **THEN** a UI MUST abrir no modo **Todas as bordas**

### Requirement: Seção Estilo e UI de padding por lado

O sistema SHALL oferecer na modal de configuração do bloco uma seção dedicada **Estilo**, distinta da seção de conteúdo, incluindo um arranjo de paddings que identifique visualmente cada lado (superior, direita, inferior, esquerda) junto ao respectivo input.

#### Scenario: Seção dedicada no Dialog

- **WHEN** o autor abre a configuração de um bloco com suporte a estilo
- **THEN** o Dialog MUST exibir a seção Estilo além dos campos de conteúdo (quando houver)

#### Scenario: Padding com lados explícitos

- **WHEN** o autor altera o padding superior no controle de estilo
- **THEN** a UI MUST deixar claro que o valor se aplica ao lado superior
- **AND** ao salvar, a class correspondente (ex.: `pt-*`) MUST ser refletida no attr de estilo

### Requirement: Preview aplica classes persistidas

O sistema SHALL aplicar as classes do attr de estilo no wrapper visual do bloco no preview da página, em combinação com as classes estruturais base do NodeView.

#### Scenario: Preview após salvar

- **WHEN** o autor salva um fundo e um padding distintos do default
- **THEN** o preview do bloco na mancha MUST refletir visualmente essas classes
- **AND** Cancelar após editar o draft MUST NOT alterar o preview
