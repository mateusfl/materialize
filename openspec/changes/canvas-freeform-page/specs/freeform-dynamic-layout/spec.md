## ADDED Requirements

### Requirement: Texto freeform flui ao redor de imagens
O sistema SHALL, na página freeform, fazer com que cada objeto `kind: text` (em modo view) quebre linhas de forma a contornar as formas das imagens da mesma página que intersectam a região do texto. Preferência: contorno hull/alpha; fallback: bounding box. O comportamento SHALL seguir o padrão do demo Pretext `dynamic-layout` (faixas horizontais + largura variável por linha).

#### Scenario: Imagem sobre a coluna de texto
- **WHEN** existe um bloco de texto e uma imagem cuja forma intersecta a área `x,y,w,h` desse texto
- **THEN** as linhas de texto em modo view MUST ocupar apenas os intervalos horizontais livres em cada faixa
- **AND** MUST NOT desenhar glifos sobre a região obstáculo (respeitando padding de wrap)

#### Scenario: Sem imagens intersectando
- **WHEN** nenhum objeto imagem intersecta a região do bloco de texto
- **THEN** o texto MUST layoutar como coluna de largura `w` do próprio bloco (quebra normal)

#### Scenario: Só imagens são obstáculos
- **WHEN** existem outros blocos de texto na página
- **THEN** esses blocos MUST NOT atuar como obstáculos para o layout de um texto
- **AND** apenas objetos `kind: image` MUST ser considerados obstáculos

### Requirement: Reflow ao mudar geometria ou conteúdo
O sistema SHALL recalcular o layout wrap dos textos afetados quando uma imagem ou o próprio texto mudar de geometria/conteúdo de forma relevante.

#### Scenario: Mover ou redimensionar imagem
- **WHEN** o autor move ou redimensiona um objeto imagem
- **THEN** todos os textos da mesma página freeform cujo layout depende dessa imagem MUST reflowar

#### Scenario: Editar ou redimensionar texto
- **WHEN** o autor altera `attrs.text` ou a largura `w` de um bloco texto
- **THEN** o layout wrap desse bloco MUST ser recalculado

### Requirement: Medição via Pretext
O sistema SHALL usar `@chenglou/pretext` (ou facade equivalente) para preparar métricas de texto e avançar linha a linha com largura variável (`layoutNextLine` / API equivalente). A geometria de intervalos por faixa (carve de retângulos) MAY viver em código local adaptado dos demos Pretext.

#### Scenario: Prepare cacheado
- **WHEN** o texto e a fonte de um bloco não mudaram
- **THEN** o sistema SHOULD reutilizar o resultado de `prepare` / `prepareWithSegments` e só recalcular o layout das linhas

### Requirement: Edição in-place sem carve ao vivo
Durante a edição (`contenteditable`), o sistema SHALL NOT exigir wrap ao vivo ao redor das imagens. Ao sair da edição, o sistema MUST reaplicar o layout wrap na view.

#### Scenario: Entrar em edição
- **WHEN** o autor dá double-click no texto
- **THEN** a área editável MAY ser a caixa retangular do bloco (largura `w`)
- **AND** MUST persistir o texto completo em `attrs.text` ao commit

#### Scenario: Sair da edição
- **WHEN** o autor pressiona Escape ou remove o foco após editar
- **THEN** o modo view MUST exibir o texto já reflowado ao redor das imagens atuais

### Requirement: Altura do bloco texto acompanha o layout
O sistema SHALL ajustar a altura `h` do objeto texto para acomodar as linhas produzidas pelo wrap (auto-height), respeitando um mínimo razoável.

#### Scenario: Texto cresce após wrap
- **WHEN** o wrap produz mais linhas do que cabem no `h` atual
- **THEN** o sistema MUST aumentar `h` o suficiente para exibir as linhas

#### Scenario: Conteúdo encolhe
- **WHEN** após reflow o número de linhas diminui
- **THEN** o sistema MAY reduzir `h` até o mínimo definido para objetos texto

### Requirement: Camadas não são requisito do wrap
O sistema MUST NOT depender de ordem `zIndex` para decidir o fluxo do texto ao redor das imagens. Empilhamento visual e remoção de `zIndex` NÃO são requisitos desta capability.

#### Scenario: Wrap independente de zIndex
- **WHEN** uma imagem e um texto se intersectam com quaisquer `zIndex`
- **THEN** o texto em modo view MUST contornar o bbox da imagem da mesma forma
