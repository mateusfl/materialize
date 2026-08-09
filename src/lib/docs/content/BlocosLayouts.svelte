<article class="docs-prose">
	<p class="lead">
		Além do texto corrido, o editor oferece layouts estruturais e blocos
		pedagógicos com semântica própria. Esses elementos entram no documento pelo
		catálogo de blocos e pelos slash commands.
	</p>

	<h2>Mancha e seções</h2>
	<p>
		Há duas ideias distintas de “colunas” no produto, e convém não confundi-las.
	</p>
	<ul>
		<li>
			<strong>Colunas da mancha.</strong> O atributo
			<code>page.layout.columns</code> (com valores 1, 2 ou 3) divide a área
			útil da página em faixas verticais fixas, com espaçamento (gap) de cerca
			de 8&nbsp;mm. Essa divisão pertence à diagramação da página inteira.
		</li>
		<li>
			<strong>Seção <code>columnLayout</code>.</strong> É um bloco interno à
			página, com duas ou três colunas redimensionáveis. As frações de largura
			ficam em <code>attrs.widths</code>, e cada célula aceita blocos tipados
			como qualquer outra região de fluxo.
		</li>
		<li>
			<strong>Seção <code>asideLayout</code>.</strong> Combina uma lateral e um
			fluxo principal, com razões <code>1-2</code> ou <code>1-3</code> e lado
			esquerdo ou direito. Conceitualmente, é distinta das colunas da
			diagramação da mancha: trata-se de um bloco TipTap com papel pedagógico
			próprio (por exemplo, “para saber mais” ao lado do exercício).
		</li>
	</ul>

	<h2>Blocos pedagógicos</h2>
	<p>
		Os tipos <code>callout</code> (com variantes como objetivo, conceituação,
		glossário, atenção e dica), <code>activityBlock</code> e
		<code>figure</code> carregam estrutura e estilo por meio de
		<code>blockCatalog</code>, <code>blockStyle</code> e
		<code>blockConfig</code>. No preview da página, o cromo visual desses blocos
		é rico. Na exportação PDF da onda 1, eles saem na classificação
		<em>degraded</em>: a estrutura e o texto são preservados, mas nem todo o
		tratamento visual do preview chega ao PDF.
	</p>

	<h2>Interação</h2>
	<p>
		Os slash commands e o drag handle respeitam as regras de aninhamento do
		schema. Páginas, células de coluna ou aside e blocos freeform não são
		tratados como alvos de drop no mesmo nível que blocos irmãos de fluxo.
		Quando uma coluna redimensionável fica demasiado estreita, o comportamento
		<code>ResizableColumnsCollapse</code> pode colapsá-la para preservar a
		legibilidade.
	</p>
</article>
