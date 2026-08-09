# Exportação PDF fiel — opções no cenário atual

Branch de exploração: `explore/pdf-export-fidelity`  
Repos: `materialize` (TipTap JSON + preview CSS) e `material-editor` / crate `diagramador` (JSON de frames → DisplayList → PDF/canvas).

Resumo atual da ponte TipTap → diagramador (para leitura humana): manual técnico em `/docs/exportacao-pdf`. A funcionalidade de exportação no editor ainda está **em construção** (spike com suporte parcial; freeform fora do escopo da onda 1).

## Problema

O usuário diagramou no editor; a saída mais importante do produto é um **PDF visualmente fiel**. O Materialize passou a ter um caminho experimental de PDF via adaptador + WASM; o JSON TipTap continua sendo a fonte de verdade da edição. Precisamos de um caminho **rápido e escalável** que, se possível, parta desse JSON.

Critérios:

| Critério | Significado |
|----------|-------------|
| Fidelidade | PDF ≈ o que se vê na página (tipografia, colunas, freeform, chrome) |
| Escala | Muitas páginas / materiais sem custo linear absurdo de headless browser |
| Velocidade | Export interativo (segundos) e, depois, batch |
| Fonte de verdade | Preferir o JSON já usado no editor |

## Dois mundos de JSON

```
┌─────────────────────────────┐     ┌──────────────────────────────┐
│  Materialize (TipTap)       │     │  diagramador (material-editor)│
│  doc > page+ > blocks       │     │  Document > pages > frames[]  │
│  flow CSS + freeform attrs  │     │  boxes absolutas em pt        │
│  preview = DOM/CSS × 0.85   │     │  layout = Rust (única verd.)  │
└──────────────┬──────────────┘     └──────────────┬───────────────┘
               │                                    │
               │   adaptador?                       │
               └────────────────┬───────────────────┘
                                ▼
                         PDF / DisplayList
```

Não são o mesmo schema. TipTap descreve **estrutura editorial + alguns geometrics**; o diagramador descreve **caixas já compostas** (ou compostas pelo motor).

## Abordagens possíveis

### A — Screenshot / print do DOM (Playwright, html2canvas, `@media print`)

Capturar `.page-scale-root` (idealmente em escala 1.0, sem UI chrome) → imagem/PDF.

| Prós | Contras |
|------|---------|
| Reaproveita o que o usuário já vê | Escala frágil (0.85, fontes do SO, async wrap hull) |
| Pouco mapeamento de schema | Headless por página = custo e operação |
| | Overflow não pagina de verdade |
| | Freeform Pretext/hull pode ainda estar “aquecendo” |

**Veredito:** útil como **spike de prova visual** ou fallback; fraco como caminho principal “rápido e escalável”.

### B — Motor tipográfico no browser (ex.: pdf-lib + medir texto JS, ou Pretext → PDF)

Reimplementar layout no cliente e emitir PDF.

| Prós | Contras |
|------|---------|
| Sem Rust/WASM externo | Duplica o que o `diagramador` já resolveu |
| Pode reusar Pretext do freeform | Paridade PDF↔preview difícil (lição do `prova-pdf` / CSS) |

**Veredito:** só faz sentido se **não** houver acesso ao diagramador; no cenário atual é reinventar a roda.

### C — Adaptador TipTap → `diagramador` + WASM `renderPdf` (**recomendado para explorar**)

```
TipTap JSON
  → resolve pageDefaults / chrome / colunas / freeform
  → Document (frames)
  → addFont / addImage
  → renderPdf(documentJson) → Uint8Array
```

O motor já existe ao lado (`/home/mateus/Projects/material-editor`), MIT, com:

- `layout` / `renderPdf` / `layoutJson` via wasm-bindgen
- DisplayList único para canvas e PDF (paridade por construção)
- Colunas em `TextFrame`, masters, `{page}`/`{pages}`, autoFlow
- Wrap de texto por contorno (em evolução — `docs/contorno/`)

| Prós | Contras |
|------|---------|
| Escalável (CPU/WASM, sem browser farm) | **Adaptador é o projeto** — não é plug-and-play |
| PDF e preview de prova podem usar o mesmo DisplayList | Preview TipTap CSS **não** será pixel-identical ao PDF até a prova usar o motor |
| JSON TipTap continua sendo a edição | Blocos pedagógicos (`callout`, `activityBlock`, …) precisam de regras de desenho |
| Alinha com a filosofia “uma autoridade de layout” | Fontes/imagens precisam ser registradas (`addFont`/`addImage`) |

**Veredito:** melhor alinhamento com “fiel + rápido + JSON”. O editor TipTap permanece; o PDF (e opcionalmente uma “prova”) consome o adaptador + WASM.

### D — Substituir o preview do Materialize pelo editor canvas do diagramador

Editar direto o JSON de frames (como `packages/editor`).

| Prós | Contras |
|------|---------|
| Fidelidade máxima edição↔PDF | Descarta investimento TipTap (slash, outline, colunas mancha, freeform Pretext) |
| | Produto diferente |

