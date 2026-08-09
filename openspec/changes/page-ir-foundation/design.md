## Context

Branch `feat/page-representacao-intermediaria` já tem scaffold `$lib/ir` (tipos) e cliente WASM em `$lib/export`. O editor continua com preview CSS (`PageView`). A exploração TipTap→frames absolutos mostrou que o adaptador vira layout engine e fura fail-closed/overflow. Produto: JSON TipTap para IA/edição; representação intermediária como autoridade visual; prova lado a lado; PDF pelo mesmo pipeline. `search/07-pdf-export-fidelity.md`.

## Goals / Non-Goals

**Goals:**

- Contrato `IrDocument` v1 testável (páginas, caixas text/image, chrome, diagnostics).
- Compile TipTap → IR para MVP flow (heading/paragraph + chrome) e freeform mínimo (texto/imagem posicionados).
- Lower IR → Document diagramador + `layoutJson`/`renderPdf` reusando `$lib/export`.
- Prova lado a lado no shell; export PDF = mesma pipeline.
- Overflow e degraded com sinal (diagnostic/UI), não silêncio.

**Non-Goals:**

- Motor PDF próprio; prova como editor interativo; autoFlow; fidelidade Tailwind de callouts; portar mappers da exploração.

## Decisions

### 1. Representação intermediária como autoridade visual

**Escolha:** TipTap = edição; CSS = composição; IR = verdade para prova/PDF.  
**Alternativas:** fidelidade ao CSS (screenshot); schema diagramador como edição.  
**Por quê:** experience-first (autor vê o que imprime na prova) sem descartar TipTap/IA.

### 2. Um pipeline prova = PDF

**Escolha:** `compile(doc) → IrDocument → lower → WASM`.  
**Alternativas:** prova CSS vs PDF WASM (duas verdades).  
**Por quê:** grilling mostrou duas verdades mentindo; um caminho só.

### 3. Modelo da IR: páginas + caixas absolutas em mm

**Escolha:** `IrDocument { pages: IrPage[] }`; cada página com `boxes: IrTextBox | IrImageBox`, chrome zones, diagnostics. Flow vira caixas após resolve de mancha; freeform mapeia rects do TipTap.  
**Alternativas:** IR tipográfica só com story/thread; espelhar TipTap 1:1.  
**Por quê:** model-the-domain alinhado ao que o diagramador consome; freeform e flow no mesmo envelope.

### 4. Política de suporte na IR, não no adaptador TipTap→WASM

**Escolha:** compile emite diagnostics (`supported` implícito / `degraded` / `error` fail-closed). Nós sem regra → erro; callouts etc. podem entrar depois como degraded.  
**Alternativas:** skip silencioso; allow-list no WASM.  
**Por quê:** lição do spike; boundary no compile.

### 5. Overflow: clip + diagnostic, sem autoFlow

**Escolha:** conteúdo além da mancha clipa; IR/prova/PDF MUST expor diagnostic; não esticar frames fora do media box sem sinal.  
**Alternativas:** autoFlow; stretch silencioso (spike).  
**Por quê:** non-goal de paginação; prove-it-works na prova.

### 6. Lifecycle WASM

**Escolha:** serializar exports; `clearResources` + re-fontes por job (ou início de job).  
**Alternativas:** singleton sem limpar.  
**Por quê:** design da exploração já previa; leak confirmado no grilling.

### 7. MVP de conteúdo

**Escolha:** flow heading/paragraph + chrome; freeform text/image com rects; listas/callouts/colunas fora do MVP desta change (podem ser tasks opcionais P1).  
**Alternativas:** portar onda 1 inteira do spike.  
**Por quê:** laziness + sequence-verifiable-units; provar o tubo antes da matriz.

## Risks / Trade-offs

| Risco | Mitigação |
|-------|-----------|
| Prova e edição divergem e confundem | Rótulos “Edição” / “Prova”; copy de overflow |
| Compile freeform sem métricas de wrap | MVP: rects TipTap; wrap Pretext na IR em fase seguinte |
| Lower IR→diagramador reintroduz bugs do adaptador | Lower fino; sem estimate/placeRows inventados no compile flow além do necessário; measure via layoutJson |
| WASM heap | clearResources por job |
| Escopo creep de mapeadores | MVP estreito na tasks.md |

## Migration Plan

- Sem migração de JSON TipTap.
- Sem botão de export do spike nesta branch até a pipeline IR existir.
- Rollback: reverter a change; exploração intacta.

## Open Questions

1. ~~Prova: DisplayList vs PDF embed~~ **Resolvido (2026-08-08):** preferir prova **por página**, visualmente próxima do stack de páginas do editor (uma folha A4 por `IrPage`, via DisplayList/canvas ou frames lowerados). Embed de PDF multipágina só como fallback se a via por página for inviável.
2. Momento do compile: debounce a cada edição vs botão “Atualizar prova” (preferência default: debounce + stale indicator).
