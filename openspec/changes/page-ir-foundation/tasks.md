## 1. Contrato IR (scaffold)

- [ ] 1.1 Fechar `IrDocument` v1 em `$lib/ir/types.ts` (páginas, caixas text/image, chrome, diagnostics) e exportar helpers de factory mínimos
- [ ] 1.2 Testes unitários do shape (construção válida + discriminated unions) em `$lib/ir/*.test.ts`
- [ ] 1.3 Atualizar `src/lib/ir/README.md` com o contrato congelado desta change

## 2. Compile TipTap → IR (MVP)

- [ ] 2.1 `compileToIr(doc)` para páginas flow: heading/paragraph + chrome resolvido; fail-closed para tipos fora do MVP
- [ ] 2.2 Testes de compile flow (happy path + tipo unsupported nomeado)
- [ ] 2.3 Compile freeform mínimo: `freeformBlock` text/image → caixas com rects TipTap; fail-closed se incompleto
- [ ] 2.4 Testes de compile freeform + documento misto flow/freeform
- [ ] 2.5 Diagnostics de overflow na IR quando o empilhamento flow excede a mancha (sem stretch silencioso fora do media box)

## 3. Lower IR → diagramador + lifecycle WASM

- [ ] 3.1 `lowerIrToDiagramador(ir)` → Document JSON consumível pelo WASM (frames a partir das caixas)
- [ ] 3.2 Filade/mutex de jobs + `clearResources`/re-fontes por job em `$lib/export`
- [ ] 3.3 `exportDocumentPdf` (ou equivalente) via compile → lower → `renderPdf`; erros de imagem distintos de WASM genérico
- [ ] 3.4 Teste unitário do lower (fixture IR → Document shape); smoke manual ou script que chama o caminho de produto

## 4. Prova lado a lado

- [ ] 4.1 Shell UI: painel/prova com rótulos Edição | Prova no editor
- [ ] 4.2 Render da prova a partir da IR (DisplayList canvas e/ou PDF embed) com estados atualizando / desatualizada / erro
- [ ] 4.3 Superfície de overflow e fail-closed na prova (aviso acionável)
- [ ] 4.4 Verificar no browser: documento flow simples + um freeform mínimo

## 5. Fechamento

- [ ] 5.1 Botão Export PDF no chrome usando o mesmo pipeline da prova
- [ ] 5.2 Conferir manual `/docs/exportacao-pdf` contra o comportamento implementado
- [ ] 5.3 `bun run check` + `bun run test:unit` verdes
