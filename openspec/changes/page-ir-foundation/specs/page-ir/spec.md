## ADDED Requirements

### Requirement: Representação intermediária é a autoridade visual
O sistema MUST tratar a representação intermediária (`IrDocument`) como a autoridade visual compartilhada pela prova de impressão e pelo PDF exportado. O JSON TipTap MUST permanecer a fonte de verdade da edição. O preview CSS do miolo do editor MUST NOT ser tratado como promessa de paridade com o PDF.

#### Scenario: Mesma IR para prova e PDF
- **WHEN** o autor solicita prova e export PDF para o mesmo documento TipTap sem edições entre as duas ações
- **THEN** ambos os caminhos MUST partir do mesmo `IrDocument` compilado (ou de um snapshot equivalente) e MUST NOT usar pipelines tipográficos distintos

#### Scenario: CSS não é a verdade de impressão
- **WHEN** o preview CSS diverge visualmente da prova gerada a partir da IR
- **THEN** a interface MUST apresentar a prova (ou o PDF) como referência de impressão, não o miolo CSS

### Requirement: Contrato mínimo IrDocument v1
O sistema MUST expor um documento IR com `schemaVersion` numérico, lista de páginas, e por página: dimensões em mm, zonas de chrome (header/footer) opcionais, lista de caixas, e diagnostics opcionais. Cada caixa MUST ser discriminada por `kind` `text` ou `image`, com `id` estável e retângulo em mm (`x`, `y`, `w`, `h`).

#### Scenario: Página com caixa de texto
- **WHEN** a IR contém uma página A4 com uma caixa `text` na mancha
- **THEN** a caixa MUST ter `id`, `rect` em mm e `blocks` tipográficos não vazios ou explicitamente vazios com diagnostic

#### Scenario: Página freeform com imagem
- **WHEN** a IR contém uma caixa `image` com `src` e `rect`
- **THEN** o lower/render MUST poder registrar a imagem e posicioná-la no retângulo indicado (ou emitir diagnostic se o recurso for inalcançável)

### Requirement: Diagnostics obrigatórios para perda e overflow
O compile para IR MUST NOT omitir conteúdo imprimível sem diagnostic de nível `error` (fail-closed) ou `warning` (degraded/overflow). Conteúdo que ultrapassa a mancha da página MUST gerar diagnostic de overflow visível na prova e/ou no resultado de export.

#### Scenario: Tipo sem regra de compile
- **WHEN** o documento TipTap contém um tipo de nó sem regra de compile para IR no escopo ativo
- **THEN** o sistema MUST falhar de forma fechada com mensagem que nomeia o tipo (e MUST NOT gerar PDF incompleto silencioso)

#### Scenario: Overflow da mancha
- **WHEN** o conteúdo resolvido excede a área útil da página
- **THEN** a IR ou o resultado de render MUST incluir diagnostic de overflow e a prova MUST torná-lo perceptível ao autor

### Requirement: Flow e freeform no mesmo envelope
Páginas TipTap em modo flow e freeform MUST compilar para o mesmo tipo `IrPage` (caixas na página). O sistema MUST NOT exigir um schema IR separado por modo de página.

#### Scenario: Documento misto
- **WHEN** o documento tem uma página flow e uma página freeform
- **THEN** o `IrDocument` MUST listar ambas em `pages` com caixas apropriadas a cada modo
