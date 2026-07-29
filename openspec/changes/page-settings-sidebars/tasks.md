## 1. Modelo TipTap e herança

- [x] 1.1 Estender `types.ts` com `TypographyScale` / entradas H1–H4+Body (px + weight) e defaults alinhados ao mock; garantir `marginMm` como fonte de verdade de margens
- [x] 1.2 Persistir `typography` (e `marginMm` override) em `pageDefaults` e attrs opcionais de `page`; normalizar docs legados (`marginPreset` → `marginMm`) na leitura
- [x] 1.3 Centralizar `resolvePageSettings(page, pageDefaults)` (layout/colunas, marginMm, typography, header/footer) e usar no preview/`PageView`

## 2. Painel de diagramação compartilhado

- [x] 2.1 Criar `DiagramacaoPanel.svelte` seguindo `references/diagramacao-panel` (cards de colunas, margens mm em cruz, escala tipográfica)
- [x] 2.2 Comparar visualmente com `diagramacao-panel.png` / `.reference.html` e ajustar espaçamento/estados selecionados
- [x] 2.3 Plugar o painel na sidebar esquerda em modo **global** (`pageDefaults` via comandos TipTap); remover toggle de escopo misturado e selects de preset

## 3. Sidebar direita da página

- [x] 3.1 Criar `PageSettingsSidebar` (`Sidebar.Root side="right"`) com título da página ativa + `DiagramacaoPanel` em modo página + seções Cabeçalho/Rodapé
- [x] 3.2 Integrar no `TipTap.svelte` / shell: estado open + página alvo; coexistir com Drawer JSON
- [x] 3.3 Validar contra `references/page-sidebar.reference.html` (estrutura e seções)

## 4. Gatilhos na página e preview limpo

- [x] 4.1 No `PageView`: botões ícone Settings (abre sidebar da página) e Trash (remove se `childCount > 1`); remover botão textual “Remover página”
- [x] 4.2 Remover inputs inline de header/footer do canvas; renderizar chrome resolvido só como preview
- [x] 4.3 Smoke: editar global vs página; herança; JSON round-trip; `bun run check`
