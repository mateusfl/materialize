# Experimento: colunas redimensionáveis (estilo Notion)

Branch: `experiment/resizable-columns`  
Worktree: `/home/mateus/Projects/materialize-resizable-columns`  
Base: `483861b` (master no momento da criação)

## Objetivo

Prototipar um bloco TipTap de **N colunas com gutter arrastável** (como no Notion), e avaliar se ele pode **substituir** o `asideLayout` atual (side + ratio fixos `1-2` / `1-3`).

## Referência

Screen recording local: Notion com duas colunas; cursor `↔` no divisor vertical; larguras mudam ao arrastar; texto reflowa em cada coluna.

## Hipótese

Um único modelo `columnLayout` + `column` + `widths: number[]` (frações que somam 1) cobre:

1. Colunas iguais da diagramação de página (hoje `columnLayout` com grid igual)
2. Seção “lateral + main” (hoje `asideLayout` com ratio discreto)

…sem a dualidade de schemas que complica insert/delete/overflow.

## Fora de escopo neste worktree (por enquanto)

- Remover `asideLayout` do `master` (só validar no experimento)
- Reflow automático de página (já em discussão no master)
- Gesture “arrastar bloco ao lado de outro para criar coluna” (Notion); MVP pode ser insert via menu

## Próximos passos sugeridos

1. Extender attrs de `columnLayout` com `widths`
2. NodeView (Svelte) com handles de resize entre colunas
3. Comando `setColumnWidths` + persistência no JSON TipTap
4. Demo: 2 cols 1:3 e 1:1; comparar UX com `asideLayout`
