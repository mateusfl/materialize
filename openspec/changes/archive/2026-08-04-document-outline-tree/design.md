## Context

A sidebar esquerda (`EditorSidebar`) já agrupa chrome de documento: `PagesSection` (só botões Nova página / Nova página livre) e Diagramação (`PageLayoutSection`). O documento TipTap é `doc > page+`, com filhos flow (`paragraph`, `heading`, `columns`, blocos pedagógicos, …) ou freeform (`freeformBlock+`). Não há outline estrutural nem “ir para página”.

Inspiração visual/composição: [Tree View (shadcn-svelte-extras)](https://shadcn-svelte-extras.com/docs/components/tree-view#composition) — `Root` / filhos expansíveis / folhas — **sem** adotar a lib nem os nomes folder/file.

## Goals / Non-Goals

**Goals:**

- Seção de estrutura na sidebar com árvore sincronizada ao doc.
- Páginas e containers como ramos; blocos finais como folhas.
- Botão só em nós de página: scroll do viewport até a folha.
- Manter inserção de páginas na mesma zona de documento.
- Tree components locais com nomenclatura de domínio.

**Non-Goals:**

- Dependência npm do tree-view extras.
- Seleção/foco de bloco ao clicar na árvore (MVP).
- Drag-reorder na árvore; rename de página.
- Highlight automático “página visível no scroll” (nice-to-have posterior).

## Decisions

### 1. Evoluir `PagesSection` em seção “Documento” / outline

**Escolha:** Expandir a seção existente de páginas (ou renomear título para “Documento”) incluindo: ações de insert no topo + árvore abaixo. Evita duas seções competindo (“Páginas” vazia + “Estrutura”).

**Alternativa:** Nova `DocumentOutlineSection` separada — rejeitada no MVP para não fragmentar o chrome de documento.

### 2. API do tree: `DocumentTree` / `TreeBranch` / `TreeLeaf`

| Inspiração extras | Nosso nome | Uso |
|-------------------|------------|-----|
| `TreeView.Root` | `DocumentTree` (root) | Wrapper da árvore |
| `Folder` | `TreeBranch` | Página ou container com filhos |
| `File` | `TreeLeaf` | Bloco terminal |

Props em inglês no código (`name`/`label`, `open`, snippets de ícone). UI strings em PT-BR.

Implementação: componentes Svelte 5 locais (bits-ui Collapsible ou estado `open` próprio + indentação), estilo alinhado à sidebar (`text-sm`, hover accent). **Não** copiar package.

### 3. Modelo de dados derivado do ProseMirror, não de um store paralelo

**Escolha:** Helper puro `buildDocumentOutline(doc): OutlineNode[]` que percorre `doc` e produz:

```ts
type OutlineNode = {
  id: string;           // estável o bastante para key UI (ex. pos + type)
  kind: "page" | "branch" | "leaf";
  typeName: string;     // "page" | "columns" | "paragraph" | …
  label: string;        // "Página 1", "Colunas", preview de texto…
  pos: number;          // posição absoluta no doc (para scroll / futuro select)
  children?: OutlineNode[];
};
```

- `kind: "page"` → ramo especial com botão navegar.
- Containers com `childCount > 0` e tipo na allowlist (`columns`, `column`, `aside`, …) → `branch`.
- Demais nós de bloco / átomos → `leaf` (não descer em inline).
- Páginas freeform: filhos `freeformBlock` como folhas (`Texto` / `Imagem` via `kind` attr).

Recomputar quando `revision` (já passado à sidebar) ou `editor.state.doc` mudar.

**Alternativa:** `getJSON()` e walk JSON — possível, mas `pos` para `nodeDOM` é mais natural no PM.

### 4. Rótulos

- Página: `Página ${index1}` (+ sufixo “livre” se `mode === freeform`).
- Container: nome amigável por `typeName` (mapa pequeno).
- Leaf texto: truncar primeiros ~40 chars do textContent; vazio → nome do tipo.
- Imagem freeform: `Imagem` ou `alt` truncado.

### 5. Navegar viewport até a página

**Escolha:** Comando/helper `scrollPageIntoView(editor, pagePos)`:

1. `const dom = editor.view.nodeDOM(pagePos)`
2. Se `HTMLElement`, `dom.scrollIntoView({ block: "start", behavior: "smooth" })` no scrollport do canvas (o ancestral com overflow da `Sidebar.Inset` / wrapper do editor).

Opcional leve: `setTextSelection` no início do conteúdo da página **sem** obrigar — preferir só scroll no MVP para não roubar foco da sidebar. Se o scroll nativo falhar por nested scroll, localizar o scroll parent (já há util `preserveScroll` no editor).

**Alternativa:** TipTap `scrollIntoView` via transaction — útil se houver seleção; scroll DOM é mais previsível a partir da sidebar.

### 6. Estado expand/collapse

**Escolha:** Páginas começam **abertas**; containers internos começam fechados (ou abertos um nível). Estado `open` local nos `TreeBranch` (não persistir no JSON do material).

### 7. Acessibilidade

- Ramos: botão/toggle expandir com `aria-expanded`.
- Botão navegar: `aria-label` “Ir para Página N”, ícone (ex. `Locate` / `Crosshair` / `ArrowDownToLine`), não confundir com o toggle.
- Árvore: `role="tree"` / `treeitem` se couber sem complicar; MVP aceitável com lista aninhada + labels claros.

## Risks / Trade-offs

- **[Risk] Keys instáveis por `pos` quando o doc muda** → Mitigation: aceitar remount de ramos; ou key `typeName + index-path` para expand state.
- **[Risk] Árvore profunda (colunas aninhadas) polui a sidebar** → Mitigation: containers começam colapsados; truncar labels.
- **[Risk] `scrollIntoView` no elemento errado (sidebar vs canvas)** → Mitigation: scroll no DOM da page dentro do inset; testar manualmente.
- **[Trade-off] Sem seleção de bloco no MVP** → outline é só leitura + jump de página; follow-up claro.
- **[Trade-off] Walk PM vs JSON** → PM acopla à view; mais simples para scroll.

## Migration Plan

- Sem migração de dados.
- UI additive: documentos antigos só ganham outline.
- Rollback: remover seção/componentes; `PagesSection` volta a só botões.

## Open Questions

- Título exato da seção: **“Documento”** vs manter **“Páginas”** com árvore (default sugerido: **Documento**).
- Destacar visualmente a página cujo settings está aberto (`activePagePos`) — fora do MVP, fácil depois.
