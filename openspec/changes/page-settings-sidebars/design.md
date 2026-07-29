## Context

O editor já tem `pageDefaults` no `doc`, `page.attrs.layout` (nullable), header/footer por página, `setPageLayout({ scope })`, sidebar esquerda shadcn (sidebar-02) com Diagramação, e header/footer editados inline no `PageView`. O mock visual em `references/` redefine o painel (colunas em cards, margens mm, tipografia) e o produto pede dual-sidebar: global à esquerda, página à direita, com a folha como preview.

Constraints: Svelte 5 + TipTap 3; Sidebar shadcn já instalada; PT-BR em specs; código EN; sem deps novas sem necessidade; manter mancha `columnLayout` existente ao mudar colunas.

## Goals / Non-Goals

**Goals:**

- Hierarquia de resolve: page override → `pageDefaults`
- UI dual-sidebar alinhada às referências HTML/PNG
- Migrar header/footer do canvas para a sidebar da página
- Gatilhos Settings + trash no topo-direita da página
- Tipografia e margens mm no modelo TipTap

**Non-Goals:**

- Reflow automático; pretext; temas de fonte externos
- Resolver `--page-column-count` nesta change
- Remover o Drawer JSON



## Decisions



### Decision: Escopo implícito pela sidebar

**Choice:** Esquerda = sempre global; direita = sempre página ativa. Sem segmented “Aplicar a” (nem nas referências HTML). Títulos/badges “Material” / “Página N” deixam o escopo explícito.

**Alternatives:** Manter toggle de escopo num painel único — rejeitado (confunde dual-sidebar).

### Decision: Modelo de dados tipografia + margens

**Choice:**

- `TypographyScale` em `pageDefaults.typography` e override opcional `page.attrs.typography`
- Margens efetivas via `marginMm` (já em pageDefaults); override por página como `page.attrs.marginMm` **ou** embutido em um objeto `page.attrs.settings` parcial — preferir attrs explícitos `layout` + `marginMm` + `typography` + `header`/`footer` para clareza
- Presets `marginPreset`/`spacingPreset`: ler/migrar para mm na normalização; UI não expõe selects de preset\

**Rationale:** Mock exige mm e tipografia; presets antigos não batem no visual.

### Decision: Sidebar direita com segundo Provider ou side="right"

**Choice:** Usar `Sidebar.Root side="right"` dentro do mesmo shell (consultar docs shadcn: side left/right). Estado `open` controlado pelo Settings da página; `pageId`/`pagePos` alvo guardado no TipTap shell.

**Alternatives:** Dialog/Sheet full — rejeitado (usuário pediu Sidebar). Drawer JSON permanece separado.

### Decision: Página como preview

**Choice:** Remover inputs de header/footer e botão textual de delete do `PageView`; renderizar chrome resolvido (herança) só como texto/preview; ações Settings/Trash como botões ícone `contenteditable=false`.

### Decision: Compartilhar o painel de diagramação

**Choice:** Extrair componente `DiagramacaoPanel.svelte` (UI do mock) usado em global e page com props `value` + `onChange` + `mode: 'global' | 'page'`. Seções Header/Footer só no mode page.

### Decision: Referências visuais

**Choice:** Validar UI no apply contra `references/diagramacao-panel.*` e `references/page-sidebar.reference.html`.

### Decision: Gap entre colunas interno

**Choice:** Não expor gap em mm na UI nesta change. Manter o valor derivado internamente do layout estrutural / `spacingPreset` (ou constante equivalente) já usado pela mancha.

**Alternatives:** Expor mm por página/global — adiado; pode voltar em follow-up se o autor precisar.

**Rationale:** O mock e o escopo atual cobrem colunas, margens e tipografia; gap fino não é prioridade agora.

## Risks / Trade-offs

- **[Risk]** Dois sidebars + Drawer competem por espaço → **Mitigation:** offcanvas; JSON continua Drawer; página sidebar fecha ao trocar foco se necessário
- **[Risk]** Tipografia CSS vs marks TipTap → **Mitigation:** aplicar via CSS vars no shell da página / `.editor-prose` scoped; headings nativos do StarterKit
- **[Risk]** Docs legados com só `marginPreset` → **Mitigation:** normalizer deriva `marginMm` na leitura
- **[Risk]** `spacingPreset` removido da UI mas ainda no schema → **Mitigation:** manter no tipo, default estável; follow-up limpa



## Migration Plan

1. Estender tipos + normalizers (typography, marginMm override)
2. Extrair `DiagramacaoPanel` + plugar na sidebar esquerda (global)
3. Criar `PageSettingsSidebar` direita + wiring Settings
4. Migrar header/footer UI; ícone trash
5. Smoke visual vs references; `bun run check`



## Open Questions

- Expor “resetar para padrão do material” por seção na sidebar da página? (nice-to-have)

