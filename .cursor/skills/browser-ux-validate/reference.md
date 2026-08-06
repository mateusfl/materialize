# Materialize — referência para validação no browser

Complemento de [SKILL.md](SKILL.md). Ler só quando o cenário envolver tipografia,
diagramação ou sidebars do editor.

## Superfícies relevantes

| Área | Onde | O que validar |
|------|------|----------------|
| Diagramação documento | Sidebar esquerda → Diagramação | Colunas, margens, escala tipográfica global (`pageDefaults`) |
| Configurações da página | Botão engrenagem / sidebar direita | Overrides por página + cabeçalho/rodapé texto |
| Canvas | `.page-node` | CSS vars `--page-type-*-size/weight`, chrome header/footer |

## Controles tipográficos (UI)

- Headings H1–H4: toggle Bold (`aria-label` tipo `H2 negrito`); on = `bold` /
  off = `regular`; ativo usa primary (Barro Didático).
- Corpo / Cabeçalho / Rodapé: Select Regular \| Médio
  (`aria-label` tipo `Corpo peso`, `Cabeçalho peso`, `Rodapé peso`).
- Pesos CSS esperados: `regular` → `400`, `medium` → `500`, `bold` → `700`.

## Pipeline de dados

1. Painel chama `setPageTypography` (scope `global` ou `page`).
2. TipTap atualiza `doc.attrs.pageDefaults` e/ou `page.attrs.typography`.
3. `PageView` resolve via `resolvePageChrome` → style inline com CSS vars no
   `.page-node`.
4. `layout.css` aplica vars em `.page-content`, `p`, headings e
   `.page-chrome-text`.

Família tipográfica do preview deve ser **Roboto Variable** (`--font-sans` /
`font-sans`). Serif legado esconde diferença 400 vs 500.

## Asserts CDP prontos

### Tipografia da página

```js
(() => {
  const page = document.querySelector(".page-node");
  const ns = getComputedStyle(page);
  const levels = ["h1", "h2", "h3", "h4", "body", "header", "footer"];
  const vars = Object.fromEntries(
    levels.flatMap((l) => [
      [l + "Size", ns.getPropertyValue(`--page-type-${l}-size`).trim()],
      [l + "Weight", ns.getPropertyValue(`--page-type-${l}-weight`).trim()],
    ]),
  );
  const p = document.querySelector(".page-node .page-content p");
  const header = document.querySelector(".page-node header .page-chrome-text");
  const footer = document.querySelector(".page-node footer .page-chrome-text");
  return {
    vars,
    body: p && {
      family: getComputedStyle(p).fontFamily,
      weight: getComputedStyle(p).fontWeight,
      size: getComputedStyle(p).fontSize,
    },
    header: header && {
      family: getComputedStyle(header).fontFamily,
      weight: getComputedStyle(header).fontWeight,
    },
    footer: footer && {
      family: getComputedStyle(footer).fontFamily,
      weight: getComputedStyle(footer).fontWeight,
    },
  };
})()
```

### Labels dos selects (sidebar)

```js
[...document.querySelectorAll('[aria-label$=" peso"]')].map((el) => ({
  label: el.getAttribute("aria-label"),
  text: el.textContent?.trim(),
  expanded: el.getAttribute("aria-expanded"),
}))
```

## Roteiros sugeridos

### A — Peso do corpo (global)

1. Abrir Diagramação do documento.
2. Snapshot → abrir `Corpo peso` → escolher `Médio`.
3. CDP: `--page-type-body-weight` e `fontWeight` do `p` = `500`.
4. Família contém `Roboto`.

### B — Cabeçalho e rodapé

1. Mesmo painel: `Cabeçalho peso` / `Rodapé peso` → `Médio`.
2. CDP no `.page-chrome-text` de `header` / `footer` = `500`.

### C — Toggle de heading

1. `H2 negrito` de `released` → `pressed` (ou o inverso).
2. CDP: `--page-type-h2-weight` alterna `400` ↔ `700`.

### D — Override de página vs global

1. Mudar peso na sidebar da **página**.
2. Confirmar vars naquela `.page-node`.
3. Mudar o mesmo nível no **documento**; se a página tinha tipografia
   completa em attrs, o override pode sombrear o global — reportar se o
   preview da página não acompanhar.

## Dev server

```bash
bun run dev -- --host 127.0.0.1 --port 5180
```

URL típica: `http://127.0.0.1:5180/`
