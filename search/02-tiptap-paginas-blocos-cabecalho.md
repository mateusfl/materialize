# Pesquisa técnica: TipTap — páginas, blocos e cabeçalhos

> **Data:** julho/2026  
> **Stack alvo:** SvelteKit 2 + Svelte 5 + TipTap 3 (`@tiptap/core` ^3.29) + Tailwind 4  
> **Componente base:** `src/lib/TipTap.svelte` (StarterKit + BubbleMenu)

---

## 1. Resumo executivo

Materiais didáticos escolares combinam **fluxo narrativo contínuo** (texto, listas, imagens) com **blocos funcionais tipados** (destaques, mídia, atividades) e **diagramação em páginas** com cabeçalho institucional. No ecossistema TipTap/ProseMirror existem três famílias de solução para paginação:

| Abordagem | Representante | Licença | Maturidade TipTap 3 |
|-----------|---------------|---------|---------------------|
| Overlay de paginação automática | TipTap Pro **Pages** | Paga (beta) | Nativa, integrada |
| Overlay OSS por decorações | **tiptap-pagination-plus** | MIT | Ativa (v3.1.0, abr/2026) |
| Página como node no documento | **tiptap-extension-pagination** | ISC | Estagnada (última release mar/2025, foco v2) |
| Quebra semântica + CSS visual | Custom (`pageBreak` + attrs) | — | Controle total, MVP enxuto |

Para **blocos pedagógicos**, o padrão dominante em LMS e authoring moderno é **híbrido**: corpo do documento em fluxo contínuo (estilo Google Docs), com inserção de blocos atômicos via slash menu ou handle (estilo Notion) apenas para tipos especiais — não um block editor puro onde até parágrafos são nodes isolados.

**Cabeçalho customizado por página** é o requisito mais difícil. Nenhuma solução OSS oferece cabeçalho arbitrário por número de página com reflow automático. TipTap Pro Pages suporta global + primeira página + ímpar/par, mas **não** templates distintos por página N. A abordagem viável no MVP é modelar o cabeçalho como **metadado ligado a seções delimitadas por `pageBreak`**, renderizado por NodeView/decoração — não como resultado de um motor tipográfico.

### Decisão recomendada para o MVP

**Editor documento híbrido com `pageBreak` semântico + atributos de cabeçalho + simulação visual CSS**, sem biblioteca de paginação automática na primeira iteração.

- Paginação real (reflow ao digitar) fica como **fase 2**, avaliando `tiptap-pagination-plus` (OSS) ou TipTap Pro Pages (se houver licença).
- Blocos pedagógicos via **custom nodes + NodeViews Svelte** (`svelte-tiptap` v3).
- Cabeçalho: attrs em `pageBreak` + defaults no nível do documento; renderização visual por página simulada.

---

## 2. Opções técnicas avaliadas

### 2.1 TipTap Pro Pages (`@tiptap-pro/extension-pages`)

Camada de layout paginado sobre o editor: formatos A4/Letter, margens, zoom, headers/footers, quebras automáticas e `PageBreak` explícito.

**Prós**
- Solução mais completa e mantida pelo time TipTap.
- Headers/footers editáveis (double-click), placeholders `{page}`/`{total}`, suporte a JSONContent rico.
- Variantes: primeira página diferente, ímpar/par.
- Integração DOCX/PDF via Conversion extensions.
- `PageBreak` em modo Pages preenche altura restante da página (comportamento Word).
- Tabelas pagination-safe via `@tiptap-pro/extension-pages-tablekit`.

**Contras**
- **Paga** — requer assinatura TipTap e registry NPM privado.
- **Beta** — API pode quebrar entre minors; pin de versão obrigatório.
- Não é editor standalone: exige `ConvertKit` + `TableKit` para schema completo.
- **Sem cabeçalho arbitrário por página N** — apenas global, first, odd/even.
- Sem templates de página distintos, sem estilo por página.
- Sem integração com `window.print()` — export via Conversion.
- Blocos BFC (tabelas altas, figures) podem causar **loop infinito de layout** se excederem altura da página.

