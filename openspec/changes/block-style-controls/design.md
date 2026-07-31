## Context

O contrato `blockConfig` já define grupos `content | style | typography | spacing`, mas `UI_ENABLED_GROUPS` só inclui `content`. Estilos de blocos hoje estão hardcoded nos NodeViews (Tailwind nos wrappers). Autores não controlam aparência; JSON não transporta estilo custom.

Constraints: Svelte 5 + TipTap 3 + Tailwind 4; JSON TipTap como fonte de verdade; PT-BR em specs; código EN; sem deps novas; MVP demonstrável no Dialog existente (`BlockConfigChrome`).

Stakeholders: autor (controles claros); engenharia (whitelist de classes, round-trip); futuro (export HTML/PDF lendo as mesmas classes).

## Goals / Non-Goals

**Goals:**

- Persistência de estilo em attr TipTap como string de classes Tailwind (whitelist)
- Seção Estilo no Dialog com: fundo, borda (modo todas ou por lado), radius geral, padding por lado
- Copys de UI amigáveis em PT-BR; tokens Tailwind só no wire/`className`
- Preview atualiza ao Salvar; Cancelar descarta
- UI de padding e de borda-por-lado com rótulos/posições dos quatro lados

**Non-Goals:**

- Tipografia por bloco; CSS arbitrário; temas globais; todos os blocos estruturais se o MVP focar em figure/callout/activity

## Decisions

### Decision: Attr `className` (string) com classes Tailwind whitelistadas

**Choice:** `attrs.className: string` — espaço-separado, só utilities do catálogo MVP. Default `""`. Ausente na leitura → `""`.

**Alternatives:** (A) `attrs.style: { bg, border, … }` estruturado — mais tipado, mas menos direto para “guardar nomes de classes” e export Tailwind. (B) CSS inline — foge do pedido e do stack.

**Rationale:** Alinha ao pedido do usuário (classes Tailwind no JSON); fácil reaplicar no `class` do wrapper; migrator futuro pode parsear/reescrever a string.

### Decision: Modelo interno tipado + serialize/deserialize para classes

**Choice:** UI edita um objeto `BlockStyleState` com `bg`, `borderMode: 'all' | 'sides'`, campos de borda unificada (`borderWidth`, `borderColor`) **ou** por lado (`borderTop|Right|Bottom|Left` width/color), `rounded`, `paddingTop|Right|Bottom|Left`. `styleStateToClassName` / `classNameToStyleState` fazem o round-trip com o catálogo.

**Rationale:** Controles tipados na UI; wire format permanece string de classes. Modo `all` ↔ utilities `border` / `border-*`; modo `sides` ↔ `border-t-*`, `border-r-*`, etc.

### Decision: Copys amigáveis na UI; tokens no wire

**Choice:** Controles exibem rótulos em PT-BR legíveis (ex.: **Médio**, **Grande**, **Completo**, **Nenhum**; **Todas as bordas** / **Por lado**). O estado interno e o `className` usam tokens Tailwind (`md` → `rounded-md`, `lg` → `rounded-lg`, …).

**Rationale:** Autor não precisa conhecer a nomenclatura do Tailwind; o JSON continua alinhado ao catálogo de utilities.

**Exemplos de mapeamento (UI → token → class):**

| Copy UI | Token | Utility (quando aplicável) |
|---------|-------|----------------------------|
| Nenhum | `none` | (omitido) / sem `rounded-*` |
| Médio | `md` | `rounded-md` |
| Grande | `lg` | `rounded-lg` |
| Completo | `full` | `rounded-full` |
| Todas as bordas | `all` | `border` + `border-{color}` |
| Por lado | `sides` | `border-t-*` / `border-r-*` / … |

### Decision: Catálogo finito de tokens → classes

**Choice:** Mapas estáticos, ex.:

