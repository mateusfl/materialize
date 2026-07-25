# Estado da Arte: Edição, Diagramação e Produção de Materiais Didáticos K-12

> Pesquisa de produto/educação — março de 2026  
> Contexto: repositório SvelteKit + TipTap para explorar um editor geral de materiais didáticos escolares.

---

## 1. Resumo executivo

A indústria de materiais didáticos K-12 opera em dois regimes complementares: **produção editorial profissional** (editoras, PNLD) e **produção escolar** (professores, coordenadores, plataformas EdTech). No Brasil, o mercado é altamente concentrado — FTD, Ática/Scipione/Saraiva (Cogna), Moderna (Santillana) e outras dezenas de editoras disputam ciclos do PNLD que movimentam bilhões de reais por ano — e o fluxo editorial profissional ainda é dominado por **Word → InDesign → PDF**, com crescente exigência de versões digitais em **HTML5/EPUB** com objetos interativos.

Para professores e escolas, o cenário é fragmentado: **Canva for Education**, **Google Docs/Slides**, **Genially**, **Book Creator**, **Nearpod/LessonUp** e **H5P** cobrem necessidades distintas (design visual, aula ao vivo, interatividade), mas nenhuma ferramenta unifica **diagramação de livro escolar** (páginas, cabeçalhos, boxes tipográficos, numeração) com **edição web colaborativa** e **exportação multi-formato**.

O padrão de diagramação escolar brasileiro é bem definido em manuais editoriais (ex.: Casa Vera Cruz, FNDE/PNLD): unidades → capítulos → fichas/atividades, com boxes semânticos codificados por cor (glossário, conceituação, atenção, vídeo/QR, orientação ao professor). Materiais digitais adicionam camadas de interatividade (carrossel, infográficos, áudio, exercícios) exigidas pelo PNLD Digital.

Um editor web baseado em TipTap tem oportunidade clara no **espaço entre** ferramentas de design (Canva) e ferramentas de aula (Nearpod): estruturar conteúdo didático em **blocos semânticos** com **paginação explícita** e **cabeçalhos customizáveis por página**, exportando HTML/PDF. O MVP deve priorizar blocos de alto uso no EF (ensino fundamental) e separação de páginas, deixando automação PNLD, interatividade avançada e fluxo gráfico completo para fases posteriores.

---

## 2. Mercado e players

### 2.1 Editoras e mercado brasileiro

| Player | Grupo / contexto | Papel no mercado |
|--------|------------------|------------------|
| **FTD Educação** | Grupo Marista | Uma das maiores do PNLD; presença contínua desde 1985 |
| **Ática, Scipione, Saraiva** | Cogna / Somos Educação | Oligopólio histórico; participação em todos os ciclos PNLD |
| **Moderna** | Santillana (Espanha) | Top 3 em faturamento didático |
| **Editora do Brasil, Positivo, IBEP, Dimensão** | Diversos | Participantes recorrentes do PNLD |
| **Vortex Educação, Sophos, Prosa Nova** | Editoras médias/independentes | Fluxo editorial completo próprio |

