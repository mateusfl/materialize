## Why

Materiais didáticos reais frequentemente intercalam **texto em mancha plena** com um trecho em que uma **coluna curta (aside/box)** fica ao lado de um fluxo principal mais largo (ex.: card de livro + exercícios). O `columnLayout` atual modela só colunas iguais de página inteira (estilo jornal) e não expressa esse padrão de seção parcial — forçar o uso dele distorce full-width acima/abaixo e o reflow col→col.

## What Changes

- Introduzir um **node TipTap de seção** (`asideLayout`) independente do `columnLayout` de página: bloco inserível no miolo, com célula lateral (`aside`) e principal (`main`)
- Persistir **lado** (esquerda/direita) e **proporção** por presets (`1-2`, `1-3`; default `1-3`) pela API de comandos
- Inserção pelo menu de blocos do drag-handle; edição dos filhos com drag-handle nos blocos internos
- Sinalizar overflow com `PageOverflowIndicator`, inclusive nos filhos de `aside`/`main`, sem reflow automático
- Estilo visual do aside alinhado a boxes tipográficos (container distinto), sem misturar com presets de “Diagramação” de mancha

## Non-goals

- Adaptar/estender `columnLayout` para modos assimétricos
- Wrap de texto embaixo da sidebar (float clássico) — v1 usa grid fixo na seção
- Resize de colunas por drag; proporções livres numéricas
- Aside aninhado dentro de `columnLayout` de página (v1: só em conteúdo plano / fora de colunas de mancha, ou documentar restrição clara)
- Reflow jornal interno entre `aside` e `main`
- Controles na chrome para alternar lado ou proporção (a API `setAsideLayout` existe; UI fica para change futura)
- Export PDF fiel / TipTap Pro

## Capabilities

### New Capabilities

- `aside-section`: seção tipográfica com coluna lateral curta + fluxo principal, persistida no JSON TipTap, inserível e editável no editor

### Modified Capabilities

- `diagram-layout`: esclarecer que colunas de **mancha** (`columnLayout`) e seção **aside** são primitives distintas (sem unificar controles na toolbar de Diagramação)

## Impact

- **Código:** nodes `asideLayout` / `aside` / `main`, CSS Grid, comandos, catálogo/menu de blocos, regras de drag-handle e indicador de overflow
- **Specs:** nova `aside-section`; delta em `diagram-layout` (separação de concerns)
- **Pesquisa:** `search/01` (mancha + boxes; alternância texto corrido ↔ boxes ↔ exercícios)
- **Dependências:** nenhuma nova — TipTap custom nodes + CSS grid
- **UX:** item em “Inserir”; não confundir com seletor 1/2/3 colunas da Diagramação
