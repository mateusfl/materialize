## Why

Autores precisam ajustar a aparência dos blocos pedagógicos (fundo, borda, padding) sem editar CSS à mão. O schema de config já reservou o grupo `style`, mas a UI só edita `content`. Agora é o momento de materializar estilo no Dialog, persistindo classes Tailwind no JSON TipTap para preview imediato e export/import futuros.

## What Changes

- Introduzir attr de estilo por bloco (ex.: `className` / `styleClasses`) no contrato TipTap, serializável em `editor.getJSON()`, contendo nomes de classes Tailwind aplicadas ao wrapper do bloco
- Expor seção **Estilo** no Dialog de `BlockConfigChrome` (além de Conteúdo), com controles para: cor de fundo, borda (**todas** ou **por lado** — espessura e cor), arredondamento geral e paddings internos (quatro lados)
- Usar **copys amigáveis** na UI (ex.: Médio, Grande) mapeados a tokens Tailwind no wire (`md` → `rounded-md`); o autor não edita nomes de classe diretamente
- Mapear cada controle a um conjunto finito/documentado de utilities Tailwind (não CSS arbitrário livre no MVP)
- Aplicar as classes no preview do NodeView ao salvar (draft/Cancelar/Salvar intactos)
- Habilitar o grupo `style` em `UI_ENABLED_GROUPS` (ou seção dedicada equivalente) para os tipos cobertos no MVP
- UI de padding (e borda por lado) com indicação visual clara de cada lado (topo/direita/inferior/esquerda) junto ao input

## Non-goals

- Editor tipográfico completo por bloco (fontes, pesos, line-height) — grupo `typography` permanece para follow-up
- CSS livre / `@apply` custom / classes fora do catálogo whitelist do MVP
- Temas globais ou sincronizar estilo de página com estilo de bloco
- Migrar todos os blocos de uma vez se o MVP puder começar por figure + callout + activity (aside/columnLayout podem ficar na mesma rodada se o esforço for baixo; senão documentar follow-up)
- Export HTML/PDF final — só preparar o wire format no JSON

## Capabilities

### New Capabilities

- `block-style`: contrato de estilo por bloco (persistência de classes Tailwind em attrs), catálogo de utilities do MVP e seção de UI Estilo no Dialog (cores, borda todas/por lado, radius geral, paddings por lado, copys amigáveis)

### Modified Capabilities

- `block-config-schema`: habilitar grupo `style` na UI; documentar attr/campo de estilo e normalização
- `block-config-ui`: Dialog passa a ter seção Estilo dedicada (além de Conteúdo); draft/Salvar/Cancelar cobrem estilo
- `pedagogical-blocks`: blocos cobertos aplicam classes de estilo no preview a partir do attr persistido

## Impact

- Código: `blockConfig/*` (tipos, schemas, `UI_ENABLED_GROUPS`, read/write); `BlockConfigChrome` / novo `BlockStyleForm` (ou extensão do form); NodeViews (`FigureView`, `CalloutView`, `ActivityBlockView`, possivelmente `AsideLayoutView`)
- JSON TipTap: novo attr string (ou lista) de classes — **não breaking** se default for vazio/`""` e ausente = sem estilo extra
- Specs: novas + deltas em `block-config-schema`, `block-config-ui`, `pedagogical-blocks`
- Referência: change `block-config-schema` (grupos reservados); Tailwind 4 já no projeto
