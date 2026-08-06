---
name: browser-ux-validate
description: >-
  Valida mudanças de UX no browser local via cursor-ide-browser (snapshot,
  clique, CDP/computed styles). Invocação somente manual — não autoaplicar.
  Use when the user explicitly asks to validate UX in the browser, run a visual
  QA pass, or confirm that UI controls (selects, toggles, sidebars) actually
  update the canvas.
disable-model-invocation: true
---

# Browser UX Validate

Validação **evidence-first** de UX no app local com o MCP `cursor-ide-browser`.
Não substituir por “li o código e parece certo”.

## Quando usar

O usuário invocou esta skill explicitamente (ex.: `/browser-ux-validate`) para
confirmar que uma mudança de UI/comportamento funciona de verdade no preview.

## Pré-requisitos

1. App rodando localmente (`bun run dev`). Se não houver servidor, subir em host
   explícito, ex.: `bun run dev -- --host 127.0.0.1 --port 5180`.
2. Descobrir tools com `GetMcpTools` no server `cursor-ide-browser` antes de
   chamar qualquer ferramenta (schemas mudam).
3. Responder em **português brasileiro**.

## Workflow (obrigatório)

```
Progresso:
- [ ] 1. Servidor + URL
- [ ] 2. Navegar / listar abas
- [ ] 3. Lock
- [ ] 4. Snapshot (árvore a11y)
- [ ] 5. Interagir (clique / select / teclado)
- [ ] 6. Assert com CDP (estilo computado / vars / DOM)
- [ ] 7. Relatar evidências + Unlock
```

### 1. Servidor + URL

- Preferir URL já em uso; senão `http://127.0.0.1:5173/` ou a porta que o Vite
  imprimir.
- Não assumir hot-reload suficiente após mudanças grandes de CSS/font — reload
  hard se o assert falhar de forma suspeita.

### 2–3. Navegar e lock

Ordem:

1. `browser_tabs` (`list`) se já existir aba.
2. `browser_navigate` para a URL alvo (omitir `position` se quiser background).
3. `browser_lock` com `action: "lock"` **antes** de interações longas.
4. Só então clicar / digitar / selecionar.

### 4. Snapshot

- `browser_snapshot` é a fonte de verdade da estrutura (refs opacos).
- Preferir `interactive: true` quando só precisa de controles.
- Refs **expiram** a cada novo snapshot — re-snapshot após abrir menus/dialogs.

### 5. Interagir

- `browser_click` / `browser_type` / `browser_fill` / `browser_select_option` /
  `browser_press_key` / `browser_scroll`.
- Selects (bits-ui / shadcn): abrir o trigger → novo snapshot → clicar a
  `option`. Não confiar só em `click()` via DOM sem eventos de ponteiro.
- Se 2–3 cliques falharem no mesmo alvo, parar e inspecionar (screenshot, CDP,
  bounding box) em vez de martelar.

### 6. Assert com CDP (o passo que evita falso positivo)

Usar `browser_cdp` → `Runtime.evaluate` com `returnByValue: true` para medir o
efeito real, não só o label do controle.

Exemplos úteis neste projeto:

```js
(() => {
  const page = document.querySelector(".page-node");
  const p = document.querySelector(".page-node .page-content p");
  const chrome = document.querySelector(".page-node header .page-chrome-text");
  const ns = page && getComputedStyle(page);
  const ps = p && getComputedStyle(p);
  const cs = chrome && getComputedStyle(chrome);
  return {
    bodyFamily: ps?.fontFamily,
    bodyWeight: ps?.fontWeight,
    bodyVar: ns?.getPropertyValue("--page-type-body-weight").trim(),
    headerWeight: cs?.fontWeight,
    headerVar: ns?.getPropertyValue("--page-type-header-weight").trim(),
    trigger: document.querySelector('[aria-label="Corpo peso"]')?.textContent?.trim(),
  };
})()
```

**Regra:** o controle na sidebar mudou **e** o canvas/CSS var/computed style
reflete a mudança. Um sem o outro = bug.

Armadilhas já vistas neste repo:

| Sintoma | Causa típica |
|---------|----------------|
| Select muda, canvas “igual” | Fonte sem eixo de peso (ex. Georgia/`font-serif` 400≈500) |
| Global muda, página não | Override de tipografia na página sombreando `pageDefaults` |
| Código certo, preview velho | NodeView não reage a `pageDefaults` (precisa tick/transação) |

Detalhes tipográficos do Materialize: [reference.md](reference.md).

### 7. Relatar e unlock

Relatório curto:

1. **Cenário** testado (1–2 linhas).
2. **Evidência** (valores before/after: weight, size, aria, etc.).
3. **Veredito**: ok / falhou + causa mais provável.
4. Se falhou: próximo passo concreto (fix + revalidar).

Encerrar com `browser_lock` `action: "unlock"` quando a sessão de automação
terminar (se a ferramenta exigir aprovação do usuário, pedir).

## Anti-padrões

- Declarar “funciona” só porque o Select fechou ou o botão ficou `pressed`.
- Loops intermináveis de click sem evidência nova.
- Usar CDP `Input.*` (bloqueado / foca a UI do Cursor).
- Automatizar login/passkeys ou atravessar captchas.
- Invocar esta skill sozinho — só sob pedido explícito do usuário.

## Escopo

- **Fazer:** validar UX visual/comportamental no preview local.
- **Não fazer:** substituir e2e Playwright do CI; reescrever features sem o
  usuário pedir; commit automático.