**Dados de mercado:**
- PNLD 2022–2024: ~R$ 5,1 bilhões investidos pelo FNDE em todas as etapas ([Revista de Ciências Humanas, 2025](https://revistas.fw.uri.br/revistadech/article/view/5226))
- Mercado altamente concentrado: poucos grupos controlam a maior parte das vendas governamentais ([AGB Bauru, 2015](https://www.agbbauru.org.br/publicacoes/revista/anoXXVI_1/agb_xxvi_1_web/agb_xxvi_1-19.pdf); [SciELO, 2024](http://educa.fcc.org.br/scielo.php?pid=S1981-19692024000100104&script=sci_arttext))
- PNLD 2024–2027: obras devem incluir versão HTML5 interativa além do impresso ([FNDE, Edital PNLD 2024](https://www.gov.br/fnde/pt-br/acesso-a-informacao/acoes-e-programas/programas/programas-do-livro/consultas-editais/editais/pnld-2024-2027/EditalPNLD202410Retificao.pdf))

**Workflow típico das editoras brasileiras:**
1. Autoria (professores/especialistas) ou encomenda editorial
2. Edição técnica (alinhamento BNCC, progressão conceitual)
3. Revisão linguística
4. Design instrucional + seleção de imagens/infográficos
5. Diagramação em **Adobe InDesign** (Word → InDesign → PDF)
6. Núcleo digital: HTML5, vídeos, áudios, simuladores, ODs
7. Controle de qualidade → gráfica → distribuição
8. Avaliação PNLD (duplo cego) → Guia → escolha pelas escolas

Fontes: [Guia do Estudante](https://guiadoestudante.abril.com.br/atualidades/como-e-feito-um-livro-didatico-das-editoras-ate-a-sala-de-aula/), [Prosa Nova](https://prosanova.com.br/como-um-livro-didatico-do-pnld-e-produzido-e-avaliado-ate-chegar-a-sala-de-aula/), [Vortex Educação](https://vortexeducacao.com.br/geral/a-magia-por-tras-dos-livros-conheca-o-processo-de-producao-dos-materiais-da-vortex-educacao/), [USP — Produção de Coleções](https://cursosextensao.usp.br/mod/resource/view.php?id=157031)

### 2.2 Ferramentas profissionais de diagramação e automação

| Ferramenta | Usuário típico | Ponto forte | Limitação para K-12 web |
|------------|----------------|-------------|-------------------------|
| **Adobe InDesign** | Diagramadores, editoras | Padrão-ouro tipográfico; InDesign Book para coleções | Desktop; curva de aprendizado; não é colaborativo web |
| **Typefi + InDesign Server** | Editoras internacionais | Automação XML/Word → InDesign → PDF/EPUB em horas | Enterprise; caro; requer templates InDesign |
| **Adobe InCopy** | Editores/revisores | Fluxo editorial integrado ao InDesign | Não cobre blocos didáticos semânticos |
| **QuarkXPress / Affinity Publisher** | Editoras menores | Alternativas ao InDesign | Mesmas limitações de desktop |

A automação editorial avançada (Typefi, XML-first) reduz diagramação de semanas para horas, mas mantém InDesign como renderizador final ([Typefi — Educational Publishing](https://www.typefi.com/industry-solutions/educational-publishing-automation-solutions/); [Case The Institutes](https://www.typefi.com/case-studies/institutes/)).

### 2.3 Ferramentas usadas por professores e escolas

| Ferramenta | Foco | Uso típico K-12 | Interatividade |
|------------|------|-----------------|----------------|
| **Canva for Education** | Design visual | Planos de aula, worksheets, apresentações, atividades com IA | Média (embeds, quizzes básicos) |
| **Google Docs / Slides** | Colaboração | Apostilas, slides, atividades compartilhadas | Baixa |
| **Genially** | Conteúdo interativo | Apresentações, infográficos, gamificação, cursos | Alta (hotspots, drag-drop, quiz) |
| **Book Creator** | Livros digitais | Narrativas, portfólios, projetos de alunos | Média (áudio, vídeo, desenho) |
| **Nearpod** | Entrega de aula | Aulas ao vivo/assíncronas, formative assessment | Alta (22k+ lições prontas) |
| **LessonUp** | Entrega de aula | Alternativa ao Nearpod; IA para lições | Alta |
| **H5P** | Objetos interativos | Exercícios, vídeos interativos, branching | Muito alta (50+ tipos) |
| **Moodle Book** | LMS | Capítulos sequenciais dentro do Moodle | Baixa (texto + imagens) |
| **Pressbooks** | Livros OER | Textbooks abertos; export PDF/EPUB | Média (H5P embed) |

**Destaques quantitativos:**
- Canva for Education: 60–70 milhões de usuários educacionais globalmente; Brasil entre os maiores mercados ([BusinessWire, 2024](https://www.businesswire.com/news/home/20240215492485/en/Canva-Surpasses-60-Million-Education-Users-as-Partnerships-Surge-With-Schools-Eager-for-Cutting-Edge-Learning-Tools))
- H5P: 50+ tipos de conteúdo; integração LMS via LTI ([H5P.com](https://h5p.com/))
- Nearpod: biblioteca de 22.000+ lições alinhadas a padrões ([Nearpod](https://nearpod.com/))

### 2.4 Editores web open source e concorrentes conceituais

| Projeto | Stack | Relevância |
|---------|-------|------------|
| **Serlo Editor** | React, plugins modulares, JSON | Mais próximo do que TipTap pode ser: blocos semânticos, exercícios, highlight boxes ([Serlo](https://en.serlo.org/editor); [Moodle plugin](https://moodle.org/plugins/mod_serlo)) |
| **Pressbooks** | WordPress | Livros OER com partes/capítulos; export multi-formato ([Pressbooks Guide](https://openlibrary-repo.ecampusontario.ca/jspui/bitstream/123456789/519/6/Pressbooks-Guide-1539354893.html)) |
| **PreTeXt** | XML | STEM; acessibilidade; multi-output ([pretextbook.org](https://www.pretextbook.org/)) |
| **ChapterOS** | Vanilla JS | Editor de livro no browser; capítulos, notas, export MD/HTML ([GitHub](https://github.com/breizhwave/chapteros)) |
| **OER Commons Open Author** | Web | Autoria OER com templates de módulo/lição ([OER Commons](https://www.oercommons.org/)) |

### 2.5 Mapa de posicionamento

```
                    ALTA diagramação / layout de livro
                              ▲
                    InDesign + Typefi
                    Pressbooks (OER)
                              │
    BAIXA ◄───────────────────┼───────────────────► ALTA
    interatividade              │              interatividade
                              │
         Google Docs            │         H5P / Nearpod
         Canva                  │         Genially
                              │
                    ★ OPORTUNIDADE MVP ★
                    TipTap + páginas + blocos
                              │
                              ▼
                    BAIXA diagramação / foco em aula
```

---

## 3. Padrões de diagramação escolar

### 3.1 Estrutura macro (livro/apostila)

| Elemento | Função | Observações |
|----------|--------|-------------|
| **Capa / sobrecapa** | Identidade visual; cor por área do conhecimento | PNLD: 205×275 mm; capa triplex 240–350 g/m² |
| **Ficha catalográfica / créditos** | Metadados legais | Verso do frontispício |
| **Apresentação** | Contextualização da coleção | Texto do autor ou convidado |
| **Sumário** | Navegação | Links ancorados no digital (PNLD) |
| **Unidades** | Agrupamento curricular (BNCC) | Ex.: "Unidade 1: Sistema de Numeração" |
| **Capítulos / seções** | Progressão de conteúdo | Subdivisões com títulos hierárquicos |
| **Miolo** | Conteúdo + atividades | Alternância texto corrido ↔ boxes ↔ exercícios |
| **Glossário geral** | Vocabulário acumulado | Ordem alfabética; tags `<dl>/<dt>/<dd>` no HTML |
| **Referências / índice** | Fontes e remissões | ABNT nas editoras brasileiras |
| **Contracapa** | Informações complementares | QR para recursos digitais |

Fontes: [Guia de Padrões Editoriais — Casa Vera Cruz](http://site.veracruz.edu.br/doc/casaveracruz/guia_de_didaticos_2ed_2019.pdf); [PNLD — Estrutura Editorial Impressa](https://www.gov.br/fnde/pt-br/acesso-a-informacao/acoes-e-programas/programas/programas-do-livro/consultas-editais/editais/pnld-anos-iniciais-2027-2030/anexo-02-2013-estrutura-editorial-das-obras-didaticas-impressas_final.pdf)

### 3.2 Especificações físicas (PNLD — referência Brasil)

| Parâmetro | Valor |
|-----------|-------|
| Formato livro estudante | 205 × 275 mm (±3 mm) |
| Margem lombada → mancha | 20 mm |
| Margem corte → mancha | >10 mm e <20 mm |
| Papel miolo | 75 g/m², alvura ≥85% |
| Resolução PDF | Máx. 150 dpi; máx. 240 MB |
| Fontes | Serif/sans-serif; licenças documentadas |

Fonte: [PNLD Ensino Médio 2026–2029 — Anexo 02](https://www.gov.br/fnde/pt-br/acesso-a-informacao/acoes-e-programas/programas/programas-do-livro/consultas-editais/editais/edital-pnld-ensino-medio-2026-2029-1/Anexo_02_Especificacoes_Tecnicas_Ensino_Medio_2026_2029_2ret.pdf)

### 3.3 Elementos de página

| Elemento | Comportamento típico |
|----------|---------------------|
| **Cabeçalho (header)** | Nome da unidade/capítulo; área do conhecimento; distinção aluno vs. professor |
| **Rodapé (footer)** | Número de página; às vezes ícone de área ou vinheta de ciclo de aprendizagem |
| **Numeração** | Sequencial no miolo; algarismos arábicos |
| **Mancha tipográfica** | Grid de referência; coluna única (EF) ou dupla (EM); espaço generoso para ilustrações |
| **Vinhetas de ciclo** | Marcadores visuais: descoberta → sistematização → reintrodução → avaliação |

### 3.4 Caixas tipográficas (boxes) — taxonomia consolidada

Baseado no [Guia Vera Cruz](http://site.veracruz.edu.br/doc/casaveracruz/guia_de_didaticos_2ed_2019.pdf) e coleções PNLD (Sophos, Teláris, Conexões & Vivências):

#### Boxes do material do aluno (cores fixas por tipo)

| Box | Função pedagógica |
|-----|-------------------|
| **Conceituação** | Sistematização de conceito estudado |
| **Glossário / Vocabulário** | Definições de termos destacados no texto |
| **Atenção** | Alertas e cuidados |
| **Conclusão / Síntese** | Fechamento de método ou raciocínio |
| **Dicas e orientações** | Instruções breves para o estudante |
| **Biografia** | Dados biográficos de personagens/autores |
| **Informação suplementar** | Conteúdo relacionado, não essencial |
| **Localização** | Contexto geográfico/histórico de um local citado |
| **Leitura indicada** | Referência a texto externo com página |
| **Áudio / Vídeo / Link** | QR Code + URL encurtada para recurso externo |
| **Nuvem Educacional** | Indicação de material na plataforma da escola/editora |

#### Boxes do manual do professor

| Box | Função |
|-----|--------|
| **Conversa com o professor** | Sugestões de encaminhamento pós-atividade |
| **Um pensamento sobre...** | Citações de pedagogos/pesquisadores |
| **Parâmetros didáticos** | Objetivos de aprendizagem, ciclo, gestão sugerida |
| **Informação referenciada** | Notas técnicas para o docente |

#### Seções recorrentes em coleções comerciais (nomenclatura varia)

| Seção | Exemplos de nomes | Função |
|-------|-------------------|--------|
| Motivação inicial | "Para começar", abertura de unidade | Despertar curiosidade |
| Texto de estudo | "Texto em estudo", leitura base | Desenvolvimento de leitura |
| Sistematização | "Anota aí", "Conceituação" | Fixar conceitos |
| Prática | "Atividades", "Agora é com você" | Exercícios |
| Aprofundamento | "Saiba mais", "Para saber mais" | Curiosidades e expansão |
| Reflexão | "Para refletir", "Investigar" | Pensamento crítico |
| Mão na massa | "Na prática", "Experimente" | Atividades práticas/experimentais |
| Fechamento | "Ideias em construção", "Para levar" | Síntese e lição de casa |

### 3.5 Padrões de atividades (exercícios)

- **Enunciados fora de boxes**, com ponto-final ou dois-pontos
- **Enumeração hierárquica**: `1.` → `a)` → marcadores `▪`
- **Voz do estudante**: "você"; imperativo direto ("Leia", "Observe", "Responda")
- **Atividade Coletiva**: modalidade indicada no cabeçalho da ficha ou parâmetros do professor
- **Lição de Casa**: seção ou box dedicado
- **Destaques didáticos**: negrito em palavras-chave; cores só com finalidade pedagógica explícita

### 3.6 Impresso vs. digital interativo

| Aspecto | Impresso | Digital (PNLD HTML5) |
|---------|----------|----------------------|
| **Formato de entrega** | PDF 150 dpi | HTML5 + EPUB; pasta `interactivities/` |
| **Interatividade mínima** | QR codes para links | Carrossel de imagens, infográficos; áudio (Língua Inglesa, Arte) |
| **Navegação** | Índice remissivo | Sumário com âncoras; Leitor Interativo PNLD (LIP) |
| **Acessibilidade** | Contraste, tamanho de fonte | ARIA, HTML Living Standard, validação W3C |
| **Objetos Digitais** | Referenciados por QR | Pacotes em `content/` + `resources/` por OD |
| **Responsividade** | Fixo (205×275 mm) | Design fluido; desktop + mobile |

Fontes: [PNLD Digital — Especificações Técnicas](https://www.gov.br/fnde/pt-br/acesso-a-informacao/acoes-e-programas/programas/programas-do-livro/consultas-editais/editais/pnld-anos-iniciais-2027-2030/anexo-03-especificacoes-tecnicas-da-obra-digital-versao-final.pdf); [Edital PNLD 2024](https://www.gov.br/fnde/pt-br/acesso-a-informacao/acoes-e-programas/programas/programas-do-livro/consultas-editais/editais/pnld-2024-2027/EditalPNLD202410Retificao.pdf)

---

## 4. Blocos de conteúdo canônicos

Lista priorizada para ensino fundamental (EF), com justificativa pedagógica. Ordenação: frequência em livros didáticos × impacto no MVP.

### Prioridade 1 — Essenciais (MVP)

| # | Bloco | Justificativa pedagógica |
|---|-------|--------------------------|
| 1 | **Parágrafo / texto corrido** | Veículo principal de exposição conceitual; base para leitura e interpretação |
| 2 | **Título / subtítulo** (H1–H4) | Hierarquia curricular (unidade → capítulo → seção); orienta o estudante na estrutura |
| 3 | **Box de Conceituação** | Sistematiza conceito após exploração; pilar do ciclo "descoberta → sistematização" |
| 4 | **Box de Glossário / Vocabulário** | Apoia compreensão lexical; obrigatório em LP e Ciências; termos em ordem alfabética |
| 5 | **Atividade / Exercício** (enunciado + itens) | Prática e avaliação formativa; núcleo do material do aluno |
| 6 | **Imagem com legenda** | Suporte visual essencial em Ciências, História, Geografia; acessibilidade via alt-text |
| 7 | **Box de Atenção / Alerta** | Previne erros comuns; destaca cuidados em experimentos e interpretações |
| 8 | **Cabeçalho de página** | Contextualiza unidade/capítulo; distingue material aluno/professor |
| 9 | **Numeração de página** | Referência para sala de aula ("abram a página X"); requisito PNLD |

### Prioridade 2 — Alto valor (MVP estendido ou v0.2)

| # | Bloco | Justificativa pedagógica |
|---|-------|--------------------------|
| 10 | **Box de Dica / Orientação** | Scaffolding; instruções breves sem interromper o fluxo do texto |
| 11 | **Box de Conclusão / Síntese** | Consolidação ao final de seção; metacognição |
| 12 | **Citação / texto de leitura** | Gêneros textuais diversos (BNCC — práticas de linguagem); bloco com fonte |
| 13 | **Tabela** | Organização de dados em Matemática, Ciências, História |
| 14 | **Lista numerada / com marcadores** | Enumeração de itens, passos de procedimento, características |
| 15 | **QR Code / Link externo** | Ponte impresso→digital; padrão em todas as editoras |
| 16 | **Box Para o Professor** | Parâmetros didáticos, gestão sugerida, conversa com o professor |
| 17 | **Objetivos de aprendizagem** | Alinhamento BNCC; transparência curricular |
| 18 | **Separador de página** | Unidade visual entre páginas; requisito do MVP |

### Prioridade 3 — Diferenciação (pós-MVP)

| # | Bloco | Justificativa pedagógica |
|---|-------|--------------------------|
| 19 | **Box Saiba Mais / Curiosidade** | Expansão motivacional; conexão com mundo externo |
| 20 | **Box Para Refletir** | Desenvolvimento de pensamento crítico |
| 21 | **Atividade prática / Experimento** | Metodologias ativas; Ciências e EF anos iniciais |
| 22 | **Infográfico** | Visualização de relações complexas; exigido no PNLD Digital |
| 23 | **Carrossel de imagens** | Interatividade mínima PNLD; comparação visual |
| 24 | **Áudio / Vídeo embed** | Oralidade; Língua Inglesa; acessibilidade |
| 25 | **Fórmula matemática** (LaTeX/KaTeX) | Imprescindível em Matemática e Física |
| 26 | **Exercício interativo** (múltipla escolha, lacunas) | Prática com feedback; território H5P/Serlo |
| 27 | **Mapa / diagrama** | Geografia, História, Biologia |
| 28 | **Box de Biografia** | Contextualização histórica e literária |
| 29 | **Lição de Casa** | Extensão para fora da sala; hábito de estudo |
| 30 | **Vinheta de ciclo de aprendizagem** | Metadado visual: descoberta, sistematização, avaliação |

---

## 5. Fluxos de produção

### 5.1 Fluxo editorial profissional (editoras / PNLD)

```mermaid
flowchart LR
    A[Plano de Obra] --> B[Autoria<br/>Word/Docs]
    B --> C[Edição Técnica<br/>BNCC]
    C --> D[Revisão<br/>Linguística]
    D --> E[Design Instrucional<br/>Imagens/Infográficos]
    E --> F[Diagramação<br/>InDesign]
    F --> G[Provas PDF<br/>1º→2º→3º ciclo]
    G --> H[Correções]
    H --> F
    F --> I[Produção Digital<br/>HTML5 + ODs]
    I --> J[Controle de Qualidade]
    J --> K[Gráfica /<br/>Distribuição Digital]
    K --> L[Avaliação PNLD]
    L --> M[Guia → Escolha<br/>das Escolas]
```

**Papéis envolvidos:** autor(es), editor de área, revisor, designer instrucional, diagramador, ilustrador, produtor digital, controller de qualidade, editor-chefe.

**Tempos típicos:** autoria de meses; diagramação de semanas por volume; automação (Typefi) reduz layout de 1 semana para ~1 hora por volume ([Typefi — The Institutes](https://www.typefi.com/case-studies/institutes/)).

**Artefatos:** manuscrito Word → arquivo InDesign (.indd) → PDF diagramado → pacote HTML5/EPUB → ODs em `interactivities/`.

### 5.2 Fluxo escolar (professor / coordenação)

```mermaid
flowchart LR
    A[Necessidade<br/>pedagógica] --> B{Ferramenta}
    B --> C[Canva / Google Docs]
    B --> D[Genially / H5P]
    B --> E[Slides / Nearpod]
    C --> F[Material visual<br/>apostila/folha]
    D --> G[Atividade<br/>interativa]
    E --> H[Aula ao vivo<br/>ou assíncrona]
    F --> I[Impressão /<br/>compartilhamento]
    G --> J[LMS / link]
    H --> J
```

**Características:** ciclos curtos (dias); sem revisão formal; foco em adaptação local; raramente chega a diagramação profissional.

### 5.3 Fluxo OER / conteúdo aberto

Word/Google Docs → **Pressbooks** (partes/capítulos) → export PDF/EPUB/web. H5P embutido para interatividade. Usado em universidades e redes que adotam OER ([Pressbooks Guide](https://openlibrary-repo.ecampusontario.ca/jspui/bitstream/123456789/519/6/Pressbooks-Guide-1539354893.html)).

### 5.4 Implicação para o editor TipTap

O fluxo-alvo do MVP deve cobrir o **meio do caminho** entre professor (rapidez, web) e editora (estrutura, páginas, boxes):

```
Autor web → Blocos semânticos + Páginas → Preview paginado → Export HTML/PDF
```

---

## 6. Gaps e oportunidades para um editor web baseado em TipTap

### 6.1 Gaps identificados

| Gap | Evidência | Oportunidade |
|-----|-----------|--------------|
| **Nenhuma ferramenta web une diagramação de livro + blocos didáticos semânticos** | InDesign é desktop; Canva não tem paginação de livro; H5P não é editor de livro | TipTap com custom nodes por box + page break |
| **Professores usam Canva/Docs e perdem estrutura pedagógica** | 70M usuários Canva Education; Docs sem boxes semânticos | Templates com blocos pré-configurados (Conceituação, Glossário, etc.) |
| **Conversão Word→InDesign é gargalo caro** | Editoras gastam semanas em diagramação; Typefi custa enterprise | Autoria estruturada que gera HTML limpo (alinhado ao PNLD Digital) |
| **Interatividade e impresso vivem em silos** | ODs em pasta separada no PNLD; H5P não exporta para PDF | Blocos com modo "impresso" (QR) e modo "digital" (embed) |
| **Serlo Editor é o concorrente mais próximo, mas amarrado ao ecossistema Serlo/LMS** | Open source, porém foco em exercícios, não em diagramação de livro | TipTap + SvelteKit como stack mais leve e customizável |
| **Pressbooks não tem boxes didáticos brasileiros** | Focado em OER universitário; sem cabeçalho por página | Localização para padrões BNCC/PNLD |

### 6.2 Vantagens do TipTap para este domínio

- **Custom nodes** via `Node.create()` + `ReactNodeViewRenderer` (ou Svelte equivalente) para cada box didático ([TipTap Docs — Custom Extensions](https://tiptap.dev/docs/editor/extensions/custom-extensions))
- **Schema tipado** (ProseMirror) garante estrutura válida — crítico para exportação e migrações
- **JSON como formato nativo** — alinhado ao Serlo/Lenabi e ao HTML5 do PNLD
- **Extensível** — StarterKit (texto, títulos, listas) + nodes customizados (boxes, páginas, atividades)
- **Open source** — sem lock-in; diferencial vs. Canva/Nearpod

### 6.3 Riscos

- Paginação web (CSS Paged Media) é limitada vs. InDesign
- Editoras têm investimento massivo em workflows InDesign/Typefi — adoção lenta
- PNLD tem especificações rígidas que exigem validação formal
- Matemática (fórmulas) e infográficos complexos exigem extensões adicionais

---

## 7. Implicações para o MVP

### 7.1 O MVP DEVE cobrir

| Capacidade | Detalhe |
|------------|---------|
| **Separação de páginas** | Node `page` ou `pageBreak` com preview de página; dimensão configurável (default 205×275 mm ou A4) |
| **Cabeçalho customizado por página** | Campos: unidade, capítulo, área do conhecimento, tipo (aluno/professor); editável por página |
| **Rodapé com numeração** | Número sequencial automático; posição configurável |
| **Blocos funcionais de conteúdo** | Mínimo: parágrafo, título (H2–H4), box Conceituação, box Glossário, box Atenção, atividade (enunciado + itens), imagem com legenda |
| **Hierarquia de títulos** | Unidade (H1) → Capítulo (H2) → Seção (H3) |
| **Export JSON** | Documento estruturado para persistência e futuras migrações |
| **Preview paginado** | Visualização aproximada de como ficará impresso |

### 7.2 O MVP PODE deixar para depois

| Capacidade | Fase sugerida | Motivo |
|------------|---------------|--------|
| Export PDF de alta fidelidade | v0.2 | Requer CSS Paged Media maduro ou integração com headless browser |
| Export HTML5 PNLD-compliant | v0.3 | Especificações complexas; pasta `interactivities/` |
| Exercícios interativos (H5P-like) | v0.3+ | Escopo grande; integrar H5P como embed antes de reinventar |
| Fórmulas matemáticas (KaTeX) | v0.2 | Necessário para Matemática, mas não para validar conceito |
| Colaboração em tempo real | v0.3 | Yjs/CRDT; não é validação de produto |
| Templates por área do conhecimento | v0.2 | Requer design system de cores/ícones |
| QR Code automático | v0.2 | Útil, mas não bloqueia MVP |
| Manual do Professor (variante) | v0.2 | Duplicar estrutura com boxes específicos |
| Import Word/Google Docs | v0.3 | Parsing de formatação é complexo |
| Controle de versão / revisão | v0.3 | Fluxo editorial completo |
| Integração LMS (LTI) | v0.4 | Depende de tração |

### 7.3 Decisões de design recomendadas

1. **Cada box = TipTap Node customizado** com `attrs` para tipo, cor, título; conteúdo editável internamente
2. **Página = container node** que agrupa blocos; cabeçalho/rodapé como metadados da página
3. **Atividade = node composto** com enunciado (texto) + lista de itens (sub-nodes enumerados)
4. **Schema versionado** desde o dia 1 (campo `version` no JSON) para migrações futuras
5. **Separação impresso/digital** como propriedade do bloco (`displayMode: 'print' | 'digital' | 'both'`)

---

## 8. Fontes

### Brasil — mercado, PNLD e padrões editoriais

- [Como é feito um livro didático — Guia do Estudante](https://guiadoestudante.abril.com.br/atualidades/como-e-feito-um-livro-didatico-das-editoras-ate-a-sala-de-aula/)
- [Como um livro didático do PNLD é produzido — Prosa Nova](https://prosanova.com.br/como-um-livro-didatico-do-pnld-e-produzido-e-avaliado-ate-chegar-a-sala-de-aula/)
- [Processo de produção — Vortex Educação](https://vortexeducacao.com.br/geral/a-magia-por-tras-dos-livros-conheca-o-processo-de-producao-dos-materiais-da-vortex-educacao/)
- [Produção de Coleções Didáticas — USP](https://cursosextensao.usp.br/mod/resource/view.php?id=157031)
- [Guia de Padrões Editoriais — Casa Vera Cruz (PDF)](http://site.veracruz.edu.br/doc/casaveracruz/guia_de_didaticos_2ed_2019.pdf)
- [Edital PNLD 2024–2027 — FNDE (PDF)](https://www.gov.br/fnde/pt-br/acesso-a-informacao/acoes-e-programas/programas/programas-do-livro/consultas-editais/editais/pnld-2024-2027/EditalPNLD202410Retificao.pdf)
- [PNLD Digital — Especificações Técnicas HTML5 (PDF)](https://www.gov.br/fnde/pt-br/acesso-a-informacao/acoes-e-programas/programas/programas-do-livro/consultas-editais/editais/pnld-anos-iniciais-2027-2030/anexo-03-especificacoes-tecnicas-da-obra-digital-versao-final.pdf)
- [PNLD — Estrutura Editorial Obras Impressas (PDF)](https://www.gov.br/fnde/pt-br/acesso-a-informacao/acoes-e-programas/programas/programas-do-livro/consultas-editais/editais/pnld-anos-iniciais-2027-2030/anexo-02-2013-estrutura-editorial-das-obras-didaticas-impressas_final.pdf)
- [PNLD Ensino Médio 2026–2029 — Especificações Técnicas (PDF)](https://www.gov.br/fnde/pt-br/acesso-a-informacao/acoes-e-programas/programas/programas-do-livro/consultas-editais/editais/edital-pnld-ensino-medio-2026-2029-1/Anexo_02_Especificacoes_Tecnicas_Ensino_Medio_2026_2029_2ret.pdf)
- [Empresas educacionais e o PNLD 2022–2024 — Revista de Ciências Humanas](https://revistas.fw.uri.br/revistadech/article/view/5226)
- [Análise das editoras participantes do PNLD 2004–2019 — SciELO](http://educa.fcc.org.br/scielo.php?pid=S1981-19692024000100104&script=sci_arttext)
- [O PNLD e o mercado de livros didáticos no Brasil — AGB Bauru (PDF)](https://www.agbbauru.org.br/publicacoes/revista/anoXXVI_1/agb_xxvi_1_web/agb_xxvi_1-19.pdf)
- [Livros didáticos alinhados à BNCC — Palavras Educação](https://palavraseducacao.com.br/blog/livros-didaticos-alinhados-bncc/)
- [Coleção Didático Reflexiva S.E.R. — Editora Sophos](https://www.editorasophos.com.br/inicio/colecao-didatico-reflexiva-s-e-r-6o-ao-9a-ano/)
- [Conexões & Vivências — Editora do Brasil (PNLD)](https://pnldanosfinais.editoradobrasil.com.br/livros/conexoes-vivencias-matematica/)

### Internacional — diagramação, padrões e ferramentas

- [Manufacturing Standards and Specifications for Textbooks (MSST) — BMI (PDF)](https://assets.noviams.com/novi-file-uploads/bmi/pdfs-and-documents/MSST7-17-2024-bdfde610.pdf)
- [GB/T 18358-2009 — Padrão chinês de livros escolares](https://www.chinesestandard.net/PDF/English.aspx/GBT18358-2009)
- [Designing Instructional Text, 3rd Ed. (PDF preview)](https://api.pageplace.de/preview/DT0400.9781135352103_A23791286/preview-9781135352103_A23791286.pdf)
- [Typefi — Educational Publishing Automation](https://www.typefi.com/industry-solutions/educational-publishing-automation-solutions/)
- [Typefi — Case Study: The Institutes](https://www.typefi.com/case-studies/institutes/)

### Ferramentas EdTech e autoria

- [Canva for Education](https://www.canva.com/pt_br/educacao/)
- [Canva — 60M education users (BusinessWire)](https://www.businesswire.com/news/home/20240215492485/en/Canva-Surpasses-60-Million-Education-Users-as-Partnerships-Surge-With-Schools-Eager-for-Cutting-Edge-Learning-Tools)
- [Genially — Cursos online](https://genially.com/pt-br/criar/cursos-on-line/)
- [Book Creator — Escola Eleva São Paulo](https://bookcreator.com/2024/06/partner-spotlight-escola-eleva-sao-paolo/)
- [Nearpod](https://nearpod.com/)
- [LessonUp vs Nearpod](https://www.lessonup.com/site/blog/classroom-inspiration/lessonup-vs-nearpod)
- [H5P — Content Types](https://help.h5p.com/hc/en-us/articles/27671753109661-List-of-content-types-with-new-look-and-feel)
- [H5P — Interactive Content Guide (Moodle)](https://blog.moodiycloud.com/h5p-interactive-content-guide-moodle-2026)
- [Pressbooks Guide — eCampus Ontario](https://openlibrary-repo.ecampusontario.ca/jspui/bitstream/123456789/519/6/Pressbooks-Guide-1539354893.html)
- [Open Textbook Toolkit — Technology](https://openetext.onlinelearning.utoronto.ca/technology/)
- [Serlo Editor](https://en.serlo.org/editor)
- [Serlo Editor — Moodle Plugin](https://moodle.org/plugins/mod_serlo)
- [ChapterOS — Browser Book Editor (GitHub)](https://github.com/breizhwave/chapteros)
- [PreTeXt](https://www.pretextbook.org/)

### TipTap / extensibilidade

- [TipTap — Custom Extensions](https://tiptap.dev/docs/editor/extensions/custom-extensions)
- [TipTap — Create New Node](https://tiptap.dev/docs/editor/extensions/custom-extensions/create-new/node)
- [TipTap — Schema](https://tiptap.dev/docs/editor/core-concepts/schema)
- [Writing Custom TipTap Extensions — Dominik Biedebach](https://bdbch.com/blog/writing-custom-tiptap-extensions/)
