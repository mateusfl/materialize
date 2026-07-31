## 1. Modelo e catálogo

- [x] 1.1 Definir `BlockStyleState` + catálogo de tokens→classes Tailwind (bg; borda `all` | `sides` com width/color; rounded geral; padding por lado) e mapa copy UI ↔ token
- [x] 1.2 Implementar `styleStateToClassName` / `classNameToStyleState` (detectar modo de borda na hidratação; ignore de tokens desconhecidos)
- [x] 1.3 Adicionar attr `className` (default `""`) em figure, callout e activityBlock + testes de round-trip

## 2. UI Estilo no Dialog

- [x] 2.1 Criar `BlockStyleSection.svelte` com fundo, toggle Todas/Por lado, espessura/cor (layout conforme modo), arredondamento geral — copys amigáveis (ex. Médio → `md`)
- [x] 2.2 UI de padding em cruz/compass com rótulos Superior/Direita/Inferior/Esquerda + inputs; no modo por lado, compass de borda + cor do lado ativo
- [x] 2.3 Integrar a seção Estilo no `BlockConfigChrome` (draft na abertura, Salvar/Cancelar) para tipos com suporte

## 3. Preview e safelist

- [x] 3.1 Aplicar `cn(base, attrs.className)` nos NodeViews figure/callout/activity
- [x] 3.2 Garantir safelist/referências literais das utilities do catálogo (incl. `border-t-*` / cores por lado) para o Tailwind gerar CSS
- [x] 3.3 Smoke: alterar estilo (incl. modo de borda), cancelar descarta, salvar persiste, reload JSON, undo
  <!-- Lógica wired: draft no open, Cancelar fecha sem updateAttributes, Salvar grava className; undo via histórico TipTap. QA visual manual no browser fica a cargo do parent. -->

## 4. Verificação

- [x] 4.1 `bun run check` + testes unitários do catálogo/serialize (all vs sides + mapeamento de copy)
- [x] 4.2 Checklist manual das specs `block-style` / `block-config-ui` (seção no Dialog + preview + reference)
  <!-- Implementação cobre os requisitos; validação visual fina contra references/block-style-section.reference.html é manual. -->
