# Validação das pesquisas

Critérios: acionabilidade, fontes verificáveis, alinhamento ao MVP (páginas + blocos + cabeçalho), coerência entre docs.

## `02-tiptap-paginas-blocos-cabecalho.md` — APROVADO (com ressalvas)

**Validador:** agente principal · **Data:** 2026-07-24  
**Origem:** [Pesquisa TipTap](d0674579-a679-4bb3-8051-712597967cac)

### Pontos fortes
- Comparação clara Pro Pages vs OSS vs custom, com decisão explícita para MVP.
- Alinhado a `openspec/config.yaml` (`pageBreak` + attrs de header).
- Modelo de dados e estrutura de arquivos prontos para implementação.
- Non-goals e riscos bem delimitados (sem reflow automático no MVP).

### Ressalvas a aplicar no OpenSpec / implementação
1. **`callout` como `atom: true` + `body` string** — preferir node com `content: 'inline*'` ou `block+` para o corpo editável no editor; attrs só para `variant`/`title`.
2. **`mediaEmbed` no P0** — pode ser amplo demais para o caso mínimo; confirmar com pesquisa pedagógica se imagem simples basta no MVP.
3. **`PageChrome` via decorações** — aceitável, mas começar pelo shell CSS + header no NodeView do `pageBreak` / wrapper da página; só elevar a plugin se a UX exigir.
4. **`svelte-tiptap`** — ok como ponte; isolar imports para facilitar migração futura a `@tiptap/svelte`.

### Decisão aceita para o MVP
Editor híbrido + `pageBreak` semântico com attrs de cabeçalho + simulação visual CSS. Sem paginação automática na v1.

---

## `01-estado-da-arte-materiais-didaticos.md` — APROVADO (com ressalvas)

**Validador:** agente principal · **Data:** 2026-07-24  
**Origem:** [Pesquisa materiais](e33fff38-7fb2-4f2d-8d96-17e375ce0167)

### Pontos fortes
- Posicionamento claro do gap (entre Canva/Docs e H5P/Nearpod).
- Taxonomia de boxes alinhada a padrões editoriais BR (Vera Cruz / PNLD).
- Fluxos editorial vs escolar bem separados; implicações MVP acionáveis.
- Fontes oficiais FNDE/PNLD e guias editoriais com URLs.

### Ressalvas / conflitos a resolver no OpenSpec
1. **Modelo de página:** ~~prevalecia `pageBreak`~~ — **REVISADO (2026-07-24):** feedback de produto exige páginas first-class; schema atual é **`doc > page+`**. Doc 02 fica como histórico de alternativas.
2. **Separador de página** aparece como Prioridade 2, mas é requisito explícito do MVP — tratar como **P0**.
3. **Escopo de boxes no MVP core** (Conceituação + Glossário + Atenção + Atividade + Imagem) é ambicioso; unificar variantes de box em um node `callout` com `variant` no código, preservando a taxonomia pedagógica na UI.
4. **Formato PNLD 205×275 mm** vs A4 do doc técnico — MVP usa **A4** por simplicidade web; formato PNLD fica como config futura.
5. Data no cabeçalho do doc diz “março/2026”; conteúdo é de jul/2026 — cosmético.

### Decisão aceita para o MVP (síntese 01∩02)
- Páginas: `pageBreak` + shell visual + cabeçalho customizável por seção.
- Blocos P0 de domínio: texto/títulos (StarterKit), callouts (conceituação/glossário/atenção), atividade simples, imagem com legenda, numeração de página no chrome.
- Non-goals: PDF fiel, HTML5 PNLD, H5P, KaTeX, collab.

---

## `03-blocos-pedagogicos-bncc-mvp.md` — APROVADO

**Validador:** agente principal · **Data:** 2026-07-24  
**Origem:** [Pesquisa BNCC](7b55a6cc-a38e-4bf4-8ddf-d34c5c7fb82e)

### Pontos fortes
- Alinhado às decisões de `00-validacao` (`pageBreak`, callout unificado, A4).
- Lista P0 fechada (9 elementos) e critérios CA-01..CA-23 testáveis.
- `callout` com `content: 'block+'` (não atom) — corrige ressalva do doc 02.
- Ordem de implementação clara.

### Ressalvas menores para o OpenSpec
1. **`activityBlock` com items em attrs JSON** — ok no MVP; se a UX de reordenar ficar frágil, migrar itens para child nodes depois.
2. **`figure` atom vs caption editável** — preferir caption como attr ou child text simples; validar `alt` na UI, não só no schema.
3. **Variant `sintese`** aparece na tipologia mas não na lista P0 de variants — manter só P0: `objetivo`, `conceituacao`, `glossario`, `atencao`, `dica`.

### Síntese P0 aceita (fonte da verdade para implementação)
`doc`+pageDefaults · StarterKit (p/h/lists) · `callout` · `figure` · `activityBlock` · `pageBreak` · `pageChrome`

---

## Status geral das pesquisas

| Doc | Status |
|-----|--------|
| 01 estado da arte | Aprovado |
| 02 TipTap páginas/blocos | Aprovado |
| 03 blocos BNCC MVP | Aprovado |

**Próximo passo:** change OpenSpec `mvp-paginas-blocos-cabecalho` → implementação.

---

## Implementação `mvp-paginas-blocos-cabecalho` — APROVADA (com gaps conhecidos)

**Validador:** agente principal · **Data:** 2026-07-24  
**Origem:** [Implementar MVP](94a66e89-8a9a-4b9c-a772-7d9ba79d7297)

### Veredito
MVP demonstrável aceito. `bun run check` = 0 erros. Estrutura `src/lib/editor/` alinhada ao design. Demo CA-21 presente.

### Correções aplicadas na validação
1. **`pageChrome`:** footer da 1ª seção estava no topo do doc — reposicionado para fim de seção / fim do documento.
2. **CSS:** gap visual cinza em torno de `pageBreak` para simular folhas.
3. **Defaults mutáveis:** `activityBlock.items` e attrs de `pageBreak` passam a usar factories.

### Gaps aceitos (não bloqueantes)
- CA-02: sem persistência/reload (in-memory)
- CA-03: variant inválida normalizada, não rejeitada
- CA-10: alt com aviso UI, sem bloqueio rígido na inserção
- CA-20: shell A4 sem reflow tipográfico real (non-goal)
