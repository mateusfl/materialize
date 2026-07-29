## Why

Hoje a diagramação mistura escopo página/global num único painel, margens são só presets, tipografia não é configurável, e cabeçalho/rodapé ocupam a própria folha A4 — competindo com a prévia do material. Separar defaults do documento (sidebar esquerda) de overrides por página (sidebar direita), com herança clara e a folha como superfície de resultado, dá flexibilidade ao autor e espaço para estender propriedades depois.

## What Changes

- Introduzir hierarquia de configuração: valores na `page` sobrescrevem; se ausentes, usa `doc.attrs.pageDefaults`
- Sidebar **esquerda** = configurações **globais** do material (diagramação + tipografia), UI alinhada ao mock em `references/`
- Sidebar **direita** (shadcn Sidebar, lado direito) = configurações da **página atual**: mesmas seções de diagramação/tipografia + seções Cabeçalho e Rodapé (campos atuais migrados do `PageView`)
- Abrir a sidebar da página por botão de **configurações** (ícone Settings) no canto superior direito da página; ao lado, **remover página** vira só ícone de lixeira (mesmo padrão visual)
- Substituir margens só-por-preset por controles de **margens em mm** por lado (como no mock); tipografia com escala H1–H4 + Body (tamanho + peso)
- Remover da folha A4 os inputs inline de header/footer (e o botão texto “Remover página”), deixando a página mais próxima de uma visualização do resultado
- Escopo “Esta página / Todo o material” do mock: na prática, implícito pela sidebar ativa (esquerda = global; direita = página); não misturar os dois no mesmo painel

## Non-goals

- Reflow automático / paginação inteligente
- Upload de fontes ou temas tipográficos avançados
- Lista navegável de todas as páginas na sidebar
- Alterar o schema TipTap de blocos pedagógicos (callout, figure, activity)
- Resolver agora a dívida `--page-column-count` vs `columnLayout` estrutural (pode ser follow-up; colunas da UI continuam comandando `setPageLayout` / mancha existente)
- Integração com pretext / testes de medição de texto

## Capabilities

### New Capabilities

- `page-settings-ui`: sidebars dual (global esquerda / página direita), gatilhos na página (Settings + trash), painel de diagramação/tipografia conforme mock visual
- `page-typography`: escala tipográfica persistida (documento e override por página) aplicada ao preview

### Modified Capabilities

- `diagram-layout`: hierarquia pageDefaults ↔ page; margens mm; UI global só na esquerda; remoção do toggle de escopo misturado no painel único
- `document-pages`: header/footer editados na sidebar da página (não no canvas); herança de defaults; página como preview
- `editor-chrome-layout`: segunda Sidebar à direita; chrome do editor acomoda dual sidebars sem conflitar com o Drawer JSON

## Impact

- `types.ts`, `document.ts`, `page.ts`, `pageLayout.ts`, `PageView.svelte`
- `EditorSidebar.svelte`, `PageLayoutSection.svelte`, `TipTap.svelte`
- Possíveis primitivos shadcn (Input number / ToggleGroup) já no projeto; Sidebar já instalada
- Specs principais em `openspec/specs/` (deltas nesta change)
- Referência visual: `references/diagramacao-panel.png` + `diagramacao-panel.reference.html`

## Referências

- Mock UI: `openspec/changes/page-settings-sidebars/references/`
- shadcn Sidebar: https://www.shadcn-svelte.com/docs/components/sidebar
- Specs atuais: `diagram-layout`, `document-pages`, `editor-chrome-layout`
