## Why

Hoje cada bloco pedagógico define attrs TipTap e UI de configuração de forma ad hoc (Dialog só na figura; callout/activity inline; aside sem UI). Isso trava evolução de estilo, tipografia e espaçamento por bloco: cada campo novo exige N arquivos sem contrato compartilhado. Precisamos de um modelo de configuração generalizado, compatível com o JSON TipTap atual, alinhado ao padrão data-driven que já funciona em `TYPOGRAPHY_UI` na diagramação de página.

## What Changes

- Introduzir um **schema de configuração de bloco** (metadados + valores) que declare campos tipados (texto, enum, número, boolean, e depois estilo/tipografia/espaçamento) sem abandonar attrs TipTap no JSON
- Definir **contrato de persistência**: valores de config continuam (ou migram de forma explícita) em `node.attrs`, serializáveis no `editor.getJSON()`; campos desconhecidos/ignoráveis com defaults
- Padronizar **UI de edição** sobre `BlockConfigChrome` (Dialog + draft + Salvar), alimentada pelo schema — primeiro para figure (já no chrome) e callout; activity e aside como follow-ups próximos no mesmo contrato
- Reservar no schema grupos/namespaces futuros (`content`, `style`, `typography`, `spacing`) mesmo que só `content` seja editável no MVP desta change
- Documentar caminho de extensão: novo campo / novo bloco / novo grupo de estilo sem reescrever o shell

## Non-goals

- Redesign visual completo de todos os blocos nesta iteração
- Temas de fonte externos / pretext / upload de mídia
- Substituir o modelo TipTap por outro store (Redux, DB paralelo, etc.)
- Unificar config de **página** (`pageDefaults` / sidebar de diagramação) com config de **bloco** num único painel — manter fronteiras; só alinhar padrões
- Migrar activity e aside na implementação MVP (ficam especificados como consumidores futuros do mesmo schema)

## Capabilities

### New Capabilities

- `block-config-schema`: contrato de schema/metadados de configuração de bloco, grupos futuros (content/style/typography/spacing), mapeamento attrs↔JSON TipTap e renderer de formulário a partir do schema

### Modified Capabilities

- `block-config-ui`: exige que config de blocos pedagógicos use schema + `BlockConfigChrome` (não só figure ad hoc); draft/Salvar como padrão
- `pedagogical-blocks`: callout (e figure) expõem config via schema; regras de attrs permanecem tipadas e serializáveis
- `figure-block`: campos de config da figura passam a ser descritos pelo schema compartilhado (comportamento UX equivalente)

## Impact

- Código: `types.ts` / novo módulo `blockConfig*` ao lado de `blockCatalog.ts`; `BlockConfigChrome.svelte`; `FigureView` / `CalloutView`; possivelmente registro em `blockCatalog` ou mapa `BLOCK_CONFIG_SCHEMAS`
- JSON TipTap: **sem breaking** no MVP se attrs existentes forem preservados 1:1; qualquer rename exige migração explícita no normalizer
- Specs: `block-config-ui`, `pedagogical-blocks`, `figure-block`
- Referência de padrão: `TYPOGRAPHY_UI` em tipografia de página; archive `block-config-dialog`
- Achados: `search/03` (acessibilidade/alt em figura); specs de aside (UI diferida) como consumidor futuro
