## ADDED Requirements

### Requirement: Página freeform no documento
O sistema SHALL permitir páginas com `mode` freeform no documento TipTap `doc > page+`, distintas das páginas flow tipográficas, com default `flow` quando o attr estiver ausente.

#### Scenario: Documento legado sem mode
- **WHEN** um JSON TipTap existente não declara `page.attrs.mode`
- **THEN** o editor MUST tratar a página como flow
- **AND** MUST NOT falhar ao carregar o documento

#### Scenario: Página freeform persistida
- **WHEN** o autor insere uma página freeform e exporta JSON
- **THEN** o nó `page` correspondente MUST incluir `attrs.mode` freeform
- **AND** MUST incluir geometria e conteúdo dos objetos freeform
- **AND** MUST NOT exigir attrs de câmera

### Requirement: Viewport fixo com origem no topo-esquerdo
O sistema SHALL renderizar a página freeform com viewport fixo. As coordenadas dos objetos SHALL ser relativas ao topo-esquerdo da área de conteúdo.

#### Scenario: Posicionamento a partir da origem
- **WHEN** um objeto freeform tem `x` e `y` definidos
- **THEN** o preview MUST posicioná-lo a partir dessa origem
- **AND** arrastar o fundo da página MUST NOT deslocar a origem

### Requirement: Objetos texto e imagem com geometria absoluta
O sistema SHALL representar o conteúdo da página freeform como objetos atom (`freeformBlock`) com `kind` `text` ou `image`, geometria `x,y,w,h` (e `zIndex` opcional para empilhamento visual), coords negativas permitidas, e payload em attrs (`text` ou `src`), **sem** filhos TipTap (parágrafos/callouts) dentro do objeto. O fluxo tipográfico do texto ao redor de imagens é especificado em `freeform-dynamic-layout`.

#### Scenario: Mover objeto
- **WHEN** o autor arrasta um objeto freeform
- **THEN** a posição visual MUST atualizar
- **AND** o JSON MUST persistir `x`/`y` (incluindo negativos)

#### Scenario: Overhang parcial
- **WHEN** o objeto intersecta a página com overhang (ex.: `x < 0`)
- **THEN** o sistema MUST preservar o objeto
- **AND** MUST NOT clampar `x`/`y` para zero só por serem negativos

#### Scenario: Texto persistido em attr
- **WHEN** o autor edita o texto de um objeto `kind: text`
- **THEN** o valor MUST ser persistido em `attrs.text` (não como nós TipTap filhos)

#### Scenario: Imagem persistida em attr
- **WHEN** existe um objeto `kind: image` com `src`
- **THEN** o preview MUST exibir a imagem
- **AND** o JSON MUST persistir `attrs.src`

### Requirement: Remoção quando o bounding box sai por completo
O sistema SHALL remover o objeto ao concluir move/resize se o bbox inteiro estiver fora da página; overhang parcial MUST NOT remover.

#### Scenario: Bbox totalmente fora → delete
- **WHEN** o autor solta um objeto com `x+w <= 0` OU `y+h <= 0` OU `x >= pageWidth` OU `y >= pageHeight`
- **THEN** o editor MUST remover o objeto do documento

#### Scenario: Overhang parcial → permanece
- **WHEN** o objeto ainda intersecta a página
- **THEN** o editor MUST NOT remover o objeto

### Requirement: Ciclo view e edição de texto in-place
O sistema SHALL permitir editar objetos de texto via DOM (`contenteditable` ou equivalente), sem editor TipTap aninhado nem menu slash dentro do objeto. Double-click entra em edição; Escape ou blur commitam.

#### Scenario: Entrar em edição
- **WHEN** o autor dá double-click em um objeto texto
- **THEN** o texto MUST ficar editável in-place na bbox

#### Scenario: Sair da edição
- **WHEN** o autor pressiona Escape ou remove o foco
- **THEN** o texto MUST ser commitado em `attrs.text`
- **AND** o objeto MUST voltar ao modo view/seleção

#### Scenario: Sem slash TipTap no objeto
- **WHEN** o autor digita `/` dentro da edição do objeto freeform
- **THEN** o sistema MUST NOT abrir o menu de inserção de blocos TipTap da página flow

### Requirement: Seleção e resize
O sistema SHALL exibir bounding box e handles de redimensionamento no objeto selecionado (não em edição de texto), permitindo alterar `w`/`h`.

#### Scenario: Resize
- **WHEN** o autor arrasta um handle de resize
- **THEN** `w` e/ou `h` MUST atualizar no modelo

### Requirement: Inserção de página e objetos na UI
O sistema SHALL oferecer ação para criar página freeform e para inserir objetos texto e imagem nessa página.

#### Scenario: Nova página livre
- **WHEN** o autor aciona “Nova página livre”
- **THEN** o editor MUST inserir uma página freeform com pelo menos um objeto texto inicial (ou vazia pronta para inserção)

#### Scenario: Inserir texto/imagem
- **WHEN** o autor aciona inserir texto ou imagem na página freeform
- **THEN** o editor MUST adicionar o objeto correspondente com geometria inicial

### Requirement: Isolamento do fluxo tipográfico
O sistema SHALL NOT aplicar `columnLayout` / overflow A4 tipográfico às páginas freeform, e SHALL NOT permitir DnD cross-mode flow↔freeform na v1.

#### Scenario: Controles flow desligados
- **WHEN** a página atual é freeform
- **THEN** colunas tipográficas e `PageOverflowIndicator` MUST NOT se aplicar a essa página
