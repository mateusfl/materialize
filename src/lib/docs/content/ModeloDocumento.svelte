<article class="docs-prose">
	<p class="lead">
		A fonte de verdade da <strong>edição</strong> é o JSON TipTap. O preview CSS
		no miolo do editor é a superfície de composição. A
		<strong>representação intermediária</strong> é a fonte de verdade visual para
		a prova e o PDF — ambas devem consumir o mesmo pipeline a partir dela.
	</p>

	<h2>Hierarquia TipTap</h2>
	<p>
		O schema raiz é um nó <code>doc</code> com uma ou mais páginas
		(<code>page+</code>). No modo flow, cada página contém blocos
		(<code>block+</code>). No modo freeform, objetos
		<code>freeformBlock+</code>.
	</p>
	<pre><code>doc
├─ attrs: version, pageDefaults
└─ content: page+
   └─ page
      ├─ attrs: mode, layout, margins, typography, header, footer…
      └─ content: block+  |  freeformBlock+</code></pre>

	<h2>pageDefaults e overrides</h2>
	<p>
		Defaults globais (A4, margens em mm, colunas, tipografia, header/footer)
		ficam em <code>doc.attrs.pageDefaults</code>. Páginas podem sobrescrever.
		O valor efetivo passa por <code>resolvePageSettings()</code> em
		<code>pageLayout.ts</code> — não leia attrs crus sem resolver.
	</p>

	<h2>Implicações</h2>
	<ul>
		<li>
			Outline, painel JSON e o compile para a representação intermediária leem a
			mesma árvore TipTap.
		</li>
		<li>
			Tokens visuais que o usuário escolhe (peso, tamanho, catálogo de bloco,
			rects freeform) devem viver no <strong>modelo</strong>; o CSS só
			reflete na edição; a representação intermediária resolve para impressão.
		</li>
		<li>
			Novo tipo de bloco exige: schema TipTap + superfície de edição e, quando
			for imprimível, regra de compile → representação intermediária
			(supported / degraded / unsupported com diagnostic).
		</li>
	</ul>
</article>