**Veredito:** fora de escopo curto; manter como horizonte se um dia a edição for “InDesign-like”.

### E — Serviço server-side com o mesmo WASM/WASI

Mesmo adaptador + `dgm_render_pdf` (WASI) em worker/API.

| Prós | Contras |
|------|---------|
| Batch, filas, segredo de fontes | Infra; latência de rede |
| Mesma fidelidade que C | |

**Veredito:** evolução natural de C para produção em volume.

## O que o Materialize tem hoje (relevância)

- Export real = **só JSON** (`JsonPanel`)
- Página A4 em CSS (`794×1123` px), preview `PAGE_PREVIEW_SCALE = 0.85`
- Flow: mancha com `columnLayout` não-resizable; seções resizable à parte
- Freeform: átomos `text|image` + Pretext + wrap hull (linhas **não** no JSON)
- Header/footer em attrs + `{page}` em runtime
- Sem `@media print` / PDF no código

Arquivos-chave: `PageView.svelte`, `pageLayout.ts`, `freeform/layoutText.ts`, `JsonPanel.svelte`, `openspec/specs/document-pages/`.

## O que o diagramador expõe (consumo)

Bindings browser (`crates/diagramador/src/bindings/browser.rs`):

- `init`, `addFont`, `addImage`, `clearResources`, `setDefaultFamily`
- `layout(json) → DisplayList`, `layoutJson`, `renderPdf(json) → Uint8Array`
- `schemaVersion`

Build: `make build-browser` no repo material-editor → artefatos em `packages/editor/src/wasm/`.

Não é necessário incorporar a UI do `@diagramador/editor` — só o WASM (+ tipagens espelhadas se útil).

## Mapeamento TipTap → frames (esboço)

| Conceito Materialize | Destino diagramador | Dificuldade |
|----------------------|---------------------|-------------|
| `page` A4 + `marginMm` | `page.size` + margins / frame da mancha | Baixa |
| header/footer + `{page}` | frames fixos ou `resources.masters` | Baixa–média |
| Flow 1 coluna | um `text` frame com `blocks[]` | Média |
| Flow 2–3 colunas (mancha) | `TextFrame.columns` **ou** N frames + story/thread | Média |
| `heading` / `paragraph` + marks | blocks/inlines + style | Média |
| `callout` / `activityBlock` / `asideLayout` | shape + text / grupo de frames | Alta (regras de desenho) |
| Freeform text/image | frames `text`/`image` com `rect` (+ rotação?) | Média |
| Wrap texto↔imagem freeform | `wrap` / contorno no JSON do motor | Alta (alinhar com Pretext atual) |
| Overflow além da mancha | `autoFlow` / pageBreak **ou** clip + aviso | Alta (hoje o editor não pagina) |
| Tipografia `sizePx` | pt (`px × 0.75` na convenção do motor) | Baixa |

## Riscos e decisões abertas

1. **O que é “fiel”?**  
   - Fiel ao **CSS TipTap** (screenshot), ou  
   - Fiel a um **motor de impressão** (diagramador), aceitando que o editor é aproximação até haver prova DisplayList?  
   A arquitetura do diagramador argumenta contra duas verdades (CSS + Rust).

2. **Paginação:** Materialize mostra overflow; diagramador pagina de verdade. Export pode **mudar** quebras — precisa ser contrato de produto.

3. **Escopo MVP de export:** só flow 1–2 colunas + header/footer + headings/paragraphs? Freeform e pedagógicos na fase 2?

4. **Onde vive o adaptador?** Pacote em `materialize` (`src/lib/export/…`) vs crate compartilhado vs repo `material-editor` exportando npm `@diagramador/core`.

5. **Fontes:** quais faces embutir; subsetting já existe no emissor PDF.

## Conclusão (por ora)

1. **Não** tratar screenshot/DOM como caminho principal de escala.  
2. **Sim** avaliar consumir o **WASM do `diagramador`** (C), com um **adaptador TipTap → Document**.  
3. Manter TipTap como editor; PDF (e depois prova opcional) como segundo consumidor do JSON via conversão.  
4. Spike sugerido na branch:  
   - build WASM do material-editor;  
   - converter **uma** página flow simples (1 coluna, H1+parágrafos+header) → `renderPdf`;  
   - comparar visualmente com o preview Materialize;  
   - listar gaps (colunas, freeform, callouts) em ordem de custo.  
5. Incorporar o editor canvas do material-editor (D) só se a estratégia de produto mudar para “edição = frames”.

## Decisões (2026-08-04)

Formalizadas na change OpenSpec `pdf-export-simple-page`:

| Pergunta | Decisão |
|----------|---------|
| O que é “fiel”? | Semelhança aceitável ao **preview CSS** do editor; divergência de pixels ok no spike |
| Paginação / overflow | Continua sendo problema de diagramação no Materialize; export **clipa** (sem `autoFlow`) |
| Onde vive o adaptador? | **Neste repo** (`src/lib/export/`); acoplar Materialize → diagramador; mudar o sibling só se inevitável |

