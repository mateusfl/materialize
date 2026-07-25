## Context

O MVP entregou `doc > page+` com shell A4, blocos pedagógicos e toolbar (Texto / Inserir / Nova página). A mancha tipográfica é **coluna única implícita**; `pageDefaults.marginMm` existe no JSON mas **não é aplicado** no `PageView` (padding Tailwind fixo `px-10`).

Pesquisas (`search/01`, `search/03`) pedem mancha em coluna única (EF) ou dupla (EM), com margens ~20 mm. O autor precisa configurar isso pela UI.

Não há extensão oficial TipTap de colunas no StarterKit. Extensões comunitárias (`@tiptap-extend/columns`, `@tapx/columns`, `tiptap-extension-multi-column`) existem, mas a regra do projeto é **não adicionar deps sem necessidade clara**.

## Goals / Non-Goals

**Goals:**
- Colunas 1–3, presets de margem e espaçamento configuráveis pelo usuário
- Seção **Diagramação** na toolbar, separada das demais
- Persistência só no JSON TipTap; comandos tipados; undo/redo
- Usar TipTap ao máximo (attrs + commands + NodeView existente); custom mínimo
- Aplicar de fato as margens no preview A4
- Reflow automático: blocos que excedem a mancha A4 fluem para a próxima coluna e depois para a próxima página

**Non-Goals:**
- TipTap Pro Page Layout / dependências pagas
- Resize de colunas por drag; margens numéricas livres
- Layouts assimétricos ou colunas aninhadas
- Split de um único bloco atomico entre páginas (bloco maior que a mancha permanece e pode transbordar visualmente)

## Decisions

### Decision: reflow por medição DOM (coluna → coluna → página)
**Context:** Páginas não devem esticar indefinidamente; blocos que excedem a mancha A4 precisam ir para o próximo slot.  
**Decision:** Shell A4 com altura fixa (`1123px`); extensão `PageReflow` mede `.page-body` após transações e move o bloco excedente **e todos os seguintes** para: (1) próxima coluna à direita, se houver; senão (2) coluna mais à esquerda da próxima página (cria página se preciso). Movimentos usam `addToHistory: false` e meta `pageReflow` para não poluir undo nem loopar.  
**Rationale:** Compatível com `columnLayout` estrutural; preferência pela esquerda na página seguinte conforme requisito de diagramação.

### Decision: attrs de layout na página + nodes estruturais de coluna
**Context:** Precisamos de colunas, margens e gap persistidos e editáveis.  
**Options:** (1) CSS `column-count` via attrs — (2) nodes estruturais `columnLayout`/`column` — (3) pacote comunitário.  
**Decision:** **(2)** após validação: (1) não cria células editáveis (segunda coluna ficava vazia). `columnLayout` + `column` com CSS Grid; toolbar/`setPageLayout` reempacota o conteúdo da página.  
**Rationale:** Blocos tipados (callout, figure, atividade) precisam viver em colunas explícitas; TipTap permanece a fonte de verdade sem deps novas.

### Decision: modelo de dados de layout
**Decision:** Introduzir tipo `PageLayout` (inglês no código):

```ts
type ColumnCount = 1 | 2 | 3;
type MarginPreset = 'compact' | 'normal' | 'comfortable';
type SpacingPreset = 'tight' | 'normal' | 'relaxed';

type PageLayout = {
  columns: ColumnCount;
  marginPreset: MarginPreset;
  spacingPreset: SpacingPreset;
};
```

- Defaults em `doc.attrs.pageDefaults.layout` (ou campos irmãos de `marginMm`).
- Override opcional em `page.attrs.layout`.
- Presets mapeiam para mm (margem) e para gap de coluna / ritmo; `marginMm` continua derivado do preset para compatibilidade com o schema atual.

**Mapeamento sugerido (mm):**
| Preset margem | top/right/bottom/left |
|---|---|
| `compact` | 12 |
| `normal` | 20 (default, PNLD) |
| `comfortable` | 25 |

| Preset spacing | column-gap (mm) |
|---|---|
| `tight` | 8 |
| `normal` | 12 |
| `relaxed` | 16 |

**Rationale:** Presets evitam UI de números livres; 20 mm ancora `search/01`.

### Decision: escopo de aplicação = rádio Por página | Global
**Context:** Autor pode querer layouts diferentes por página (EM misto) ou padronizar o documento.  
**Decision:** Controles da toolbar leem/escrevem conforme escopo UI (`layoutScope`): **Por página** atualiza só a página sob o cursor; **Global** atualiza `pageDefaults.layout` (+ `marginMm`) e reaplica o layout em **todas** as páginas. `insertPage` continua copiando `pageDefaults.layout`.  
**Rationale:** Evita surpresa quando o autor quer mudar só uma folha; global cobre o caso “aplicar em tudo”.