**Quando escolher:** produto com orçamento Pro, export DOCX/PDF first-class, equipe disposta a absorver beta e dependências Pro.

---

### 2.2 tiptap-pagination-plus (OSS, MIT)

Extensão comunitária com ~47k downloads/semana (npm, abr/2026). Suporta TipTap v2 e v3; última release **3.1.0** (abr/2026) com toggle de paginação em runtime.

**Prós**
- Gratuita, MIT, ativamente mantida (releases regulares em 2025–2026).
- Paginação visual automática por altura de conteúdo.
- Headers/footers configuráveis com `{page}`, margens, tamanhos predefinidos (A4 etc.).
- Comandos dinâmicos (`updatePageSize`, `updateHeaderContent`, `togglePagination`).
- Suporte básico a tabelas.

**Contras**
- Autor único (Romik Makavana) — risco de bus factor.
- Headers **globais**, não por seção/página do documento.
- Implementação por decorações DOM — pode conflitar com NodeViews complexos ou Tailwind resets.
- ~19 issues abertas no GitHub; menos documentação que Pro.
- Não integra com modelo de dados do documento (cabeçalho não persiste no JSON do conteúdo).
- Peer deps adicionais para tabelas.

**Quando escolher:** fase 2 do produto, preview paginado automático sem custo Pro, aceitando headers globais ou overlay customizado por cima.

---

### 2.3 tiptap-extension-pagination (hugs7)

Modela o documento como **`doc > page+`**, cada `page` contendo `header`, `body`, `footer`.

**Prós**
- Cabeçalho/rodapé **fazem parte do schema** — persistem no JSON.
- Modelo mental explícito de “página como container”.
- Open source (ISC).

**Contras**
- **Última release: mar/2025** (v2.1.4) — sem releases em 2026.
- Documentação e exemplos focados em **React + TipTap v2**.
- Edição entre páginas é mais rígida (cursor não flui naturalmente como em Word).
- Repaginação manual ao inserir conteúdo — não há reflow automático real.
- Comunidade menor (~2,3k downloads/semana).
- Integração Svelte 5 não documentada.

**Quando escolher:** raramente no nosso contexto; o modelo container-page conflita com fluxo contínuo desejado para materiais didáticos.

---

### 2.4 pageBreak semântico + simulação CSS (custom)

`pageBreak` como **atom block** no fluxo do documento. Atributos carregam config de cabeçalho da seção seguinte. Visual: containers CSS com largura A4, `min-height`, sombra/gap entre “páginas”, header renderizado via NodeView ou plugin de decoração.

**Prós**
- Alinhado ao `openspec/config.yaml` do projeto.
- Zero dependência extra; schema sob controle total.
- Cabeçalho **por seção** (entre quebras) — atende “customizado por página” no sentido pedagógico (cada spread pode ter título de unidade diferente).
- Compatível com StarterKit e blocos custom.
- Iteração rápida e demonstrável no browser.

**Contras**
- **Sem reflow automático** — conteúdo pode “transbordar” visualmente da área da página até implementar medição de altura.
- Export PDF/print exige pipeline próprio ou fase 2.
- Duplicação de lógica que bibliotecas de paginação já resolvem.
- Quebra manual (autor insere `pageBreak`) ou heurística simples na fase 1.

**Quando escolher:** **MVP** — validar UX de authoring, blocos e cabeçalhos antes de investir em motor de paginação.

---

### 2.5 CSS `@page` / `page-break-after` puro

Usar `@media print` e `break-after: page` no CSS do conteúdo.

**Prós**
- Simples para export/impressão estática.
- Sem extensão TipTap.

**Contras**
- **Inútil para edição WYSIWYG** — no modo tela não há páginas visíveis.
- Não permite cabeçalho editável por seção no modelo ProseMirror.
- Comportamento inconsistente entre browsers.

**Veredito:** complemento de export na fase 2, não estratégia principal de edição.

---

### 2.6 Canvas overlay (layout engine separado)

Renderizar páginas em canvas/SVG ou engine tipo Polotno/Fabric, com TipTap embutido por bloco.

