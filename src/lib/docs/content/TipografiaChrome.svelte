<article class="docs-prose">
	<p class="lead">
		A tipografia da página impressa não é a tipografia do chrome da aplicação.
		Header e footer fazem parte da peça A4; os títulos da sidebar e da bancada
		usam outra família tipográfica, pensada para a interface e não para o
		material.
	</p>

	<h2>Escala da página</h2>
	<p>
		Cada página resolve uma <code>TypographyScale</code> — cobrindo h1 a h4,
		corpo, header e footer — e aplica o resultado em variáveis CSS
		<code>--page-type-*</code> no elemento <code>.page-node</code>. O corpo da
		página e o chrome da própria página (cabeçalho e rodapé da folha) usam
		<strong>Roboto</strong>, a mesma família registrada no diagramador para a
		exportação PDF. Inter Variable fica restrita aos títulos do shell da
		aplicação (a bancada) e não aparece no miolo que será impresso.
	</p>

	<h2>Header e footer</h2>
	<p>
		O cabeçalho e o rodapé da página podem ser configurados por página ou
		herdados de <code>pageDefaults</code>, nos campos left, center e right. Os
		tokens <code>{"{page}"}</code> e <code>{"{pages}"}</code> são substituídos
		em tempo de execução pelas funções <code>formatChromeText</code> e
		<code>resolveChromeParts</code>, de modo que o número da página e o total
		de páginas acompanhem o documento. O componente
		<code>PageView.svelte</code> aplica esse chrome por meio de
		<code>resolvePageChrome()</code>.
	</p>

	<h2>Overflow</h2>
	<p>
		Quando o conteúdo ultrapassa a mancha útil da página, a extensão
		<code>pageOverflowIndicator</code> mostra um aviso âmbar no preview. A
		escala visual 0.85 usada na interface é apenas uma conveniência de
		leitura: as dimensões lógicas da página continuam sendo as de uma folha A4
		completa (<code>794×1123 px</code>).
	</p>
</article>
