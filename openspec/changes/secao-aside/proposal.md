## Why

Materiais didáticos reais frequentemente intercalam **texto em mancha plena** com um trecho em que uma **coluna curta (aside/box)** fica ao lado de um fluxo principal mais largo (ex.: card de livro + exercícios). O `columnLayout` atual modela só colunas iguais de página inteira (estilo jornal) e não expressa esse padrão de seção parcial — forçar o uso dele distorce full-width acima/abaixo e o reflow col→col.

## What Changes

- Introduzir um **node TipTap de seção** (`asideLayout`) independente do `columnLayout` de página: bloco inserível no miolo, com célula lateral (`aside`) e principal (`main`)
- Permitir **lado** (esquerda/direita) e **proporção** por presets (ex.: 1:2, 1:3)
- Inserção via toolbar/menu de blocos; edição dos filhos com drag-handle nos blocos internos
- Tratar a seção como **bloco atômico no reflow** de página (não fazer overflow interno col→col no v1)
- Estilo visual do aside alinhado a boxes tipográficos (container distinto), sem misturar com presets de “Diagramação” de mancha

## Non-goals

- Adaptar/estender `columnLayout` para modos assimétricos
- Wrap de texto embaixo da sidebar (float clássico) — v1 usa grid fixo na seção
- Resize de colunas por drag; proporções livres numéricas
- Aside aninhado dentro de `columnLayout` de página (v1: só em conteúdo plano / fora de colunas de mancha, ou documentar restrição clara)
- Reflow jornal interno entre `aside` e `main`
- Export PDF fiel / TipTap Pro

## Capabilities

### New Capabilities

- `aside-section`: seção tipográfica com coluna lateral curta + fluxo principal, persistida no JSON TipTap, inserível e editável no editor

### Modified Capabilities

- `diagram-layout`: esclarecer que colunas de **mancha** (`columnLayout`) e seção **aside** são primitives distintas (sem unificar controles na toolbar de Diagramação)

## Impact

- **Código:** novos nodes (`asideLayout` / `aside` / `main` ou equivalente), CSS, comando de insert, toolbar/inserir bloco, regras de drag-handle e reflow
- **Specs:** nova `aside-section`; delta em `diagram-layout` (separação de concerns)
- **Pesquisa:** `search/01` (mancha + boxes; alternância texto corrido ↔ boxes ↔ exercícios)
- **Dependências:** nenhuma nova — TipTap custom nodes + CSS grid
- **UX:** item em “Inserir”; não confundir com seletor 1/2/3 colunas da Diagramação
