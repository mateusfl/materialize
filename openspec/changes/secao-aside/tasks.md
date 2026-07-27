## 1. Schema TipTap

- [x] 1.1 Criar nodes `AsideLayout`, `Aside` e `Main` (`side`, `ratio`, content `aside`+`main` / `block+`) com parse/render `data-type`
- [x] 1.2 Registrar extensões em `createExtensions` e validar insert/getJSON no browser (defaults `left` / `1-2`)

## 2. Visual e CSS

- [x] 2.1 Estilizar grid assimétrico + visual de box no aside (`layout.css` / classes do node); alturas naturais sem wrap
- [x] 2.2 Verificar presets `1-2` e `1-3` e lado `left`/`right` no preview A4

## 3. Comandos e toolbar

- [x] 3.1 Implementar `insertAsideLayout` e, se couber no chunk, `setAsideLayout` (side/ratio)
- [x] 3.2 Expor “Seção com lateral” em Inserir (rótulo distinto da Diagramação); testar undo da inserção

## 4. Drag-handle e reflow

- [x] 4.1 Skip `asideLayout` nas regras nested do drag-handle; delete do último filho nas células → parágrafo vazio
- [x] 4.2 Garantir reflow atômico (seção inteira move; sem split aside/main); testar overflow no browser

## 5. Demo e verificação

- [x] 5.1 Incluir exemplo no `demoContent` (full-width + seção aside + main com atividade) e round-trip JSON
- [x] 5.2 Smoke: Diagramação 1/2/3 não cria/altera `asideLayout`; insert aside não muda `page.layout.columns`
