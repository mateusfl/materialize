# document-outline Specification

## Purpose

Árvore de estrutura do documento na sidebar esquerda: páginas, containers e blocos, com navegação do viewport até uma página.

## Requirements

### Requirement: Árvore do documento na sidebar esquerda

O sistema SHALL exibir, na sidebar esquerda do editor (chrome de documento), uma árvore que reflete a hierarquia TipTap atual: cada `page` como ramo, containers com filhos como ramos intermediários, e blocos finais como folhas. A árvore MUST atualizar-se quando o documento mudar.

#### Scenario: Páginas listadas como ramos

- **WHEN** o documento contém N nós `page`
- **THEN** a árvore MUST mostrar N ramos de página em ordem, com rótulos que identifiquem a página (ex.: “Página 1”)
- **AND** páginas freeform MUST ser distinguíveis no rótulo (ex.: sufixo “livre”)

#### Scenario: Filhos da página

- **WHEN** uma página flow contém blocos e/ou containers
- **THEN** expandir o ramo da página MUST revelar esses nós na ordem do documento
- **AND** um container com filhos (ex.: `columns`) MUST aparecer como ramo expansível
- **AND** um bloco terminal (ex.: `paragraph`, `freeformBlock`) MUST aparecer como folha

#### Scenario: Sync com o editor

- **WHEN** o autor insere, remove ou reordena páginas/blocos no canvas
- **THEN** a árvore MUST refletir a nova estrutura sem recarregar a aplicação

### Requirement: Expandir e recolher ramos

O sistema SHALL permitir expandir e recolher ramos da árvore (páginas e containers). O estado de expansão MUST NOT ser persistido no JSON do material.

#### Scenario: Toggle de ramo

- **WHEN** o autor aciona o controle de expandir/recolher de um ramo
- **THEN** os filhos desse nó MUST aparecer ou ocultar-se conforme o estado

### Requirement: Navegar o viewport até uma página

O sistema SHALL oferecer, **apenas** em nós de página da árvore, um controle explícito (botão) que rola o viewport do canvas até a página correspondente. Folhas e ramos que não são página MUST NOT exibir esse controle no MVP.

#### Scenario: Ir para página

- **WHEN** o autor aciona o botão de navegação ao lado do rótulo de “Página K”
- **THEN** a folha correspondente MUST tornar-se visível na área de scroll do canvas (comportamento smooth ou equivalente)
- **AND** o foco da sidebar MUST permanecer utilizável (o botão MUST NOT depender de fechar a sidebar)

#### Scenario: Sem navegação em folhas

- **WHEN** o autor visualiza uma folha (bloco) na árvore
- **THEN** MUST NOT haver botão de “ir ao viewport” equivalente ao das páginas

### Requirement: Nomenclatura de domínio na tree view

O sistema SHALL implementar a tree view com componentes e rótulos de domínio editorial (página, container/ramo, bloco/folha), MUST NOT expor nomenclatura “folder”/“file” na API ou na UI, e MUST NOT depender do pacote tree-view do shadcn-svelte-extras.

#### Scenario: Sem folder/file na UI

- **WHEN** a árvore está visível
- **THEN** textos e aria-labels voltados ao autor MUST usar termos de documento/página/bloco
- **AND** MUST NOT apresentar os nós como “pasta” ou “arquivo”

### Requirement: Ações de inserção de página junto ao outline

O sistema SHALL manter, na mesma seção de documento da sidebar, as ações de inserir página flow e página livre já existentes, além da árvore.

#### Scenario: Inserir e ver na árvore

- **WHEN** o autor usa “Nova página” ou “Nova página livre”
- **THEN** a página MUST ser inserida no documento como hoje
- **AND** a árvore MUST passar a listar o novo ramo de página
