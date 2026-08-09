## ADDED Requirements

### Requirement: Export PDF via representação intermediária
O sistema MUST gerar PDF exportado compilando TipTap → representação intermediária e em seguida fazendo lower/render via diagramador WASM. O export MUST NOT usar um adaptador TipTap→Document paralelo que ignore a IR.

#### Scenario: Export de documento flow MVP
- **WHEN** o autor exporta um documento flow com heading/paragraph e chrome suportados
- **THEN** o sistema MUST baixar (ou oferecer download de) um PDF não vazio gerado por `renderPdf` a partir do Document lowerado da IR

#### Scenario: Mesmo caminho da prova
- **WHEN** prova e export rodam sobre o mesmo snapshot TipTap
- **THEN** ambos MUST usar o mesmo compile para IR antes do lower/render

### Requirement: Fail-closed e degraded no export
Tipos sem regra de compile MUST abortar o export com erro claro. Perdas degraded MUST aparecer como diagnostics (e, se a UI de export existir, aviso), nunca como omissão silenciosa de nós.

#### Scenario: Freeform sem regra incompleta
- **WHEN** uma página freeform não pode ser representada honestamente na IR sob as regras ativas
- **THEN** o export MUST falhar com mensagem acionável (MUST NOT produzir PDF “quase certo” omitindo átomos)

#### Scenario: Imagem inalcançável
- **WHEN** uma caixa `image` na IR referencia `src` que não pode ser carregado
- **THEN** o sistema MUST falhar com código/mensagem de imagem ou degradar com diagnostic explícito (política única documentada na implementação); MUST NOT rotular falha de fetch como erro genérico de WASM sem contexto

### Requirement: Lifecycle do WASM por job de export
Cada job de export (e de render da prova que usa o mesmo client) MUST serializar o acesso ao módulo WASM compartilhado e MUST liberar/re-registrar recursos de imagem/fonte de forma a não acumular bytes indefinidamente entre jobs.

#### Scenario: Dois exports sequenciais com figuras distintas
- **WHEN** o autor exporta documento A com imagens e em seguida documento B com outras imagens
- **THEN** o heap de recursos do WASM MUST NOT reter indefinidamente todas as imagens de A sem política de clear/re-registro
