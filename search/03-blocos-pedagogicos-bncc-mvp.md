# Blocos pedagógicos BNCC — definição MVP do editor TipTap

> **Data:** julho/2026  
> **Contexto:** SvelteKit + TipTap para editor de materiais didáticos K-12  
> **Documentos base:** `01-estado-da-arte-materiais-didaticos.md`, `02-tiptap-paginas-blocos-cabecalho.md`, `00-validacao.md`

---

## 1. Resumo executivo

Materiais didáticos do Ensino Fundamental (EF) no Brasil organizam-se em **unidades temáticas → capítulos → seções pedagógicas**, alinhados à BNCC (áreas do conhecimento, objetos de conhecimento, habilidades). Editoras e o PNLD consolidam padrões visuais recorrentes: texto corrido, boxes semânticos por cor/função, atividades enumeradas, imagens com legenda, cabeçalho de página e numeração.

Para o **MVP do editor**, a taxonomia pedagógica completa (30+ tipos de box) deve ser **unificada em poucos nodes TipTap** com variantes, preservando os rótulos didáticos na UI. Decisões já fechadas:

| Decisão | Escolha MVP |
|---------|-------------|
| Modelo de página | `pageBreak` semântico + shell CSS A4 (sem node `page` container) |
| Boxes pedagógicos | Node único `callout` com `variant` |
| Formato | A4 (~210×297 mm); PNLD 205×275 mm como config futura |
| Paginação | Manual (autor insere `pageBreak`); sem reflow automático |

**Escopo P0:** 9 elementos implementáveis — 4 custom nodes (`pageBreak`, `callout`, `figure`, `activityBlock`), extensão de `doc`, plugin `pageChrome`, e fluxo textual do StarterKit (`paragraph`, `heading`, listas). Isso cobre ~90% das páginas típicas de EF anos iniciais e finais sem exigir H5P, KaTeX ou export PNLD.

---

## 2. Estrutura típica de unidade/capítulo (EF)

### 2.1 Macroestrutura (livro → unidade → capítulo)

A BNCC organiza o EF em **áreas do conhecimento** → **componentes curriculares** → **unidades temáticas** → **objetos de conhecimento** → **habilidades** (códigos alfanuméricos). O material didático traduz essa estrutura em narrativa editorial:

```
Coleção
└── Volume (ano/série)
    └── Unidade temática          ← H1; abertura motivacional
        └── Capítulo              ← H2; progressão de um tema
            └── Seção             ← H3/H4; momento pedagógico
                └── Blocos        ← texto, boxes, atividades, mídia
```