**Prós**
- Controle pixel-perfect, templates complexos.

**Contras**
- Arquitetura radicalmente diferente; alto custo.
- Perde benefícios de ProseMirror (colaboração, undo, acessibilidade).
- Overkill para materiais didáticos textuais.

**Veredito:** descartado para MVP.

---

### 2.7 Block editor (Notion-like) vs document editor (Google Docs-like)

| Dimensão | Block editor (Notion) | Document editor (Docs) | Híbrido (recomendado) |
|----------|----------------------|------------------------|------------------------|
| Modelo mental | Stack de blocos independentes | Fluxo contínuo de texto | Fluxo contínuo + blocos atômicos inseridos |
| Reordenação | Drag handle por bloco | Recortar/colar | Drag só em blocos especiais |
| Paginação | Ausente ou export PDF fraco | Nativa (ou simulada) | Simulada no MVP, real na fase 2 |
| Cabeçalho/rodapé | Não | Sim | Sim (via pageBreak attrs) |
| Blocos pedagógicos | Excelente (cada tipo = bloco) | Limitado | Excelente (custom nodes) |
| Curva para professores | Média-alta | Baixa (familiar) | Baixa-média |
| JSON estruturado | Nativo | Possível via schema | Possível via schema |

**Referências de domínio:** LMS modernos (Skill Suites, Editor.js em lições) usam blocos para **seções de conteúdo**, mas o corpo textual dentro de cada seção ainda se comporta como rich text contínuo. Materiais impressos/diagramados para sala de aula puxam para **document editor**.

**Conclusão:** adotar **híbrido** — parágrafos e headings do StarterKit em fluxo contínuo; blocos pedagógicos (`callout`, `mediaEmbed`, `activity`) como nodes atômicos com NodeView; slash menu (`/`) apenas para inserir blocos especiais.

---

### 2.8 NodeViews com TipTap 3 + Svelte 5

| Opção | Status (jul/2026) | Recomendação |
|-------|-------------------|--------------|
| **`svelte-tiptap`** (comunitário) | v3.0.1, out/2025; `SvelteNodeViewRenderer`, runes, TipTap 3 | **Usar no MVP** |
| **`@tiptap/svelte`** (oficial) | PR #7859 aberto (mai/2026), ainda não no npm | Monitorar; migrar quando lançar |
| Integração manual | `onMount` + `editorState` (como em `TipTap.svelte`) | Base para lifecycle; NodeViews via svelte-tiptap |

Padrão de implementação:

```typescript
// extensions/callout.ts
import { Node } from '@tiptap/core'
import { SvelteNodeViewRenderer } from 'svelte-tiptap'
import CalloutView from './CalloutView.svelte'

export const Callout = Node.create({
  name: 'callout',
  group: 'block',
  atom: true,
  addAttributes() { /* variant, title, ... */ },
  parseHTML() { return [{ tag: 'div[data-callout]' }] },
  renderHTML({ HTMLAttributes }) { return ['div', HTMLAttributes] },
  addNodeView() {
    return SvelteNodeViewRenderer(CalloutView)
  },
})
```

```svelte
<!-- CalloutView.svelte -->
<script lang="ts">
  import type { NodeViewProps } from '@tiptap/core'
  import { NodeViewWrapper } from 'svelte-tiptap'
  let { node, updateAttributes, selected }: NodeViewProps = $props()
</script>

<NodeViewWrapper class:ring-2={selected} class="callout" data-variant={node.attrs.variant}>
  <!-- UI do bloco -->
</NodeViewWrapper>
```

**Cuidados:** NodeViews `atom: true` não são divididos entre páginas; definir `max-height` ou aceitar que blocos altos ocupam página inteira. Evitar `overflow: hidden` em wrappers de bloco se adotar paginação automática futura (risco de BFC / loop — ver limitações TipTap Pages).

---

## 3. Recomendação arquitetural para o MVP

### Decisão

Implementar **editor documento híbrido** com:

