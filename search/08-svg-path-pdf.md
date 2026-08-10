# SVG e caminhos vetoriais no PDF — o que sabemos

Nota de pesquisa independente: mapeia **SVG → PDF** no nosso segmento e no stack atual (Materialize + diagramador), para embasar uma feature futura (ícones, ilustrações, diagramas vetoriais) sem implementar nesta onda.

Contexto relacionado: `search/05`, `search/07`.

## Resumo em uma frase

Hoje o PDF do Materialize é **tipografia + caixas + raster**; path SVG arbitrário **não entra** no PDF — só sai como contorno de glifo. Vetor de verdade no PDF é possível e maduro no ecossistema Rust; no nosso motor, falta uma primitiva de path e um ingest.

## O que já temos no stack

### Diagramador (PDF / DisplayList)

Primitivas: `Group`, `Glyphs`, `Rect` (cantos arredondados via cúbicas), `Ellipse`, `Line`, `Image` (PNG/JPEG).

- **Não há** `Path` genérico na display list.
- `ShapeKind` no JSON: só `rect` | `ellipse` | `line`.
- `addImage`: só PNG/JPEG.

Único contato com “SVG path”: **`glyphPath`** — contorno de glifo **exportado** como string `M/L/Q/C/Z` (canvas do material-editor consome com `Path2D`). Não é ingest de ilustração.

### Materialize

- Export: IR → lower → diagramador; imagens = raster.
- Freeform aceita upload `.svg`, mas no editor o hull de wrap **rasteriza no browser**; isso **não vai** para IR/PDF.
- `search/` quase não falava de SVG→PDF antes desta nota (só Miro/`foreignObject` e hull freeform).

## O que “SVG path → PDF” significa

PDF não armazena SVG. Guarda um programa de desenho (`m`/`l`/`c`/`h` + `f`/`S` + transforms). Converter path SVG é: parse → segmentos → operadores PDF, com flip de eixo Y.

Três pipelines comuns:

| Pipeline | Uso típico |
|----------|------------|
| Vetor no PDF (paths / Form XObject) | Ícones, chrome, diagramas simples |
| Raster (SVG → PNG → imagem no PDF) | Filtros, efeitos, previsibilidade |
| Print de browser (Chromium) | Fidelidade CSS; pesado e pouco embutível |

## Como o segmento costuma fazer

- **Canva / Docs / Notion:** export costuma **achatar** muito em bitmap; PDF é “print”, não arte final tipográfica.
- **InDesign / Affinity / PreTeXt–LaTeX:** vetor no PDF; raster só onde há pixels.
- **OpenStax / alguns CMS:** SVG como intermediário, às vezes **PNG no PDF final** (tamanho vs nitidez).

Padrão profissional: **vetor para decoração e diagramação; raster para fotos/efeitos**.

## Bibliotecas relevantes (se um dia formos lá)

| Opção | Papel | Notas |
|-------|-------|--------|
| **usvg + svg2pdf** (Typst) | SVG estático → PDF vetorial | MIT/Apache; há `svg2pdf-wasm`; texto costuma virar outline |
| **resvg** | SVG → bitmap | Bom preview; não resolve vetor no PDF |
| **pdf-lib `drawSvgPath`** | Só string de path no JS | Sem SVG completo |
| Chromium / Batik / librsvg | Alta fidelidade ou batch | Ruim como hot path WASM do diagramador |

Subconjunto **fácil:** path/rect/circle, fill/stroke sólidos, transforms.  
**Difícil:** texto+fontes, CSS rico, filtros, `foreignObject`.

## Oportunidades se tivéssemos path no PDF

1. Ícones/pictogramas didáticos nítidos em qualquer zoom/impressão.
2. Diagramas e formas no editor que sobrevivem à gráfica como geometria (estilo PreTeXt, com UX TipTap).
3. Chrome e decoração vetorial sem “halo” de raster na prova e na folha.
4. Reforço da IR como autoridade visual (prova ≈ PDF).

Riscos: PDF maior com muitos paths; transparências/gradientes em PDF/X; fallback raster para o que não mapeia limpo.

## Caminhos possíveis (complexidade relativa)

Ordenados do mais alinhado ao stack:

1. **`DisplayItem::Path` + emissor PDF** — path genérico (string SVG `d` ou lista de comandos). Reaproveita espírito do `PathSink`/`glyphPath`. Abre ícones e formas arbitrárias.
2. **Integrar usvg/svg2pdf no WASM** — ingest de SVG asset inteiro (ícones/ilustrações estáticas). Dias a ~1–2 semanas se encaixar no writer PDF atual; cuidado com texto outline e tamanho.
3. **Rasterizar no host** (como freeform hull) — barato, já possível; **não** entrega o benefício de impressão vetorial.

## Veredito atual

| Pergunta | Resposta |
|----------|----------|
| Temos SVG → PDF hoje? | **Não** (só path de glifo para fora). |
| É factível no nosso mundo Rust/WASM? | **Sim**, ecossistema maduro. |
| Vale SVG completo no produto? | Feature própria (ícones/diagramas); v1 path-only; raster só para efeitos. |

Próximo passo natural (quando priorizar a feature): spike no **material-editor** com `DisplayItem::Path` mínimo — antes de acoplar usvg no hot path.