Fontes: [BNCC — estrutura EF (MEC)](https://basenacionalcomum.mec.gov.br/images/implementacao/1._Material_complementar_para_a_reelabora%C3%A7%C3%A3o_dos_curr%C3%ADculos.pdf); [Glossário Digital BNCC](http://glossario-digital-bncc-00-c8118adcf4fcd.webflow.io/estrutura-bncc)

### 2.2 Seções recorrentes — Anos Iniciais (1º–5º ano)

| Momento pedagógico | Nomes típicos (editoras) | Função | Bloco MVP correspondente |
|--------------------|--------------------------|--------|--------------------------|
| Abertura de unidade | "Para começar", "Vamos lá?", vinheta ilustrada | Motivação, ativação de conhecimentos prévios | `heading` H1 + `paragraph` + `figure` |
| Leitura base | "Texto em estudo", "Leia com atenção" | Desenvolvimento de leitura; gênero textual | `paragraph` / `heading` H3 |
| Sistematização | "Conceituação", "Anota aí" | Fixar conceito após exploração | `callout` variant=`conceituacao` |
| Vocabulário | "Palavras novas", "Glossário" | Léxico contextualizado | `callout` variant=`glossario` |
| Prática guiada | "Vamos praticar", "Agora é com você" | Exercícios com scaffolding | `activityBlock` |
| Alerta | "Atenção!", "Cuidado" | Prevenir erros comuns | `callout` variant=`atencao` |
| Fechamento | "Para levar", "Ideias em construção" | Síntese da aula | `callout` variant=`conceituacao` ou `dica` |

Anos iniciais privilegiam **coluna única**, fonte maior, mais ilustrações e boxes curtos. Atividades costumam ser **orais/coletivas** com espaço de resposta curto.

### 2.3 Seções recorrentes — Anos Finais (6º–9º ano)

| Momento pedagógico | Nomes típicos | Função | Bloco MVP |
|--------------------|---------------|--------|-----------|
| Objetivos / competências | "Nesta unidade você vai", parâmetros BNCC | Transparência curricular | `callout` variant=`objetivo` |
| Texto de estudo | Leitura de gênero (reportagem, artigo, crônica) | Práticas de linguagem / conteúdo conceitual | `paragraph` + `heading` |
| Aprofundamento | "Saiba mais", "Curiosidade" | Expansão motivacional | `callout` variant=`dica` (P1 na UI) |
| Atividades integradas | "Retomando", "Leitura e escrita em História", "Você cidadão" | Fixação + interdisciplinaridade | `activityBlock` com `sectionLabel` |
| Avaliação | "Autoavaliação", "Teste seus conhecimentos" | Verificação formativa | `activityBlock` (P1: tipo `multipla_escolha`) |
| Experimentação | "Na prática", "Experimente" | Metodologias ativas | `activityBlock` variant=`pratica` (P1) |

Anos finais aumentam densidade textual, referências cruzadas ("veja p. 42") e atividades com **subitens hierárquicos** (`1.` → `a)` → `▪`).

### 2.4 Ciclo de aprendizagem (padrão editorial)

Editoras mapeiam seções a um ciclo recorrente, independente da disciplina:

```mermaid
flowchart LR
    A[Descoberta / Motivação] --> B[Exploração / Leitura]
    B --> C[Sistematização]
    C --> D[Prática / Aplicação]
    D --> E[Avaliação / Síntese]
```

No MVP, o ciclo **não é um node** — é metadado opcional (`learningPhase`) em `heading` ou `callout` (P2). A UI pode exibir vinhetas visuais na fase 2.

### 2.5 Diferenças EF × EM (nota para roadmap)

O Ensino Médio reutiliza a mesma taxonomia de boxes, mas com **coluna dupla** em alguns trechos, maior volume de citações e fórmulas. Fórmulas (KaTeX) e citações longas ficam fora do MVP.

---

## 3. Tipologia de blocos

### 3.1 Conteúdo expositivo

Blocos de **fluxo contínuo** — o autor digita como em um documento, sem inserção via slash menu obrigatória.

| Bloco | Descrição | Implementação MVP |
|-------|-----------|-------------------|
| **Parágrafo** | Texto corrido; veículo principal de exposição | StarterKit `paragraph` |
| **Título** | Hierarquia H1 (unidade) → H4 (subseção) | StarterKit `heading` levels 1–4 |
| **Lista** | Passos, características, enumeração | StarterKit `bulletList`, `orderedList` |
| **Imagem com legenda** | Suporte visual + texto acessível | Custom node `figure` |
| **Citação / texto de leitura** | Gênero textual destacado com fonte | StarterKit `blockquote` (P1) |

### 3.2 Apoio cognitivo (callouts unificados)

Todos os boxes pedagógicos do aluno convergem no node **`callout`** com atributo `variant`. A UI exibe rótulo, cor e ícone por variante; o schema persiste apenas `variant` + `title` opcional.

| `variant` | Rótulo UI | Função pedagógica | Cor sugerida |
|-----------|-----------|-------------------|--------------|
| `objetivo` | Objetivos de aprendizagem | Competências/habilidades BNCC da seção | Azul |
| `conceituacao` | Conceituação | Sistematização de conceito | Verde |
| `glossario` | Glossário / Vocabulário | Definição de termos | Roxo |
| `atencao` | Atenção | Alertas e cuidados | Amarelo/laranja |
| `dica` | Dica | Scaffolding, orientação breve | Ciano |
| `sintese` | Síntese / Para lembrar | Fechamento de seção | Verde escuro |

**P1 (variantes adicionais na UI, mesmo node):** `curiosidade`, `leitura_indicada`, `biografia`, `professor` (manual do professor).

**Estrutura interna:** `callout` com `content: 'block+'` (corpo editável no editor), **não** `atom: true` com `body` string — conforme ressalva em `00-validacao.md`.

### 3.3 Atividade / avaliação

| Bloco | Descrição | MVP |
|-------|-----------|-----|
| **Atividade composta** | Enunciado + itens numerados + espaço de resposta | `activityBlock` |
| Questão aberta | Item com linhas ou área de resposta | Sub-item `type: 'open'` |
| Múltipla escolha | Enunciado + alternativas a–e | Sub-item `type: 'multiple_choice'` (P1) |
| Completar / lacunas | Frase com espaços em branco | Sub-item `type: 'fill_blank'` (P1) |
| Atividade prática | Instruções de experimento/mão na massa | `activityBlock` attrs `modality: 'pratica'` (P1) |

No MVP, `activityBlock` suporta **enunciado rico + lista de itens abertos** (`1.`, `2.`, …). Correção automática e interatividade H5P ficam fora do escopo.

### 3.4 Metadados de página

| Elemento | Descrição | Implementação MVP |
|----------|-----------|-------------------|
| **Cabeçalho** | Disciplina, série, unidade, capítulo | `pageBreak.attrs.header` + `doc.attrs.pageDefaults` |
| **Rodapé** | Texto institucional, aviso de reprodução | `pageBreak.attrs.footer` + defaults |
| **Numeração** | Número sequencial de página | Calculado em runtime pelo plugin `pageChrome` |
| **Tipo de material** | Aluno vs. professor | `doc.attrs.audience: 'student' \| 'teacher'` (P1) |

### 3.5 Navegação

| Bloco | Descrição | Implementação MVP |
|-------|-----------|-------------------|
| **Quebra de página** | Inicia nova seção visual + novo cabeçalho | `pageBreak` (atom) |
| **Início de unidade** | Convenção: `heading` H1 após `pageBreak` com header de unidade | Composição de blocos, sem node extra |
| **Início de capítulo** | Convenção: `heading` H2 | Idem |

---

## 4. Matriz MVP

| Nome | Prioridade | Campos / atributos | Notas TipTap |
|------|------------|-------------------|--------------|
| **Document** (`doc` extend) | P0 | `pageDefaults: { format, marginMm, header, footer }`, `version` | `Extension.create` estendendo Document; attrs no root JSON |
| **Paragraph** | P0 | — (inline marks: bold, italic, link) | StarterKit; fluxo contínuo |
| **Heading** | P0 | `level: 1–4` | StarterKit; H1=unidade, H2=capítulo, H3/H4=seção |
| **Listas** | P0 | `ordered` / `bullet` | StarterKit; itens de atividade usam `activityBlock` |
| **Callout** | P0 | `variant`, `title?` | Custom node; `group: 'block'`; `content: 'block+'`; `SvelteNodeViewRenderer`; variantes P0: `objetivo`, `conceituacao`, `glossario`, `atencao`, `dica` |
| **Figure** | P0 | `src`, `alt` (obrigatório), `caption?`, `width?` | Custom node; `atom: true` ou block com caption editável; validar URL/upload futuro |
| **ActivityBlock** | P0 | `title?`, `instructions` (block+), `items: [{ id, label, type: 'open', lines?: number }]` | Custom node; corpo do enunciado editável; itens como attrs JSON ou child nodes (preferir attrs no MVP) |
| **PageBreak** | P0 | `header?: PageHeaderAttrs`, `footer?: PageHeaderAttrs` | Custom atom; `insertPageBreak` command; NodeView com divisor visual + preview do header |
| **PageChrome** | P0 | Lê `pageDefaults` + attrs do `pageBreak` anterior | ProseMirror plugin de decoração ou wrapper CSS; numeração `{page}` calculada, não persistida |
| **Blockquote** (texto de leitura) | P1 | `source?` | StarterKit extend ou custom; gêneros textuais LP |
| **Callout** variantes extras | P1 | `curiosidade`, `sintese`, `leitura_indicada`, `professor` | Mesmo node; só expandir enum + estilos |
| **ActivityBlock** subtipos | P1 | `type: 'multiple_choice'`, `fill_blank`, `modality: 'pratica'` | Estender attrs de items |
| **MediaEmbed** (vídeo/áudio) | P1 | `provider`, `url`, `caption` | Custom atom; QR no impresso (fase 2) |
| **Table** | P1 | rows/cols | StarterKit Table ou `@tiptap/extension-table` |
| **HorizontalRule** | P1 | — | Separador visual entre seções |
| **SlashCommands** | P1 | — | Extension para inserir blocos via `/` |
| **DragHandle** | P2 | — | Reordenar blocos atômicos |
| **LearningPhase** vinheta | P2 | `phase: 'descoberta' \| 'sistematizacao' \| ...` | Attr em heading ou callout |
| **Formula** (KaTeX) | P2 | LaTeX string | `@tiptap/extension-mathematics` |
| **Infográfico / carrossel** | P2 | — | PNLD Digital; fora do MVP |

### 4.1 Mapeamento pedagógico → técnico (referência rápida)

| Necessidade do autor | Node TipTap |
|---------------------|-------------|
| "Quero um box de conceituação" | Inserir `callout` → variant `conceituacao` |
| "Quero glossário" | `callout` → variant `glossario` |
| "Nova página com cabeçalho da Unidade 3" | Inserir `pageBreak` → editar `header.left` |
| "Exercícios numerados" | Inserir `activityBlock` → adicionar itens |
| "Foto com legenda" | Inserir `figure` → `alt` + `caption` |

---

## 5. Lista P0 fechada (implementar agora)

**9 elementos** — dentro do limite de 8–10, alinhados às decisões de `pageBreak` + callout unificado + A4:

| # | Elemento | Tipo | Justificativa |
|---|----------|------|---------------|
| 1 | **`doc` (extend)** | Extension | `pageDefaults` (formato A4, margens, header/footer padrão) |
| 2 | **`paragraph` + marks** | StarterKit | Texto corrido — ~60% do miolo |
| 3 | **`heading` (H1–H4)** | StarterKit | Hierarquia unidade → capítulo → seção |
| 4 | **`callout`** | Custom node | Unifica conceituação, glossário, atenção, dica, objetivo |
| 5 | **`figure`** | Custom node | Imagem com legenda e alt-text (acessibilidade) |
| 6 | **`activityBlock`** | Custom node | Atividades com enunciado + itens abertos numerados |
| 7 | **`pageBreak`** | Custom node | Quebra de página + attrs de cabeçalho por seção |
| 8 | **`pageChrome`** | Plugin / CSS | Shell A4, renderização de header/footer, numeração |
| 9 | **Listas** (`bulletList`, `orderedList`) | StarterKit | Enumeração em texto e passos de procedimento |

### 5.1 Fora do P0 (explícito)

- `mediaEmbed` (vídeo) — P1; imagem coberta por `figure`
- Paginação automática / reflow — fase 2
- Múltipla escolha interativa — P1
- Export PDF fiel / HTML5 PNLD — fase 2+
- Node `page` container — **rejeitado** (decisão `02` + `00-validacao`)

### 5.2 Ordem de implementação sugerida

```
1. doc extend + StarterKit (heading, paragraph, lists)
2. callout (variant + NodeView Svelte)
3. figure
4. pageBreak + pageDefaults
5. pageChrome (shell A4 + header/footer)
6. activityBlock
```

---

## 6. Critérios de aceitação do MVP (testáveis)

### 6.1 Estrutura e persistência

- [ ] **CA-01:** O documento serializa para JSON TipTap com `doc.attrs.pageDefaults` e `doc.attrs.version`.
- [ ] **CA-02:** Ao recarregar, todo o conteúdo (texto, callouts, figures, activities, pageBreaks) é restaurado sem perda de attrs.
- [ ] **CA-03:** O schema rejeita `callout` sem `variant` válido (`objetivo` | `conceituacao` | `glossario` | `atencao` | `dica`).

### 6.2 Fluxo editorial (conteúdo expositivo)

- [ ] **CA-04:** O autor digita parágrafos contínuos com negrito/itálico sem precisar inserir blocos especiais.
- [ ] **CA-05:** Headings H1–H4 são inseríveis e renderizam hierarquia visual distinta.
- [ ] **CA-06:** Listas ordenadas e com marcadores funcionam dentro de parágrafos e callouts.

### 6.3 Callouts

- [ ] **CA-07:** Inserir callout via UI (toolbar ou menu) permite escolher variant; o rótulo e a cor mudam conforme a variant.
- [ ] **CA-08:** O corpo do callout é editável inline (texto, listas, negrito) — não é campo de texto único read-only.
- [ ] **CA-09:** Callout `glossario` aceita termo em negrito + definição no mesmo bloco.

### 6.4 Figura

- [ ] **CA-10:** Inserir `figure` exige `alt` não vazio (validação na UI).
- [ ] **CA-11:** Legenda (`caption`) é opcional e editável abaixo da imagem.
- [ ] **CA-12:** Imagem com URL válida renderiza no preview; URL inválida exibe estado de erro.

### 6.5 Atividade

- [ ] **CA-13:** `activityBlock` permite enunciado rico + adicionar/remover/reordenar itens numerados.
- [ ] **CA-14:** Cada item do tipo `open` exibe área de resposta visual (linhas ou caixa) no preview.
- [ ] **CA-15:** Numeração dos itens é automática (`1.`, `2.`, …) e se atualiza ao reordenar.

### 6.6 Páginas e cabeçalho

- [ ] **CA-16:** Inserir `pageBreak` cria divisor visual e inicia nova "página" no shell A4.
- [ ] **CA-17:** O `pageBreak` permite editar `header.left`, `header.center`, `header.right` e `showPageNumber`.
- [ ] **CA-18:** Seções sem `pageBreak` herdam `doc.attrs.pageDefaults.header`.
- [ ] **CA-19:** A numeração de página é sequencial (1, 2, 3…) calculada em runtime; não é armazenada no JSON.
- [ ] **CA-20:** O preview exibe formato A4 (~210 mm de largura) com margens configuráveis e gap entre páginas.

### 6.7 Caso de uso integrado (smoke test)

- [ ] **CA-21:** Montar em ≤15 min, sem código, uma página de EF com: H2 de capítulo, 2 parágrafos, 1 callout `conceituacao`, 1 `figure`, 1 `activityBlock` com 3 itens, 1 `pageBreak` com cabeçalho customizado — e exportar JSON válido.

### 6.8 Acessibilidade mínima

- [ ] **CA-22:** Callouts têm `role="note"` ou equivalente e `aria-label` derivado do variant.
- [ ] **CA-23:** Figures têm `alt` renderizado no HTML de export.

### 6.9 Non-goals confirmados (não testar no MVP)

- Reflow automático ao digitar
- Export PDF com fidelidade tipográfica
- Correção automática de exercícios
- Colaboração em tempo real

---

## 7. Fontes

### BNCC e currículo

- [BNCC — documento completo (MEC)](http://basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_Site.pdf)
- [BNCC — Material complementar para reelaboração de currículos (MEC)](https://basenacionalcomum.mec.gov.br/images/implementacao/1._Material_complementar_para_a_reelabora%C3%A7%C3%A3o_dos_curr%C3%ADculos.pdf)
- [BNCC — Estrutura Educação Infantil e Ensino Fundamental (Fiocruz/EPSJV)](https://www.epsjv.fiocruz.br/sites/default/files/documentos/pagina/2_bncc_estrutura_edinfant_ensfund_27.11.17_1.pdf)
- [Glossário Digital BNCC — Estrutura](http://glossario-digital-bncc-00-c8118adcf4fcd.webflow.io/estrutura-bncc)

### Padrões editoriais e PNLD

- [Guia de Padrões Editoriais — Casa Vera Cruz (PDF)](http://site.veracruz.edu.br/doc/casaveracruz/guia_de_didaticos_2ed_2019.pdf)
- [PNLD — Estrutura Editorial Obras Impressas (FNDE)](https://www.gov.br/fnde/pt-br/acesso-a-informacao/acoes-e-programas/programas/programas-do-livro/consultas-editais/editais/pnld-anos-iniciais-2027-2030/anexo-02-2013-estrutura-editorial-das-obras-didaticas-impressas_final.pdf)
- [PNLD Digital — Especificações Técnicas HTML5 (FNDE)](https://www.gov.br/fnde/pt-br/acesso-a-informacao/acoes-e-programas/programas/programas-do-livro/consultas-editais/editais/pnld-anos-iniciais-2027-2030/anexo-03-especificacoes-tecnicas-da-obra-digital-versao-final.pdf)
- [Guia PNLD 2017 — Língua Portuguesa (FNDE)](https://www.fnde.gov.br/phocadownload/programas/Livro_Didatico_PNLD/Guias/PNLD_2017/pnld_2017_lingua-portuguesa.pdf)

### Estrutura de livros didáticos (pesquisa acadêmica)

- [Gêneros da mídia impressa em LD — 3º e 4º ciclos EF (Unicamp, 2002)](https://doi.org/10.47749/t/unicamp.2002.274049)
- [História e BNCC — análise comparativa de livros didáticos (SciELO)](http://educa.fcc.org.br/scielo.php?pid=S1982-03052019000200109&script=sci_arttext)
- [Análise de estrutura de LD de História — UFPA (BDM)](https://bdm.ufpa.br/bitstreams/171f3cae-e143-4df6-92da-659bac877cdd/download)

### Projeto local

- `search/01-estado-da-arte-materiais-didaticos.md` — taxonomia de boxes e gaps de mercado
- `search/02-tiptap-paginas-blocos-cabecalho.md` — arquitetura TipTap e modelo de dados
- `search/00-validacao.md` — decisões aceitas e ressalvas de implementação

---

## Apêndice A — Exemplo de documento MVP (JSON reduzido)

```json
{
  "type": "doc",
  "attrs": {
    "version": 1,
    "pageDefaults": {
      "format": "A4",
      "marginMm": { "top": 20, "right": 20, "bottom": 20, "left": 20 },
      "header": { "left": "Matemática · 6º ano", "right": "{page}", "showPageNumber": true },
      "footer": { "center": "Material do aluno" }
    }
  },
  "content": [
    { "type": "heading", "attrs": { "level": 2 }, "content": [{ "type": "text", "text": "Frações equivalentes" }] },
    { "type": "paragraph", "content": [{ "type": "text", "text": "Duas frações representam a mesma quantidade quando..." }] },
    {
      "type": "callout",
      "attrs": { "variant": "conceituacao", "title": "Conceituação" },
      "content": [
        { "type": "paragraph", "content": [
          { "type": "text", "text": "Frações equivalentes", "marks": [{ "type": "bold" }] },
          { "type": "text", "text": " são aquelas que representam a mesma parte do inteiro." }
        ]}
      ]
    },
    {
      "type": "figure",
      "attrs": { "src": "/uploads/fracoes.png", "alt": "Retângulo dividido em oitavos e quartos equivalentes", "caption": "Figura 1 — Frações equivalentes" }
    },
    {
      "type": "activityBlock",
      "attrs": {
        "title": "Agora é com você",
        "items": [
          { "id": "1", "type": "open", "label": "Escreva duas frações equivalentes a 1/2.", "lines": 2 },
          { "id": "2", "type": "open", "label": "Desenhe um modelo de área para 3/4.", "lines": 4 }
        ]
      },
      "content": [
        { "type": "paragraph", "content": [{ "type": "text", "text": "Resolva no caderno:" }] }
      ]
    },
    {
      "type": "pageBreak",
      "attrs": {
        "header": { "left": "Unidade 3 — Números racionais", "right": "Matemática · 6º ano", "showPageNumber": true }
      }
    },
    { "type": "heading", "attrs": { "level": 3 }, "content": [{ "type": "text", "text": "Exercícios complementares" }] }
  ]
}
```

## Apêndice B — Variantes de callout × prioridade de UI

| Variant | P0 (toolbar) | P1 (menu expandido) |
|---------|:------------:|:-------------------:|
| `objetivo` | ✅ | |
| `conceituacao` | ✅ | |
| `glossario` | ✅ | |
| `atencao` | ✅ | |
| `dica` | ✅ | |
| `sintese` | | ✅ |
| `curiosidade` | | ✅ |
| `leitura_indicada` | | ✅ |
| `professor` | | ✅ |
