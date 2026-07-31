# Referências visuais — estilo de bloco

Artefatos estáticos para validação visual durante a implementação OpenSpec (`block-style-controls`).

| Arquivo | Papel |
|---------|-------|
| `block-style-section.reference.html` | Mock do Dialog com **Conteúdo** + **Estilo**: fundo, borda (todas / por lado), arredondamento geral, paddings em cruz. |

## Contexto

- Estilo no mesmo Dialog do `BlockConfigChrome` (não em sidebar).
- **Copys amigáveis na UI** (ex.: Médio, Grande); tokens Tailwind no wire (`md` → `rounded-md`). Ver legenda no HTML e `design.md` / specs.
- Borda: modo **Todas as bordas** (espessura + cor únicas) ou **Por lado** (espessura/cor por lado via utilities `border-t-*` etc.).
- Arredondamento permanece geral no MVP.
- Persistência: `attrs.className` (whitelist).

## Uso

1. Abra `block-style-section.reference.html` no navegador.
2. Alterne “Todas as bordas” / “Por lado”; ajuste paddings e arredondamento.
3. Compare layout e rótulos com a implementação Svelte.

> Estes arquivos **não são código de produção**.
