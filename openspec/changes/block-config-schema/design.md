## Context

Blocos pedagógicos (`figure`, `callout`, `activityBlock`, `asideLayout`, `columnLayout`) persistem estado em `node.attrs` TipTap + `content` onde aplicável. A UI de config divergiu: `BlockConfigChrome` só na figura; callout/activity editam inline; aside tem attrs/CSS sem formulário. Na diagramação de **página**, `TYPOGRAPHY_UI` já mostrou que metadados + defaults + renderer data-driven escalam melhor que markup por nível.

Constraints: Svelte 5 + TipTap 3; JSON via `editor.getJSON()` permanece a fonte de verdade do documento; PT-BR em specs; código EN; sem deps novas; MVP numa iteração demonstrável (figure + callout no schema, activity/aside só contrato).

Stakeholders: autor do material (UX consistente); engenharia (menos arquivos por campo novo); futuro (estilo/tipografia/espaçamento por bloco).

## Goals / Non-Goals

**Goals:**

- Schema TypeScript de config por `node.type.name` com campos tipados e grupos (`content` agora; `style` / `typography` / `spacing` reservados)
- Persistência 1:1 com attrs TipTap existentes no MVP (JSON compatível, round-trip)
- Form renderer genérico (ou semi-genérico) dentro de `BlockConfigChrome` a partir do schema
- Migrar figure e callout para o contrato; documentar activity/aside como próximos
- Normalização na leitura: attrs ausentes → defaults do schema; valores inválidos → fallback documentado

**Non-Goals:**

- Implementar editores visuais de tipografia/espaçamento por bloco nesta change (só reservar grupos)
- Unificar sidebars de página com Dialog de bloco
- Codegen a partir de JSON Schema externo
- Mudar nomes de attrs públicos da figure/callout (**BREAKING** evitado)

## Decisions

### Decision: Attrs TipTap flat continuam sendo o JSON wire format

**Choice:** O documento serializado permanece `{ type, attrs: { … }, content? }`. O schema é uma camada de **metadados + validação + UI**, não um segundo store. Leitura: `attrs` → valores tipados via schema. Escrita: form → `updateAttributes` / setAttrs nos mesmos nomes.

**Alternatives:** (A) Nested `attrs.config: { content, style, … }` — mais limpo para o futuro, mas **BREAKING** ou exige dual-read. (B) Sidecar fora do TipTap — quebra `getJSON()` único.

**Rationale:** Compatibilidade imediata com demos, export e undo; grupos futuros podem mapear para attrs prefixados (`stylePaddingMm`) ou, numa change posterior, para `attrs.style` com migrator.

### Decision: Schema em código TypeScript (como `TYPOGRAPHY_UI`), não JSON Schema runtime

**Choice:** Módulo `blockConfigSchema.ts` (nome final EN) exporta `BLOCK_CONFIG_SCHEMAS: Record<NodeName, BlockConfigSchema>` com field defs: `key`, `attr` (nome no TipTap), `group`, `control` (`text` | `textarea` | `enum` | `number` | `boolean`), `label` (PT-BR), `required`, `default`, `enumValues?`.

**Alternatives:** JSON Schema + Ajv — pesado para MVP; YAML em openspec — não tipa o app.

**Rationale:** Mesmo padrão da tipografia de página; autocomplete e `satisfies` no TS; zero deps.

### Decision: Grupos reservados com campos só em `content` no MVP

**Choice:** `BlockConfigGroupId = 'content' | 'style' | 'typography' | 'spacing'`. UI do MVP renderiza apenas `content`. Schemas podem declarar campos `style`/`typography`/`spacing` como `enabled: false` ou simplesmente omitidos até a change de estilo.

**Rationale:** Extensão futura sem redesign do Dialog (seções por grupo); evita overbuild agora.

### Decision: `BlockConfigForm` genérico + escape hatch por bloco

**Choice:** Componente que, dado um schema + draft values, renderiza controles shadcn. Blocos com UI especial (ex.: lista de itens da activity) podem: (1) campos schema + slot extra, ou (2) form 100% custom ainda dentro de `BlockConfigChrome`. MVP: figure e callout 100% schema-driven.

**Alternatives:** Só snippets manuais por bloco (status quo do Dialog da figure) — não generaliza.

### Decision: Callout migra de inline → Dialog schema

**Choice:** Remover Select/input de variant/title do header visual do callout; preview mostra rótulo da variante + título; config no Dialog via schema (`variant` enum, `title` text).

**Alternatives:** Manter inline e só tipar schema “fantasma” — não unifica UX.

**Rationale:** Alinha ao design já aprovado em `block-config-dialog`; header limpo na mancha A4.

### Decision: Normalizer na borda do node, não no form apenas

**Choice:** Funções `readBlockConfig(type, attrs)` / `writeBlockConfig(type, values)` usadas pelo form e, onde fizer sentido, em `parseHTML`/`addAttributes` defaults. Garante JSON antigo sem campo novo ainda abre.

## Risks / Trade-offs

- **[Risk]** Abstração prematura / form genérico insuficiente para activity → **Mitigation:** escape hatch + activity fora do MVP de UI
- **[Risk]** Autores acostumados ao Select inline no callout → **Mitigation:** botão Settings visível no hover (mesmo chrome da figure)
- **[Risk]** Drift schema ↔ `addAttributes` TipTap → **Mitigation:** teste ou assert de que keys do schema ⊂ attrs do node; defaults do schema alimentam `default` do TipTap onde possível
- **[Risk]** Tentação de nestar `attrs.style` cedo → **Mitigation:** non-goal; documentar migrator futuro no Open Questions

## Migration Plan

1. Criar tipos + `BLOCK_CONFIG_SCHEMAS` para `figure` e `callout` espelhando attrs atuais
2. Implementar `BlockConfigForm` + wiring em `BlockConfigChrome`
3. Refatorar `FigureView` para consumir schema (comportamento equivalente)
4. Refatorar `CalloutView` para preview-first + Dialog
5. Smoke: JSON round-trip figure/callout; alt obrigatório; cancelar descarta; undo após salvar
6. Sem migração de documentos legados além de defaults

## Open Questions

- Quando introduzir `attrs.style` nested vs attrs flat prefixados para tipografia/espaçamento por bloco?
- Activity: itens continuam como attr estruturado + UI custom, ou viram sub-schema?
- Aside: reusar o mesmo Dialog assim que o NodeView existir, ou Sheet na sidebar?
