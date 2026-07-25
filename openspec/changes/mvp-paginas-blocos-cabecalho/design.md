## Context

O projeto tem um TipTap mínimo (`src/lib/TipTap.svelte` + StarterKit/BubbleMenu). Pesquisas em `search/` definem o caso mínimo: páginas com cabeçalho, boxes pedagógicos e atividades abertas para ensino fundamental.

Stack: SvelteKit 2, Svelte 5, TipTap 3, Tailwind 4, Biome, Bun.

## Goals / Non-Goals

**Goals:**
- Schema TipTap com `pageBreak`, `callout`, `figure`, `activityBlock` e `doc.attrs.pageDefaults`
- Preview visual A4 com cabeçalho/rodapé e numeração calculada
- UI mínima para inserir blocos e editar cabeçalho da seção
- NodeViews em Svelte 5; JSON serializável sem perda

**Non-Goals:**
- Reflow/paginação automática; PDF fiel; H5P; KaTeX; collab; page-as-container

## Decisions

### Decision: página first-class (`doc > page+`) — revisado
**Context:** O modelo `pageBreak` + CSS não entregou UX estável; páginas precisam ser first-class na interação.  
**Options:** (1) TipTap Pro Pages — (2) tiptap-pagination-plus — (3) node `page` container — (4) `pageBreak` + CSS.  
**Decision:** (3) `doc > page+`, cada `page` isolada (`isolating: true`) com header/footer próprios e conteúdo `block+`.  
**Rationale:** Feedback de produto — prioridade alta em estabilidade e interação. Folhas A4 reais no schema; “Nova página” insere um node `page`. Paginação automática/reflow continua non-goal.

### Decision: callout unificado com variants
**Context:** Taxonomia editorial tem muitos boxes.  
**Decision:** Um node `callout` com `variant ∈ {objetivo, conceituacao, glossario, atencao, dica}` e `content: 'block+'`.  
**Rationale:** Menos código; rótulos pedagógicos na UI; evita `atom` + body string (`search/00-validacao`).

### Decision: figure em vez de mediaEmbed no P0
**Decision:** `figure` com `src`, `alt` (obrigatório na UI), `caption`.  
**Rationale:** Cobre imagem+legenda do domínio escolar; vídeo fica P1 (`search/03`).

### Decision: activityBlock com items em attrs
**Decision:** Enunciado como conteúdo editável (`content: 'block+'`); itens abertos em `attrs.items` no MVP.  
**Rationale:** Implementação rápida; migrar para child nodes se a UX exigir.

### Decision: svelte-tiptap para NodeViews
**Decision:** Usar `svelte-tiptap` (SvelteNodeViewRenderer) isolado em `src/lib/editor/`.  
**Rationale:** TipTap oficial `@tiptap/svelte` ainda não publicado; facilita migração futura.

### Decision: PageView + Tailwind para chrome de página
**Decision:** Cada `page` tem NodeView Svelte com shell A4 (largura ~794px), cabeçalho/rodapé editáveis e numeração = índice do node no `doc`. Estilização via classes Tailwind (sem CSS modules por componente).  
**Rationale:** Página como unidade visual e de schema; Tailwind como única camada de estilo.

### Decision: Drag Handle oficial TipTap
**Decision:** `@tiptap/extension-drag-handle` + `@tiptap/extension-node-range`; handle à esquerda no hover; regra nested exclui o node `page` (arrasta blocos, não a folha).  
**Rationale:** Requisito de produto — reordenação só via handle adequado.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Conteúdo “transborda” a página visual | Aceito no MVP; `pageBreak` manual; indicador visual opcional |
| `svelte-tiptap` comunitário | Isolar imports; monitorar `@tiptap/svelte` |
| Items de atividade em attrs limitam rich text por item | MVP só open lines; P1 revisita modelo |
| Conflito NodeView × Tailwind | Escopar estilos sob `.editor-page` |

## Migration Plan

1. Mover editor para `src/lib/editor/`
2. Reexportar/atualizar imports em `+page.svelte`
3. Conteúdo demo inicial no editor (smoke CA-21)
4. Sem migração de dados legados (projeto novo)

## Open Questions

- Upload de imagens vs URL externa no MVP → **URL no MVP**
- Persistência em backend → **fora do escopo; só JSON in-memory / getJSON**
