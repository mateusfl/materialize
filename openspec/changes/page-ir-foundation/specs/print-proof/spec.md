## ADDED Requirements

### Requirement: Prova lado a lado no editor
O sistema MUST oferecer uma prova de impressão ao lado (ou em painel adjacente) da superfície de edição TipTap/CSS. A prova MUST renderizar a partir da representação intermediária (via DisplayList e/ou PDF do diagramador), não a partir de um segundo stack CSS paralelo.

#### Scenario: Abrir prova
- **WHEN** o autor ativa a prova para o documento atual
- **THEN** a interface MUST mostrar a região de edição e a região de prova com rótulos distintos (por exemplo “Edição” e “Prova”)

#### Scenario: Mesma página sob inspeção
- **WHEN** o autor foca uma página na edição
- **THEN** a prova MUST poder mostrar a página correspondente compilada da IR (índice de página alinhado)

### Requirement: Feedback de desatualização e erro
Enquanto a IR ou o render da prova estão em andamento ou falham, a interface MUST indicar estado (atualizando, desatualizada, erro) em vez de exibir uma prova silenciosamente obsoleta como se fosse definitiva.

#### Scenario: Edição durante a prova
- **WHEN** o autor edita o TipTap após a última prova bem-sucedida e antes da recompilação concluir
- **THEN** a prova MUST indicar que pode estar desatualizada

#### Scenario: Compile fail-closed
- **WHEN** o compile TipTap → IR falha por tipo unsupported
- **THEN** a prova MUST mostrar o erro de forma acionável (tipo nomeado) e MUST NOT fingir sucesso

### Requirement: Overflow perceptível na prova
Quando houver diagnostic de overflow na IR ou no render, a prova MUST torná-lo visível ao autor (aviso textual e/ou destaque), alinhado ao requisito de diagnostics em `page-ir`.

#### Scenario: Conteúdo além da mancha
- **WHEN** a IR da página sob prova contém diagnostic de overflow
- **THEN** a UI da prova MUST exibir aviso de overflow para aquela página