- Fundo: `none` | `stone-50` | `indigo-50` | `green-50` | … → `bg-*`
- Borda (modo `all`): width `0` \| `1` \| `2` \| `4` → `border` / `border-2` / `border-4`; cor → `border-{color}`
- Borda (modo `sides`): width/cor por lado → `border-t` / `border-t-2` / `border-t-{color}` (e equivalentes `r`/`b`/`l`)
- Radius (sempre geral no MVP): `none` | `md` | `lg` | `full` → `rounded-*`
- Padding lado: `0` | `1` | `2` | `3` | `4` | `6` | `8` → `pt-*` / `pr-*` / …

Classes fora do catálogo na leitura: ignoradas (não corrompem o resto). Ao hidratar, presença de utilities por lado implica `borderMode: 'sides'`; utilities unificadas implicam `all`.

### Decision: Seção Estilo no Dialog, não campos genéricos no `BlockConfigForm`

**Choice:** Componente `BlockStyleSection.svelte` (ou `BlockStyleForm`) renderizado na área do Dialog quando o bloco declara suporte a estilo (flag no schema ou lista de node types). Grupo visual “Estilo” separado de “Conteúdo”.

**Alternatives:** Estender `BlockConfigForm` com controls `color`/`padding` — possível depois; MVP prefere UI dedicada (padding cruz + borda por lado).

**Rationale:** Padding/borda por lado e picks de cor pedem layout específico; escape hatch do chrome já permite form extra.

### Decision: Padding UI em cruz / compass; borda com modo todas | por lado

**Choice:**

- **Padding:** quatro inputs em cruz (Superior / Esquerda / Direita / Inferior), como margens da Diagramação.
- **Borda:** toggle **Todas as bordas** vs **Por lado**. Em `all`, um controle de espessura + uma cor. Em `sides`, compass de espessura por lado + seletor de cor para o lado ativo (clique no lado). Arredondamento permanece **geral** (um segmento para os quatro cantos).

**Rationale:** Tailwind já oferece utilities por lado; oferecer o modo cedo evita retrabalho de UI. Radius por canto fica fora do MVP.

**Reference:** mock interativo em [`references/block-style-section.reference.html`](references/block-style-section.reference.html).

### Decision: Escopo MVP de tipos

**Choice:** figure, callout, activityBlock no primeiro ship; asideLayout opcional se o wrapper NodeView já existir (sim). columnLayout resizable fora (gutters conflitam com padding visual).

### Decision: Merge com classes estruturais do NodeView

**Choice:** Wrapper do bloco = classes base do componente + `className` do attr. Base não vai para o JSON; só o override do autor.

**Rationale:** Evita duplicar `my-4 border-indigo-500` no documento; estilo do autor é incremental.

## Risks / Trade-offs

- **[Risk]** Tailwind 4 + classes dinâmicas podem não gerar CSS se não forem detectáveis estaticamente → **Mitigation:** safelist no CSS (`@source` / comentário com todas as utilities do catálogo) ou mapa que referencia classes em string literais no módulo de catálogo
- **[Risk]** Conflito entre classes base do callout (ex. `bg-green-50`) e override do autor → **Mitigation:** documentar ordem `cn(base, className)` com override ganhando; ou strip de utilidades conflitantes no merge (fase 2)
- **[Risk]** String `className` ilegível no JSON → **Mitigation:** aceitável no MVP; serializer tipado na UI
- **[Risk]** Padding no attr vs padding já no componente → **Mitigation:** tokens do autor aplicam-se no mesmo wrapper; valores `0` omitidos da string

## Migration Plan

1. Adicionar attr `className` default `""` nos nodes MVP + parse/render HTML `data-classname` ou class no wrapper conforme padrão TipTap
2. Catálogo + serialize/parse + testes unitários
3. `BlockStyleSection` no Dialog + safelist Tailwind
4. Wire NodeViews para `cn(base, node.attrs.className)`
5. Smoke: alterar estilo, cancelar, salvar, reload JSON, undo

## Open Questions

- Nome final do attr: `className` vs `twClasses` vs `styleClass`?
- Callout: override de fundo deve remover a variante de cor semântica ou empilhar?
- Incluir asideLayout no MVP ou só pedagógicos “caixa”?
