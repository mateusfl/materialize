# Referências visuais — painel de diagramação

Artefatos estáticos para validação visual durante a implementação OpenSpec (`page-settings-sidebars`).

| Arquivo | Papel |
|---------|-------|
| `diagramacao-panel.png` | Mock de origem (fonte de verdade visual). |
| `diagramacao-panel.reference.html` | Referência HTML interativa para QA visual no momento do *apply*. Abra no navegador e compare com a implementação Svelte. |

## Contexto das sidebars

- **Sidebar esquerda** — defaults globais do material (Colunas, Margens, Escala tipográfica). Escopo implícito: todo o material.
- **Sidebar direita** — overrides por página (mesmas seções + Cabeçalho/Rodapé). Escopo implícito: página atual.

Não há controle “Esta página / Todo o material”: a sidebar em uso define o escopo.

## Uso

1. Abra `diagramacao-panel.reference.html` no navegador.
2. Compare layout, espaçamentos, estados selecionados e rótulos com `diagramacao-panel.png`.
3. Valide a implementação Svelte lado a lado com o HTML de referência.

> Estes arquivos **não são código de produção** — servem apenas como guia visual para revisão.

---

## Sidebar direita (configurações por página)

| Arquivo | Papel |
|---------|-------|
| `page-sidebar.reference.html` | Referência HTML da **sidebar direita** — overrides por página. Inclui mock do chrome (ícones engrenagem/lixeira) e diagramação + Cabeçalho/Rodapé. |

### Uso

1. Abra `page-sidebar.reference.html` no navegador.
2. Compare o painel lateral com a implementação Svelte da sidebar direita.
3. Valide o mock dos gatilhos (engrenagem ativa = sidebar aberta) e os campos de cabeçalho/rodapé com herança do material.
