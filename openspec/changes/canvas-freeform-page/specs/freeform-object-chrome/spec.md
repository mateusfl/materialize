## ADDED Requirements

### Requirement: Oito handles de redimensionamento
O sistema SHALL exibir oito handles (N, S, E, W, NE, NW, SE, SW) no objeto freeform selecionado (não em edição de texto), permitindo alterar `w`/`h` (e `x`/`y` quando a âncora oposta exigir).

#### Scenario: Resize pela borda norte
- **WHEN** o autor arrasta o handle N
- **THEN** `y` e `h` MUST atualizar mantendo a borda sul fixa
- **AND** `h` MUST respeitar o mínimo definido

#### Scenario: Resize pelo canto SE
- **WHEN** o autor arrasta o handle SE
- **THEN** `w` e `h` MUST atualizar mantendo o canto NW fixo

### Requirement: Rotação de objetos freeform
O sistema SHALL persistir `attrs.rotation` (graus) e aplicar rotação visual ao conteúdo do objeto. O chrome de seleção (handles) SHALL seguir o frame local rotacionado.

#### Scenario: Rotacionar via handle
- **WHEN** o autor arrasta o handle de rotação
- **THEN** `rotation` MUST atualizar no modelo
- **AND** o preview MUST refletir o ângulo

#### Scenario: Snap com Shift
- **WHEN** o autor rotaciona com Shift pressionado
- **THEN** o ângulo MUST ajustar em incrementos de 15°

#### Scenario: Delete com AABB rotacionado
- **WHEN** o autor solta um objeto rotacionado cuja AABB axis-aligned está totalmente fora da página
- **THEN** o editor MUST remover o objeto
- **AND** overhang parcial da AABB MUST NOT remover

### Requirement: Tipografia editável do bloco texto
O sistema SHALL persistir tipografia do bloco texto em attrs (`fontFamily`, `fontSize`, `color`, `textAlign`, e opcionalmente `fontWeight` / `fontStyle`) e aplicá-la na view wrap e na edição.

#### Scenario: Alterar tamanho da fonte
- **WHEN** o autor muda `fontSize` pela toolbar
- **THEN** o JSON MUST persistir o valor
- **AND** o layout wrap MUST recalcular com a nova métrica

#### Scenario: Alinhamento
- **WHEN** `textAlign` é `center` ou `right`
- **THEN** as linhas na view MUST posicionar-se de acordo dentro do slot
- **AND** a área editável MUST usar o mesmo alinhamento CSS

### Requirement: Toolbar de formatação freeform
O sistema SHALL oferecer uma toolbar flutuante para o bloco texto selecionado (fora do modo edição) com controles de família, tamanho, cor e alinhamento.

#### Scenario: Toolbar visível na seleção
- **WHEN** um objeto texto freeform está selecionado e não está em edição
- **THEN** a toolbar MUST estar disponível
- **AND** mudanças MUST gravar attrs do bloco

### Requirement: Obstáculo por hull ou alpha
O sistema SHALL, quando possível, usar o contorno (hull/alpha) da imagem — incluindo SVG rasterizado — como obstáculo do wrap. Se a extração falhar ou ainda não estiver pronta, MUST usar o bounding box retangular.

#### Scenario: PNG com transparência
- **WHEN** uma imagem com alpha intersecta a região de um texto
- **THEN** as linhas em modo view MUST contornar o contorno opaco (com padding)
- **AND** MUST NOT tratar pixels transparentes como obstáculo sólido além do hull

#### Scenario: Fallback retangular
- **WHEN** o hull não pode ser obtido
- **THEN** o wrap MUST usar o bbox `x,y,w,h` (e rotação via AABB/polígono do rect) como obstáculo

#### Scenario: Imagem rotacionada
- **WHEN** uma imagem obstáculo tem `rotation` ≠ 0
- **THEN** o intervalo bloqueado por faixa MUST refletir a forma transformada
