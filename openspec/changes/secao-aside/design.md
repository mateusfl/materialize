## Context

O editor já tem mancha multi-coluna via `columnLayout` / `column` (colunas iguais 2–3, reflow col→col→página) e blocos pedagógicos (`callout`, `figure`, `activityBlock`). Materiais reais misturam **mancha plena** com trechos em que um **aside curto** (card/box) fica ao lado de um fluxo principal mais largo — padrão que o `columnLayout` de página não modela sem distorcer full-width e o reflow jornal.

Stakeholders: autores de material didático (diagramação fiel a referências escolares); implementadores TipTap/Svelte.

Constraints: TipTap 3 open source; sem deps novas; código EN / specs PT-BR; iteração pequena e demonstrável.

## Goals / Non-Goals

**Goals:**
- Node de seção `asideLayout` inserível no miolo da página
- Células `aside` + `main` com lado e proporção por presets
- Persistência no JSON TipTap; insert via UI
- Reflow trata a seção como bloco atômico
- Separação clara da Diagramação de mancha (`columnLayout`)

**Non-Goals:**
- Unificar com `columnLayout` / modos assimétricos na toolbar de colunas
- Float/wrap sob o aside
- Resize por drag; proporções livres
- Nested aside dentro de colunas de mancha (v1)
- Reflow interno aside↔main
- Export PDF

## Decisions

### Decision: primitive nova, não extensão de `columnLayout`
**Context:** Avaliamos adaptar `columnLayout` vs criar node de seção.  
**Decision:** `asideLayout` (group `block`) com filhos `aside` + `main` (não em group `block`; só dentro do layout).  
**Alternatives:** (1) attrs/modos em `columnLayout` — mistura jornal e seção, quebra `setPageLayout` e reflow; (2) callout flutuante CSS — frágil em seleção/drag/undo.  
**Rationale:** Espelha a referência (full-width + seção parcial) e isola o reflow.

### Decision: schema e attrs
**Decision:**
```
asideLayout attrs: { side: 'left'|'right', ratio: '1-2'|'1-3' }
├── aside  content: block+
└── main   content: block+
```
- Default: `side: 'left'`, `ratio: '1-2'`
- Ordem no DOM: sempre `aside` depois `main` (ou fixar ordem canônica); CSS `grid`/`direction` posiciona pelo `side`
- `defining`/`isolating` no layout; células não draggable como unit (handles nos blocos internos)

**Alternatives:** um único child “slot” com marks — pior para edição; três filhos — overkill no v1.

### Decision: CSS grid assimétrico, alturas naturais
**Decision:** `display: grid` com `grid-template-columns` derivado do ratio (`1fr 2fr` / `1fr 3fr`); `align-items: start`. Aside com visual de box (fundo/borda superior) distinto do `main`.  
**Rationale:** Igual à referência (direita mantém largura após o aside acabar); sem wrap.

### Decision: reflow atômico
**Decision:** `PageReflow` NÃO entra nas células. Se a seção não cabe na mancha, move o **`asideLayout` inteiro** (como figure/callout alto).  
**Alternatives:** reflow interno main→próxima página mantendo aside — complexo e fora do MVP.  
**Rationale:** Evita o bug de histórico/remap visto com moves estruturais; previsível.

### Decision: inserção e restrições de parent
**Decision:** Comando `insertAsideLayout` na toolbar “Inserir”. Parent válido: `page` com conteúdo plano **ou** dentro de uma `column` de mancha (bloco dentro da coluna). **Não** aninhar `asideLayout` dentro de outro `asideLayout` no v1.  
**Rationale:** Cobrir o caso da referência (página 1 coluna / miolo plano) sem bloquear uso pontual numa coluna de jornal.

### Decision: drag-handle
**Decision:** Skip score alto em `asideLayout` (como `columnLayout`); handles nos blocos filhos de `aside`/`main`. Delete do último filho em célula → parágrafo vazio (mesmo padrão de `column`/`callout`).

### Decision: toolbar
**Decision:** Controles de side/ratio no próprio bloco (bubble ou menu do handle) **ou** mini-controles ao focar a seção — **não** na seção “Diagramação” (reservada a mancha). Insert só em “Inserir”.

## Risks / Trade-offs

- **[Risk]** Autor confunde “2 colunas” da Diagramação com aside → **Mitigation:** labels (“Seção com lateral”) + docs; Diagramação intacta.
- **[Risk]** Aside + main altos demais → seção inteira pula de página deixando buraco → **Mitigation:** aceito no v1; documentar; eventual split futuro só de `main`.
- **[Risk]** Aside dentro de `column` estreita de mancha fica ilegível → **Mitigation:** min-width CSS; ratio mínimo; opcionalmente desabilitar insert em colunas estreitas depois.
- **[Risk]** Schema break se renomearmos nodes → **Mitigation:** nomes estáveis desde o v1; parseHTML com `data-type`.

## Migration Plan

- Docs existentes sem o node continuam válidos.
- Rollback: remover extensões + CSS; JSON com `asideLayout` falharia no parse — aceitável pré-produção; se necessário, strip no load.

## Open Questions

- Visual do aside: preset único (cinza + barra) ou reutilizar variantes de `callout`?
- Bubble menu para side/ratio vs apenas attrs via comando na inserção?
- Permitir `figure`/`activityBlock` dentro de `aside` no v1? (provavelmente sim — `block+`)