1. **Schema flat** (`doc` → blocos em sequência), sem node `page` container.
2. **`pageBreak`** atom com attrs de cabeçalho da seção seguinte.
3. **Simulação visual** de página via CSS (largura A4 ~210mm ou 794px, padding de margem, fundo cinza entre folhas).
4. **Blocos pedagógicos P0** como custom nodes + `SvelteNodeViewRenderer`.
5. **Sem** `tiptap-pagination-plus` nem TipTap Pro Pages no MVP — adicionar na fase 2 se reflow automático for validado como necessário pelos usuários.

### Diagrama de arquitetura (MVP)

```mermaid
flowchart TB
  subgraph Editor["TipTap Editor"]
    Doc["doc"]
    Doc --> Blocks["paragraph | heading | list | ..."]
    Doc --> PB["pageBreak + pageHeader attrs"]
    Doc --> CN["callout | mediaEmbed | activityBlock"]
  end

  subgraph Render["Camada de apresentação"]
    CSS["Page shell CSS (A4, gap, shadow)"]
    NV["NodeViews Svelte"]
    HDR["Header renderer (lê attrs do pageBreak anterior)"]
  end

  Editor --> Render
```

### Caminho de evolução (fase 2)

```
MVP (pageBreak + CSS)
  → tiptap-pagination-plus (preview paginado OSS)
  → OU TipTap Pro Pages (se licença + export DOCX)
```

### Headers por página — semântica MVP

- **Página 1:** attrs default em `doc` metadata ou primeiro `pageBreak` implícito virtual.
- **Páginas seguintes:** attrs no `pageBreak` **anterior** à seção (o break inicia nova página com aquele cabeçalho).
- **Precedência:** attrs do `pageBreak` > defaults do documento.
- **Numeração:** calculada em runtime pelo índice de `pageBreak` + 1 (não persistir número no JSON).

Isso difere de Word (onde cabeçalho é por zona de layout físico), mas atende o caso de uso escolar: “a partir desta unidade, o cabeçalho muda”.

---

## 4. Modelo de dados sugerido

### 4.1 Schema de nodes (ProseMirror)

```
doc
  ├── block+                    # paragraph, heading, bulletList, orderedList, blockquote, codeBlock, horizontalRule
  ├── pageBreak                 # atom, isolado
  ├── callout                   # atom
  ├── mediaEmbed                # atom
  └── activityBlock             # atom (fase 1.1 se escopo apertar)
```

### 4.2 JSON TipTap de exemplo

```json
{
  "type": "doc",
  "attrs": {
    "pageDefaults": {
      "format": "A4",
      "marginMm": { "top": 20, "right": 20, "bottom": 20, "left": 20 },
      "header": {
        "left": "Escola Municipal Exemplo",
        "right": "{page}",
        "showOnFirstPage": true
      },
      "footer": {
        "center": "Material do aluno — reprodução proibida"
      }
    }
  },
  "content": [
    {
      "type": "heading",
      "attrs": { "level": 1 },
      "content": [{ "type": "text", "text": "Frações equivalentes" }]
    },
    {
      "type": "paragraph",
      "content": [{ "type": "text", "text": "Duas frações representam a mesma quantidade quando..." }]
    },
    {
      "type": "callout",
      "attrs": {
        "variant": "tip",
        "title": "Para lembrar",
        "body": "Multiplique numerador e denominador pelo mesmo número."
      }
    },
    {
      "type": "pageBreak",
      "attrs": {
        "header": {
          "left": "Unidade 3 — Números racionais",
          "right": "Matemática · 6º ano",
          "showPageNumber": true
        },
        "footer": null
      }
    },
    {
      "type": "heading",
      "attrs": { "level": 2 },
      "content": [{ "type": "text", "text": "Exercícios" }]
    },
    {
      "type": "mediaEmbed",
      "attrs": {
        "provider": "youtube",
        "url": "https://www.youtube.com/watch?v=example",
        "caption": "Vídeo complementar"
      }
    }
  ]
}
```

### 4.3 Atributos tipados (TypeScript)

