## 1. Schema e contrato TipTap

- [x] 1.1 Criar módulo `blockConfig` (tipos: field, group, schema) espelhando o padrão de `TYPOGRAPHY_UI`
- [x] 1.2 Registrar `BLOCK_CONFIG_SCHEMAS` para `figure` (`src`, `alt`, `caption`) e `callout` (`variant`, `title`) com defaults e labels PT-BR
- [x] 1.3 Implementar `readBlockConfig` / `writeBlockConfig` (defaults, enum inválido → fallback) e smoke de round-trip com JSON TipTap

## 2. Form genérico + chrome

- [x] 2.1 Implementar `BlockConfigForm.svelte` renderizando controles shadcn a partir do schema (text/enum no MVP)
- [x] 2.2 Integrar o form em `BlockConfigChrome` (draft na abertura, Salvar/Cancelar, validação `required`)
- [x] 2.3 Refatorar `FigureView` para consumir schema + form genérico sem mudar attrs públicos

## 3. Callout no mesmo contrato

- [x] 3.1 Remover controles inline de variante/título do preview do `CalloutView`
- [x] 3.2 Envolver callout com `BlockConfigChrome` + schema; preview mostra rótulo/estilo + título
- [x] 3.3 Smoke: alterar variante/título, cancelar descarta, salvar persiste, undo funciona

## 4. Extensão futura e verificação

- [x] 4.1 Documentar no código (comentário curto ou README do módulo) como adicionar campo/grupo/`style|typography|spacing` e o escape hatch
- [x] 4.2 `bun run check` + smoke manual figure + callout no browser
