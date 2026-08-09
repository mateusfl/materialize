<article class="docs-prose">
	<p class="lead">
		Cada página do documento escolhe um modo de conteúdo. O modo flow cobre o
		material editorial clássico, em blocos que fluem na mancha. O modo freeform
		trata a página como um canvas com objetos posicionados de forma absoluta. O
		schema do ProseMirror impede misturar os dois modos na mesma página.
	</p>

	<h2>Flow (padrão)</h2>
	<p>
		No modo flow, a página contém blocos editoriais: parágrafos, headings,
		listas, callouts, layouts de coluna, figuras e demais tipos mapeados no
		catálogo. O schema da página declara <code>content: "block+"</code>. A
		mancha respeita as margens e a tipografia já resolvidas; o número de colunas
		da mancha vem de <code>page.layout.columns</code>.
	</p>

	<h2>Freeform</h2>
	<p>
		No modo freeform, a página contém objetos atômicos
		<code>freeformBlock</code>. Cada objeto tem um
		<code>kind</code> (<code>"text"</code> ou <code>"image"</code>) e uma
		geometria absoluta expressa pelos atributos <code>x</code>, <code>y</code>,
		<code>w</code>, <code>h</code> e <code>zIndex</code>. O schema da página
		declara <code>content: "freeformBlock+"</code>. O plugin
		<code>FreeformPageGuard</code> reforça a exclusão mútua entre esse conteúdo
		e os blocos do modo flow.
	</p>
	<p>
		No freeform, o texto segue o padrão Miro: na visualização, o conteúdo é
		desenhado em canvas com spans por linha e quebra de linha calculada pelo
		Pretext; na edição, um overlay <code>contenteditable</code> retangular
		recebe o foco. A operação de reflow — recalcular as linhas e o encaixe do
		texto — ocorre ao sair da edição (blur ou Esc) e também ao mover ou
		redimensionar imagens. Os detalhes desse desenho estão documentados em
		<code>search/05</code> e <code>search/06</code>.
	</p>

	<h2>Por que separar?</h2>
	<p>
		Flow e freeform partem de modelos de layout incompatíveis: um é fluxo
		editorial; o outro é um conjunto de caixas absolutas. Misturá-los na mesma
		página quebraria o schema, o drag handle, o indicador de overflow e, mais
		adiante, o adaptador de PDF. Páginas diferentes no mesmo documento podem,
		contudo, usar modos diferentes sem conflito.
	</p>
</article>
