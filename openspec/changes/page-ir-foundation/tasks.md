## 1. Contrato IR (scaffold)

- [x] 1.1 Fechar `IrDocument` v1 em `$lib/ir/types.ts` (páginas, caixas text/image, chrome, diagnostics) e exportar helpers de factory mínimos
- [x] 1.2 Testes unitários do shape (construção válida + discriminated unions) em `$lib/ir/*.test.ts`
- [x] 1.3 Atualizar `src/lib/ir/README.md` com o contrato congelado desta change

## 2. Compile TipTap → IR (MVP)

- [x] 2.1 `compileToIr(doc)` para páginas flow: heading/paragraph + chrome resolvido; fail-closed para tipos fora do MVP
- [x] 2.2 Testes de compile flow (happy path + tipo unsupported nomeado)
- [x] 2.3 Compile freeform mínimo: `freeformBlock` text/image → caixas com rects TipTap; fail-closed se incompleto
- [x] 2.4 Testes de compile freeform + documento misto flow/freeform
- [x] 2.5 Diagnostics de overflow na IR quando o empilhamento flow excede a mancha (sem stretch silencioso fora do media box)

## 3. Lower IR → diagramador + lifecycle WASM

- [x] 3.1 `lowerIrToDiagramador(ir)` → Document JSON consumível pelo WASM (frames a partir das caixas)
- [x] 3.2 Filade/mutex de jobs + `clearResources`/re-fontes por job em `$lib/export`
- [x] 3.3 `exportDocumentPdf` (ou equivalente) via compile → lower → `renderPdf`; erros de imagem distintos de WASM genérico
- [x] 3.4 Teste unitário do lower (fixture IR → Document shape); smoke manual ou script que chama o caminho de produto

## 4. Prova lado a lado

- [x] 4.1 Shell UI: painel/prova com rótulos Edição | Prova no editor
- [x] 4.2 Render da prova a partir da IR (DisplayList canvas e/ou PDF embed) com estados atualizando / desatualizada / erro
- [x] 4.3 Superfície de overflow e fail-closed na prova (aviso acionável)
- [ ] 4.4 Verificar no browser: documento flow simples + um freeform mínimo (pendente verificação manual)

## 5. Fechamento

- [x] 5.1 Botão Export PDF no chrome usando o mesmo pipeline da prova
- [x] 5.2 Conferir manual `/docs/exportacao-pdf` contra o comportamento implementado
- [x] 5.3 `bun run check` + `bun run test:unit` verdes

## 6. Ampliar compile (pós-fundação)

- [x] 6.1 FlowAtom text|image + compile callout / figure / activityBlock / listas
- [x] 6.2 Testes + `compileToIr(demoContent)` sem throw
- [x] 6.3 Verificar prova no browser com demo padrão
- [x] 6.4 Colunas geométricas (`columnLayout` / `asideLayout`) na IR
- [x] 6.5 Cache de imagem por URL no job de prova/export
- [x] 6.6 Chrome pedagógico (fill/border/radius) callout + activity na IR→PDF