### Decision: render no PageView com CSS variables
**Decision:** `PageView.svelte` resolve layout efetivo (`page.attrs.layout` ?? `pageDefaults.layout`), deriva `marginMm` e gap, e aplica via `style` / CSS vars no shell (`--page-margin-*`, `--page-column-count`, `--page-column-gap`). Remover paddings Tailwind fixos do corpo que conflitem. Blocos tipados recebem `break-inside: avoid` onde fizer sentido.  
**Rationale:** Fecha o gap “JSON sem efeito visual”; Tailwind continua para chrome; valores dinâmicos em vars (Tailwind não cobre mm runtime).

### Decision: comandos TipTap para a toolbar
**Decision:** Extender `Page` (ou helper de commands) com algo como `setPageLayout({ columns?, marginPreset?, spacingPreset? })` que atualiza attrs da página ativa e mantém `marginMm` sincronizado com o preset. Toolbar Diagramação só chama `editor.chain().focus().setPageLayout(...).run()`.  
**Rationale:** Undo/redo e mesma linha do `insertPage` / blocos.

### Decision: UI da seção Diagramação
**Decision:** Em `Toolbar.svelte`, novo grupo com `aria-label="Diagramação"` (mesmo padrão visual `rounded-xl border` das outras seções):

1. **Colunas** — segmented control 1 / 2 / 3  
2. **Margens** — select ou menu de presets (`Compacta` / `Normal` / `Folgada`)  
3. **Espaçamento** — select de presets (`Justo` / `Normal` / `Amplo`)

Estados ativos derivados de `getPageLayout(editor)` + `revision` prop já existente.  
**Rationale:** Seção separada conforme requisito; controles poucos e predefinidos.

### Decision: sem dependência nova nesta iteração
**Decision:** Não instalar `@tiptap-extend/columns` / `@tapx/columns` / TipTap Pro.  
**Rationale:** Attrs + CSS cobrem o requisito de “visualização em N colunas”; custom nodes só se a escalação da Decision 1 disparar.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| CSS `column-count` fragmenta NodeViews / drag handle | `break-inside: avoid` nos blocos; smoke test com callout/figure/atividade; escalar para nodes estruturais |
| Texto “jornal” vs layout lado a lado intencional | Aceito no MVP de mancha; nodes estruturais na escalação se autores pedirem “texto \| figura” explícito |
| Docs legados sem `layout` | Defaults `columns: 1`, `marginPreset: 'compact'`, `spacingPreset: 'tight'` |
| Conversão mm → px inconsistente | Constante única (`MM_TO_PX` alinhada ao A4 794px) compartilhada |
| Padding extra do drag handle (`pl-12`) vs margem simétrica | Manter gutter do handle fora da mancha tipográfica ou compensar na margem esquerda visual |

## Migration Plan

1. Estender tipos/`pageDefaults` com `layout` + defaults
2. Aplicar margens no `PageView` (já melhora o MVP atual)
3. Adicionar `setPageLayout` + seção Diagramação
4. Ligar colunas + gap; validar com conteúdo demo
5. Se CSS columns falhar com blocos → pivô para nodes `columnLayout`/`column` sem mudar a UI da toolbar

Sem migração de backend (JSON in-memory). Documentos antigos carregam com defaults.

## Open Questions

- Atualizar `pageDefaults` automaticamente ao mudar a página atual? → **Não no MVP** (só página ativa + defaults na criação)
- Três colunas em A4 com callouts largos: útil o bastante ou só 1–2 no ship? → **Manter 1–3** conforme pedido; validar visualmente
- Espaçamento afeta só `column-gap` ou também `gap` vertical entre blocos? → **MVP: column-gap**; ritmo vertical permanece o CSS ProseMirror atual

## Implementation notes

- **Abordagem ativa:** nodes TipTap estruturais `columnLayout` + `column` (grid CSS). Ao escolher 2/3 colunas, o conteúdo da página é reempacotado em células; a 1ª coluna recebe o conteúdo existente e as demais começam com parágrafo vazio (editável). 2→3 preserva colunas; 3→2 mescla o excedente na última.
- CSS `column-count` foi **abandonado** (não cria células editáveis; deixava a “segunda coluna” vazia visualmente).
- Margens efetivas continuam via `marginPreset` / `resolvePageChrome`; `pageDefaults.marginMm` permanece no schema para compatibilidade.
