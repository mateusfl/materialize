<article class="docs-prose">
	<p class="lead">
		Nem toda decisão importante está apenas no código. O repositório guarda o
		<em>porquê</em> das escolhas em notas de pesquisa e o <em>o quê</em>
		rastreável das mudanças de produto em OpenSpec.
	</p>

	<h2>Notas em search/</h2>
	<p>
		A pasta <code>search/</code> concentra notas que fundamentam escolhas de
		produto e de arquitetura: panorama do mercado de materiais didáticos,
		padrões TipTap, tipologia de blocos alinhada à BNCC, uso do Pretext, pivot
		para o modo freeform e a investigação de fidelidade do PDF (hoje pivotada para
		representação intermediária + prova). Quando surgir a pergunta “por que edição e PDF ainda
		divergem?”, o caminho natural é <code>search/07</code> e o capítulo
		<em>Representação intermediária, prova e PDF</em> deste manual.
	</p>

	<h2>Pretext</h2>
	<p>
		A biblioteca <code>@chenglou/pretext</code> mede texto e calcula quebras de
		linha com ajuda de um <code>OffscreenCanvas</code>. No Materialize ela
		aparece no modo freeform: serve para o wrap de texto ao redor de imagens e
		para o reflow das linhas quando a geometria muda. A fachada de integração
		fica em <code>$lib/editor/freeform/</code>.
	</p>
	<p>
		O Pretext <strong>não</strong> é o motor de PDF. Quem calcula o layout e
		emite o arquivo PDF é o diagramador (WASM). A chamada
		<code>prepare()</code> do Pretext — a etapa que prepara métricas de fonte
		e layout para a medição de texto — é computacionalmente cara. Por isso o
		código mantém cache desses resultados e só dispara de novo a operação de
		reflow quando o texto ou a fonte de fato mudam, evitando recomputar a
		cada frame da interface.
	</p>

	<h2>OpenSpec</h2>
	<p>
		As specs vivas do produto ficam em <code>openspec/specs/</code>. As
		mudanças em andamento ficam em <code>openspec/changes/</code> — por
		exemplo, o canvas freeform e os sidebars de página. A exploração do adaptador
		TipTap→diagramador ficou na branch <code>explore/pdf-export-fidelity</code>;
		o trabalho de produto da representação intermediária segue em
		<code>feat/page-ir</code>. Alterações de produto devem deixar rastros em
		OpenSpec.
	</p>

	<h2>Como usar este manual</h2>
	<p>
		Na primeira visita, leia os capítulos na ordem da sidebar. Depois, trate-os
		como um mapa: cada seção aponta para diretórios e arquivos âncora onde o
		comportamento está implementado. Quando o código divergir do texto, atualize
		o capítulo correspondente. O manual só continua útil se acompanhar a
		evolução do repositório.
	</p>
</article>