```typescript
interface PageHeaderAttrs {
  left?: string
  center?: string
  right?: string
  showPageNumber?: boolean
}

interface PageBreakAttrs {
  header?: PageHeaderAttrs | null  // null = herdar default do doc
  footer?: PageHeaderAttrs | null
}

interface PageDefaults {
  format: 'A4' | 'Letter'
  marginMm: { top: number; right: number; bottom: number; left: number }
  header?: PageHeaderAttrs
  footer?: PageHeaderAttrs
}

interface CalloutAttrs {
  variant: 'info' | 'tip' | 'warning' | 'objective'
  title?: string
  body: string
}

interface MediaEmbedAttrs {
  provider: 'youtube' | 'vimeo' | 'image' | 'pdf'
  url: string
  caption?: string
  alt?: string
}
```

### 4.4 Persistência

- **Fonte de verdade:** JSON TipTap (`editor.getJSON()`).
- **HTML:** gerado server-side ou em build para preview do aluno; sanitizar (allow-list).
- **Metadados do material** (título, disciplina, série): fora do doc, em entidade `Material` no backend.

---

## 5. Lista de nodes/extensões para o MVP

### Extensões TipTap (criar ou configurar)

| Extensão | Tipo | Prioridade | Notas |
|----------|------|------------|-------|
| `Document` (extend) | extend StarterKit | P0 | Adicionar `pageDefaults` em `doc.attrs` |
| `PageBreak` | custom node | P0 | Atom; comando `insertPageBreak`; NodeView com divisor visual + preview do header |
| `Callout` | custom node | P0 | Bloco pedagógico mais usado (objetivo, dica, atenção) |
| `MediaEmbed` | custom node | P0 | Imagem URL + YouTube embed; validar hosts |
| `PageChrome` | ProseMirror plugin | P0 | Decorações: shell A4, render header/footer por seção |
| `SlashCommands` | extension | P1 | Inserir blocos via `/` |
| `ActivityBlock` | custom node | P1 | Enunciado + espaço resposta (sem correção automática no MVP) |
| `DragHandle` | extension | P2 | Reordenar blocos atômicos |

### Dependências sugeridas (MVP)

```bash
bun add svelte-tiptap
# Fase 2 (opcional):
# bun add tiptap-pagination-plus
```

### Estrutura de arquivos sugerida

```
src/lib/editor/
  TipTap.svelte
  extensions/
    document.ts
    page-break.ts
    callout.ts
    media-embed.ts
    index.ts              # register all extensions
  nodes/
    PageBreakView.svelte
    CalloutView.svelte
    MediaEmbedView.svelte
  plugins/
    page-chrome.ts        # decorations + header resolver
  types/
    page.ts
```

---

## 6. Riscos e limitações conhecidas

| Risco | Impacto | Mitigação |
|-------|---------|-----------|
| Sem reflow automático no MVP | Conteúdo pode ultrapassar área visual da “página” | Indicador visual de overflow; `pageBreak` manual; fase 2 com lib de paginação |
| Cabeçalho ≠ paginação física | Número de página pode divergir se autor não inserir breaks | Educar UX; botão “inserir nova página”; preview com contagem de seções |
| NodeViews + decorações | Conflitos de CSS/z-index com page chrome | Isolar estilos; `content-visibility`; testar com Tailwind preflight |
| Blocos altos (vídeo, atividade) | Ocupam mais que uma “página” visual | `max-height` opcional; aceitar no MVP; documentar |
| `svelte-tiptap` comunitário | Dependência não oficial | API estável; migrar para `@tiptap/svelte` quando lançar |
| TipTap Pro Pages beta | Se migrar cedo, breaking changes | Pin de versão; só após validação de produto |
| Loop de layout (paginação real) | Editor trava com blocos > altura da página | `max-height: var(--page-max-height)`; evitar BFC em blocos custom |
| Export PDF | MVP sem pipeline de impressão | `@media print` básico ou serviço na fase 2 |
| Acessibilidade | NodeViews podem prejudicar leitores de tela | Roles ARIA, foco keyboard, conteúdo alternativo em mídia |
| Colaboração futura | `pageBreak` attrs e decorações precisam sync | Yjs-friendly attrs; evitar estado só no DOM |

