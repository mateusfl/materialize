## Context

O NodeView `FigureView.svelte` renderiza formulário (URL, alt, caption) + prévia no mesmo card, consumindo altura da mancha A4. Attrs TipTap (`src`, `alt`, `caption`) já são a fonte de verdade via `updateAttributes`. O projeto tem shadcn-svelte (`Button`, `Input`, `Label`, …) e shell em `$lib/components/editor/`; domínio TipTap em `$lib/editor/`.

Constraints: Svelte 5 + TipTap 3 NodeViews; Dialog via shadcn (bits-ui); sem deps novas além do primitivo Dialog; PT-BR em specs; código EN; `contenteditable="false"` nos controles para não roubar o ProseMirror.

## Goals / Non-Goals

**Goals:**

- Preview-first no `figure` (imagem/legenda/placeholder na página)
- Config sob demanda via botão flutuante → Dialog
- Shell reutilizável (`BlockConfigTrigger` + Dialog) parametrizável por título e formulário (snippet/slot) para outros blocos depois
- Persistência imediata ou ao confirmar — preferir **aplicar ao confirmar** no Dialog para evitar half-edits na página, com draft local no form

**Non-Goals:**

- Migrar callout/activity/page chrome nesta change
- Upload de arquivo
- Mudar schema do node `figure`
- Integração com drag-handle ou bubble de texto

## Decisions

### Decision: Shell `BlockConfigChrome` + form específico por bloco

**Choice:** Componente em `$lib/components/editor/` que envolve o preview do NodeView e oferece:

1. Botão absoluto (topo-direita) com ícone Settings (`@lucide/svelte`)
2. Dialog shadcn com título, descrição opcional, área de formulário (snippet) e ações Cancelar / Salvar

O `FigureView` passa o formulário figure e callbacks `onSave(attrs)` → `updateAttributes`.

**Alternatives:** (A) Dialog só dentro de `FigureView` sem abstração — mais rápido, mas não atende “padronizar”. (B) Plugin TipTap global de config — overkill para um atom NodeView.

**Rationale:** Extensão clara: callout/activity passam outro snippet sem reescrever o chrome.

### Decision: Draft no Dialog, commit no Salvar

**Choice:** Ao abrir, copiar attrs atuais para estado local do form. Salvar chama `updateAttributes` uma vez; Cancelar/fecho descarta draft.

**Alternatives:** live `updateAttributes` a cada keystroke (comportamento atual) — polui histórico undo e mostra URL quebrada na página enquanto digita.

**Rationale:** Undo mais limpo; preview na página só muda após Salvar (exceto se já houver src válido na abertura).

### Decision: Validação de `alt` no Dialog

**Choice:** Botão Salvar desabilitado ou erro inline se `alt` estiver vazio (requisito P0 de acessibilidade em `search/03`). URL vazia permitida (placeholder “Informe a URL…” na página).

### Decision: Visibilidade do botão

**Choice:** Mostrar o botão de config no hover do bloco e quando o Dialog estiver aberto (e/ou quando o node estiver selecionado, se trivial via props TipTap). Evitar botão sempre visível competindo com drag-handle.

**Alternatives:** sempre visível — mais descoberta, menos limpo na diagramação.

### Decision: Portal do Dialog

**Choice:** Dialog shadcn porta para `body` (padrão), fora do `transform: scale` da página A4 — evita clipping e coordenadas erradas.

### Decision: Instalar `dialog` via shadcn-svelte

**Choice:** `bunx shadcn-svelte add dialog` — alinhado ao restante da UI; sem reinventar modal.

## Risks / Trade-offs

- **[Risk]** Clique no botão/dialog rouba foco/seleção do editor → **Mitigation:** `contenteditable="false"` no chrome; `onpointerdown` preventDefault no trigger se necessário; Dialog modal gerencia foco.
- **[Risk]** Autor esquece de Salvar → **Mitigation:** Cancelar explícito; fechar overlay = cancelar (padrão Dialog); não auto-salvar parcial.
- **[Risk]** Abstração prematura para um só consumidor → **Mitigation:** API mínima (título + snippet + onSave/onOpenChange); figure é o único form nesta change.
- **[Risk]** Botão overlap com drag-handle à esquerda → **Mitigation:** âncora top-right do bloco; z-index acima do preview, abaixo de menus globais.

## Migration Plan

1. Adicionar Dialog shadcn
2. Extrair `BlockConfigChrome` (ou nome equivalente)
3. Refatorar `FigureView` para preview + form no Dialog
4. Smoke: editar URL/alt/caption, cancelar, validar alt vazio, undo após salvar
5. Sem migração de dados — JSON TipTap inalterado

## Open Questions

- Salvar com Enter no último campo? (nice-to-have; não bloqueia v1)
- Indicador visual “sem alt” no preview quando `alt` vazio? (opcional; Dialog já valida no save)
