# Pesquisas — Materialize

Documentação de pesquisa que fundamenta as decisões de produto e implementação do editor de materiais didáticos.

Para uma leitura orientada a humanos sobre como o sistema funciona hoje, use o **manual técnico** em `/docs` (código em `src/lib/docs/`). As notas abaixo são a trilha de *porquê*; o manual resume a arquitetura em capítulos.

| Arquivo | Tema |
|---------|------|
| `01-estado-da-arte-materiais-didaticos.md` | Mercado, diagramação e fluxos de produção |
| `02-tiptap-paginas-blocos-cabecalho.md` | Padrões técnicos TipTap/ProseMirror |
| `03-blocos-pedagogicos-bncc-mvp.md` | Tipologia de blocos e priorização MVP |
| `04-pretext-canvas-page.md` | Pretext: medição de texto e encaixe na página canvas |
| `05-miro-canvas-dom-edit.md` | Padrão Miro: canvas view ↔ overlay DOM no edit |
| `06-freeform-text-image-pivot.md` | Pivot freeform: objetos texto/imagem (não TipTap aninhado) |
| `07-pdf-export-fidelity.md` | Exportação PDF fiel: TipTap JSON vs motor Rust (`diagramador`) |
| `08-svg-path-pdf.md` | SVG / paths vetoriais no PDF: stack atual, segmento e opções |

Alterações de produto/código correspondentes devem ser rastreadas via OpenSpec (`openspec/changes/`).
