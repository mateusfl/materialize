## Context

O editor já tem mancha multi-coluna via `columnLayout` / `column` (colunas iguais 2–3, reflow col→col→página) e blocos pedagógicos (`callout`, `figure`, `activityBlock`). Materiais reais misturam **mancha plena** com trechos em que um **aside curto** (card/box) fica ao lado de um fluxo principal mais largo — padrão que o `columnLayout` de página não modela sem distorcer full-width e o reflow jornal.

Stakeholders: autores de material didático (diagramação fiel a referências escolares); implementadores TipTap/Svelte.

Constraints: TipTap 3 open source; sem deps novas; código EN / specs PT-BR; iteração pequena e demonstrável.

## Goals / Non-Goals

**Goals:**
- Node de seção `asideLayout` inserível no miolo da página
- Células `aside` + `main` com lado e proporção por presets
- Persistência no JSON TipTap; insert pelo menu de blocos do drag-handle
- Overflow decorado por `PageOverflowIndicator`, sem reflow automático
- Separação clara da Diagramação de mancha (`columnLayout`)

**Non-Goals:**
- Unificar com `columnLayout` / modos assimétricos na toolbar de colunas
- Float/wrap sob o aside
- Resize por drag; proporções livres
- Nested aside dentro de colunas de mancha (v1)
- Reflow interno aside↔main ou movimentação automática da seção entre páginas
- Controles na chrome para alterar lado/proporção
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
- Default: `side: 'left'`, `ratio: '1-3'`
- Ordem no DOM: sempre `aside` depois `main` (ou fixar ordem canônica); CSS `grid`/`direction` posiciona pelo `side`
- `defining`/`isolating` no layout; células não draggable como unit (handles nos blocos internos)

**Alternatives:** um único child “slot” com marks — pior para edição; três filhos — overkill no v1.

### Decision: CSS grid assimétrico, alturas naturais
**Decision:** `display: grid` com `grid-template-columns` derivado do ratio (`1fr 2fr` / `1fr 3fr`); `align-items: start`. Aside com visual de box (fundo/borda superior) distinto do `main`.  
**Rationale:** Igual à referência (direita mantém largura após o aside acabar); sem wrap.

### Decision: overflow somente indicativo
**Decision:** Não há `PageReflow` nem movimentação automática de `asideLayout`. `PageOverflowIndicator` mede o overflow e pode inspecionar os filhos de `aside` e `main` para decorá-los.
**Alternatives:** reflow interno main→próxima página mantendo aside, ou mover a seção inteira — ambos fora do escopo.
**Rationale:** Mantém o documento estável enquanto evidencia conteúdo que excede a mancha.

### Decision: inserção e restrições de parent
**Decision:** `insertAsideLayout` e a entrada do `blockCatalog` inserem a seção no fluxo pleno de `page`; `allowedParents` é `["page"]`. **Não** inserir em `column`, `aside`, `main` ou outro container no v1.
**Rationale:** Evita colapsar a lateral em containers estreitos e reflete o filtro efetivo do catálogo.

### Decision: drag-handle
**Decision:** Skip score alto em `asideLayout` (como `columnLayout`); handles nos blocos filhos de `aside`/`main`. Delete do último filho em célula → parágrafo vazio (mesmo padrão de `column`/`callout`).

### Decision: comandos sem controles de attrs
**Decision:** `setAsideLayout` expõe a alteração de `side`/`ratio` à API, mas não há controle de UI para isso na chrome ou no handle. A UI de attrs é diferida e não pertence à seção “Diagramação”. A inserção ocorre pelo menu do drag-handle.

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
