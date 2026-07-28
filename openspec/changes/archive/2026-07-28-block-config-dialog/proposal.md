## Why

O bloco `figure` hoje embute URL, alt e legenda no corpo da página, ocupando altura da mancha e competindo com a prévia da imagem. O `side-thoughts.md` já pedia compactar essa experiência com modal; com shadcn-svelte disponível, dá para extrair um padrão reutilizável de configuração de attrs tipados — primeiro na figura, depois em callout/atividade/etc.

## What Changes

- Remover o formulário inline do NodeView da figura; a página mostra só prévia (imagem + legenda / placeholder)
- Adicionar botão flutuante (ícone de configurações) no canto superior direito do bloco
- Abrir Dialog shadcn com os campos do JSON do bloco (`src`, `alt`, `caption`) e persistir via `updateAttributes`
- Introduzir um padrão de UI reutilizável (shell do botão + Dialog + slot/form por tipo de bloco) para estender a outros nodes sem reinventar o chrome
- Instalar o primitivo `dialog` do shadcn-svelte se ainda não estiver no projeto

## Non-goals

- Migrar callout, activity, page header/footer ou aside para o dialog nesta iteração (só o contrato extensível + figure como primeiro consumidor)
- Upload de arquivo / media library — continua URL manual
- Reescrever o schema TipTap do `figure` (attrs permanecem `src` / `alt` / `caption`)
- Configuração via bubble menu de texto ou drag-handle

## Capabilities

### New Capabilities

- `block-config-ui`: padrão de interface (botão flutuante + Dialog) para editar attrs de blocos TipTap de forma extensível por tipo
- `figure-block`: experiência compacta do bloco figura — preview na página; configuração (URL, alt obrigatório, legenda) no Dialog

### Modified Capabilities

- _(nenhuma — `openspec/specs/` ainda não tem specs canônicas de figure/config)_

## Impact

- **Código:** `FigureView.svelte`, novos componentes em `$lib/components/editor/` (ou `$lib/components/ui/` + wrapper de bloco), possível `bunx shadcn-svelte add dialog`
- **Deps:** primitivo Dialog do shadcn (bits-ui sob o capô) — já alinhado ao stack atual
- **Pesquisa:** `search/03-blocos-pedagogicos-bncc-mvp.md` (figure P0 com `alt` obrigatório + caption); `search/02-tiptap-paginas-blocos-cabecalho.md` (NodeViews atom, acessibilidade de mídia)
- **UX:** menos altura ocupada na mancha A4; configuração sob demanda