### Limitações aceitas no MVP (non-goals)

- Paginação tipográfica automática (reflow ao digitar).
- Cabeçalho diferente por número de página sem `pageBreak` (ex.: página 7 automaticamente distinta).
- Export DOCX/PDF fiel.
- Tabelas pagination-safe.
- Colaboração em tempo real.

---

## 7. Referências

### TipTap oficial
- [Pages — overview](https://tiptap.dev/docs/pages/getting-started/overview)
- [Pages — instalação](https://tiptap.dev/docs/pages/getting-started/install)
- [Pages — page break node](https://tiptap.dev/docs/pages/core-concepts/page-break-node)
- [Pages — header e footer](https://tiptap.dev/docs/pages/core-concepts/page-header-footer)
- [Pages — limitações](https://tiptap.dev/docs/pages/core-concepts/limitations)
- [Pages — PageKit](https://tiptap.dev/docs/pages/guides/pagekit-usage)
- [Pages — zero to print-ready](https://tiptap.dev/docs/pages/guides/zero-to-print-ready)
- [Pages — TableKit](https://tiptap.dev/docs/pages/guides/pages-tablekit)
- [Page Layout (produto)](https://tiptap.dev/product/page-layout)
- [TipTap + Svelte 5 — issue docs #6025](https://github.com/ueberdosis/tiptap/issues/6025)
- [PR oficial @tiptap/svelte #7859](https://github.com/ueberdosis/tiptap/pull/7859)

### Bibliotecas OSS
- [tiptap-pagination-plus (npm)](https://www.npmjs.com/package/tiptap-pagination-plus)
- [tiptap-pagination-plus (GitHub)](https://github.com/RomikMakavana/tiptap-pagination-plus)
- [tiptap-extension-pagination (npm)](https://www.npmjs.com/package/tiptap-extension-pagination)
- [tiptap-extension-pagination (GitHub)](https://github.com/hugs7/tiptap-extension-pagination)
- [svelte-tiptap (npm)](https://www.npmjs.com/package/svelte-tiptap)
- [svelte-tiptap (GitHub)](https://github.com/sibiraj-s/svelte-tiptap)

### Padrões de produto / domínio
- [Block editor em LMS (Skill Suites)](https://skillsuites.com/lms-rich-lesson-authoring/)
- [Notion vs Google Docs — quando usar cada um](https://www.pilotstack.in/notion-vs-google-docs/)
- [Padrões UX block editor (2026)](https://eddyter.com/blogs/build-notion-style-block-editor-react-2026)
- [Paginação TipTap — artigo Medium (Romik Makavana)](https://romik-mk.medium.com/tiptap-pagination-complete-solution-6b6fdb07e595)

### Web/CSS
- [MDN — Block Formatting Context](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_display/Block_formatting_context) (relevante para limitações de split entre páginas)

### Projeto local
- `openspec/config.yaml` — preferência por `pageBreak` + `pageHeader` attrs no MVP
- `src/lib/TipTap.svelte` — ponto de partida do editor

---

## Apêndice: matriz de trade-offs (modelo de página)

| Critério | Node `page` | `pageBreak` + CSS | Paginação auto (decorations) | Canvas overlay |
|----------|-------------|-------------------|------------------------------|----------------|
| Persistência de header no JSON | ✅ Nativo | ✅ Via attrs | ❌ Config da extensão | ⚠️ Parcial |
| Fluxo de edição natural | ❌ | ✅ | ✅ | ❌ |
| Reflow automático | ❌ | ❌ | ✅ | ✅ |
| Custo de implementação | Médio | **Baixo** | Médio | Alto |
| Compatível TipTap OSS | ✅ | ✅ | ✅ (plus) / ❌ (Pro) | ⚠️ |
| Cabeçalho por seção pedagógica | ✅ | ✅ | ❌ | ✅ |
| Colaboração CRDT | ⚠️ | ✅ | ⚠️ | ❌ |

**Vencedor MVP:** `pageBreak` + CSS. **Vencedor fase 2 (preview):** `tiptap-pagination-plus` ou TipTap Pro Pages.