## Spike implementado (branch `explore/pdf-export-fidelity`)

- Adaptador `tiptapToDiagramador` + WASM client + botão **Exportar PDF**.
- Fonte embutida: Roboto estático → família `corpo` (`static/fonts/Roboto-*.ttf`, pesos 400/500/700 + itálico).
- Refresh WASM: `bun run export:wasm` (pin em `src/lib/export/wasm/MATERIAL_EDITOR_PIN.txt`).
- Verificação CLI: documento com 40 parágrafos gerou PDF de **1 página** com diagnóstico `overset` no frame `body` (clip confirmado, sem `autoFlow`).
- Tipografia: preview e PDF usam **Roboto** (`--font-sans` / TTFs estáticos no diagramador). DejaVu deprecada.
- Gaps remanescentes vs CSS: métricas/line-height e geometria header/body/footer aproximada; header chrome colapsado numa linha (` · `).

## Matriz de suporte (onda 1 — `pdf-export-compat-expand`)

| Tipo TipTap | Suporte | Observação |
|-------------|---------|------------|
| `heading` | supported | h1–h4 com escala tipográfica |
| `paragraph` | supported | marks bold/italic/strike/underline/code/link; `hardBreak` |
| `bulletList` / `orderedList` / `listItem` | supported | `marker` nativo + hanging indent; `start` respeitado; 1 nível aninhado |
| `blockquote` | supported | itálico + indent |
| `horizontalRule` | supported | rule block |
| `codeBlock` | degraded | sem face mono no WASM; wash `#f5f5f5` (Cinza de Bancada) + quebras preservadas |
| `callout` | degraded | label bold + corpo; sem cor de borda/fundo |
| `activityBlock` | degraded | título + corpo + itens com `lines` réguas de resposta |
| `figure` | degraded | `addImage` quando `src` fetchável; altura do frame pela proporção real da imagem; legenda abaixo |
| `columnLayout` | supported (estrutural) | colunas → frames adjacentes; frações de `attrs.widths` (ou iguais) |
| `asideLayout` / `aside` / `main` | supported (estrutural) | dois frames lado a lado pela razão `1-2` ou `1-3` e `side` |
| `freeform` / `freeformBlock` | **unsupported** | erro `ExportUnsupportedError` |
| tipo sem mapeador | **unsupported** | fail-closed; erro nomeia o tipo |

Layout do corpo: faixas empilhadas (texto corrido num frame por faixa; figuras/seções quebram a faixa), posicionadas em **duas passadas** — a primeira usa alturas estimadas (chars/linha × line-height + espaçamentos, folga 15%) e é diagramada via `layoutJson`; `measure.ts` percorre a DisplayList e mede a altura real pintada de cada frame de texto (baseline do último glifo + descender, réguas, washes); a segunda passada reempilha com as medidas exatas (frames com overset crescem 25%). A última faixa de texto ainda estica até o fim da mancha. Tamanho de página vem de `format` (A4/A5/Letter).

## Pivotagem (2026-08-08) — representação intermediária

Decisão de produto após grilling da branch de exploração e alinhamento de UX.
Neste documento, **IR** = representação intermediária da página (autoridade visual).

| Pergunta | Decisão |
|----------|---------|
| O que é “fiel”? | Edição e PDF **o mais próximos possível**; autoridade visual = **representação intermediária**, não o CSS do miolo |
| Papel do CSS | Superfície de **composição** no editor; tokens no modelo; não é a promessa de impressão |
| Freeform | Primeira classe na representação intermediária (mesmo envelope que flow); medição de runtime (Pretext etc.) entra no compile |
| UX | Prova **lado a lado** (edição \| IR → DisplayList/PDF) |
| Backend de PDF | Continua o **diagramador WASM**; sem motor greenfield por ora |
| Spike tipTap→diagramador | Permanece intacto em `explore/pdf-export-fidelity`; produto segue em `feat/page-ir` |

Código alvo: `$lib/ir` (tipos/compile) + `$lib/export` (cliente WASM reaproveitado). Manual atualizado em `/docs/exportacao-pdf`.

## Referências

| Recurso | Path |
|---------|------|
| Arquitetura diagramador | `/home/mateus/Projects/material-editor/ARCHITECTURE.md` |
| README / API | `/home/mateus/Projects/material-editor/README.md` |
| Bindings WASM | `…/crates/diagramador/src/bindings/browser.rs` |
| Exemplo frames | `…/examples/material.json` |
| Contorno texto | `…/docs/contorno/` |
| Schema TipTap Materialize | `src/lib/editor/extensions/document.ts`, `nodes/page.ts` |
| Pesquisa TipTap/páginas (fase 2 print) | `search/02-tiptap-paginas-blocos-cabecalho.md` |
| Freeform / Pretext | `search/04-pretext-canvas-page.md`, `search/06-freeform-text-image-pivot.md` |
