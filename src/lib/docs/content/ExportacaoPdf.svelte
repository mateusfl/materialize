<article class="docs-prose">
	<p class="lead">
		A integração de impressão está em <strong>pivotagem</strong>: deixamos de
		tratar um adaptador TipTap→frames do diagramador como caminho de produto e
		passamos a uma <strong>representação intermediária</strong> (IR) como
		autoridade visual. O WASM do diagramador continua como motor de layout/PDF.
		A branch <code>explore/pdf-export-fidelity</code> guarda o spike anterior
		intacta, para referência.
	</p>

	<h2>Por que uma representação intermediária</h2>
	<p>
		TipTap descreve estrutura editorial (e no freeform, geometria parcial). O
		diagramador fala em frames absolutos e blocos tipográficos em pontos. O
		preview CSS é ótimo para editar, mas não deve ser a promessa do arquivo
		final. A representação intermediária é o documento de página
		<em>já resolvido</em> — caixas de texto e imagem, chrome, tipografia,
		diagnostics — compartilhado pela <strong>prova lado a lado</strong> e pelo
		<strong>PDF</strong>.
	</p>

	<h2>Fluxo alvo</h2>
	<ol>
		<li>
			O autor edita no TipTap (flow e/ou freeform). O CSS no miolo é a
			superfície de composição.
		</li>
		<li>
			Um <em>compile</em> produz a representação intermediária
			(<code>$lib/ir</code>), inclusive medindo o que no freeform hoje só existe
			em runtime (ex. wrap Pretext).
		</li>
		<li>
			A prova (painel ao lado da edição) e o export chamam o mesmo lower/render
			via <code>$lib/export</code> (WASM: <code>layoutJson</code> /
			<code>renderPdf</code>).
		</li>
	</ol>

	<h2>Prova lado a lado</h2>
	<p>
		UX desejada: à esquerda, edição interativa; à direita, prova de impressão
		(IR → PDF por página), com rótulos claros (“Edição” vs “Prova”). Cada
		<code>IrPage</code> aparece como uma folha A4 empilhada — o mesmo pipeline
		que gera o PDF final, uma folha por página, não um preview CSS da mancha.
		Divergências e overflow aparecem na prova com diagnostics — não como PDF
		“quase certo” sem aviso. O miolo CSS não precisa ser substituído no dia 1;
		a prova valida a arquitetura enquanto a edição continua rica.
	</p>

	<h2>O que reaproveitamos do spike</h2>
	<ul>
		<li>Artefatos WASM pinados e <code>diagramadorClient</code>.</li>
		<li>Faces Roboto em <code>static/fonts/</code>.</li>
		<li>
			<code>measure.ts</code> (alturas a partir da DisplayList) e utilitários
			de imagem/unidades.
		</li>
		<li>Manual técnico em <code>/docs</code> (este capítulo atualizado).</li>
	</ul>
	<p>
		O adaptador monolítico <code>tiptapToDiagramador</code> / registry de
		mapeadores da exploração <strong>não</strong> é o caminho adiante; lições
		dele (fail-closed, aninhamento, overflow com sinal) alimentam o compile da
		representação intermediária. Rebuild do WASM:
		<code>bun run export:wasm</code> (pin em
		<code>MATERIAL_EDITOR_PIN.txt</code>). Ver também
		<code>src/lib/ir/README.md</code>, <code>src/lib/export/README.md</code> e
		<code>search/07</code>.
	</p>
</article>
