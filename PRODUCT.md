# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Professores e coordenação escolar (ensino básico EF/EM) que precisam montar materiais didáticos — apostilas, fichas, sequências — com páginas explícitas e boxes semânticos, sem depender de InDesign ou de uma colagem entre Canva, Docs e H5P.

Audiência editorial (editoras / fluxo PNLD) é horizonte de pesquisa, não o usuário primário deste estágio.

## Product Purpose

Materialize é um editor web de materiais didáticos: o autor estrutura conteúdo em páginas A4 first-class, blocos pedagógicos (callouts, figuras, atividades, aside, colunas) e diagramação (margens, colunas, cabeçalho/rodapé).

Sucesso: produzir um material escolar legível e reorganizável no browser, com vocabulário didático reconhecível (BNCC / padrões de boxes brasileiros), sem exigir fluxo gráfico profissional.

## Positioning

No espaço entre ferramentas de design genérico (Canva) e ferramentas de aula/interatividade (Nearpod, H5P): diagramação de “página de livro escolar” com blocos semânticos e paginação explícita, no browser, sobre TipTap.

## Operating Context

- Autoria no editor TipTap embutido na app SvelteKit (`bun run dev`).
- Documento tipado como `doc > page+`, com shell A4 e chrome de página.
- Pesquisa de domínio e decisões de produto em `search/` e mudanças planejadas em `openspec/`.
- Docs/specs de domínio em português brasileiro; código e identificadores em inglês.

## Capabilities and Constraints

**Confirmado no produto atual**

- Páginas A4 com cabeçalho/rodapé editáveis e numeração.
- Blocos: parágrafos, títulos, listas, callouts (variantes pedagógicas), figuras, atividades, aside, colunas (incl. redimensionáveis).
- Diagramação global ou por página; menu de bloco via drag handle; bubble menu de formatação.
- Indicador de overflow (highlight, sem reflow automático).
- Persistência ainda in-memory / painel JSON de inspeção (sem backend de documentos).

**Non-goals explícitos do MVP (preservar até decisão contrária)**

- Paginação tipográfica automática (reflow ao digitar).
- Export PDF/DOCX fiel ou HTML5 PNLD-compliant.
- Exercícios interativos com correção, KaTeX, vídeo embed.
- Colaboração em tempo real.
- Formato PNLD 205×275 mm (MVP fica em A4; PNLD como config futura).

**Em aberto**

- Modelo de monetização, identidade de marca além do nome, e requisitos de acessibilidade formais (WCAG/nível) não foram definidos.

## Brand Commitments

- Nome do produto: **Materialize**.
- Projeto privado; sem marca visual, logo ou voz de marketing vinculantes além do que o código e o README já usam.
- Tom de produto/docs: português brasileiro, técnico-pedagógico.

## Evidence on Hand

- Pesquisa de domínio: `search/` (estado da arte, TipTap, blocos BNCC, canvas/freeform).
- Specs e changes: `openspec/`.
- Conteúdo demo no editor: `src/lib/editor/demoContent.ts` (ex.: frações equivalentes).
- Não há depoimentos, cases, benchmarks ou assets de marketing reais — trabalho futuro não deve fabricá-los.

## Product Principles

1. **Página first-class** — o material se pensa em folhas e chrome, não em scroll infinito genérico.
2. **Semântica pedagógica antes de decoração** — boxes e blocos carregam função didática (glossário, atenção, atividade), não só estilo.
3. **Autor escolar no centro** — priorizar fluxos de professor/coordenação; não prometer fidelidade editorial PNLD enquanto for non-goal.
4. **Escopo honesto** — não inventar export fiel, collab ou interatividade avançada sem mudança explícita de produto.
5. **Evidência local** — decisões novas devem poder apontar para `search/` / `openspec/`, não para claims inventados.
