<!--
	Conteúdo do capítulo: Visão geral.
	Prosa técnica completa — documentação para leitura humana.
-->
<article class="docs-prose">
	<p class="lead">
		Materialize é um editor web de materiais didáticos. Na interface, o chrome da
		aplicação funciona como bancada de trabalho: toolbars, sidebars e painéis
		recuam visualmente para que o centro da tela seja ocupado pela pilha de páginas
		A4. O autor edita em TipTap (JSON → blocos, com página livre para composições
		ambiciosas); a <strong>verdade visual</strong> do que será impresso é uma
		representação intermediária (IR); o PDF e a prova lado a lado saem do mesmo
		pipeline de render (diagramador em WebAssembly).
	</p>

	<h2>Quatro papéis, uma promessa</h2>
	<p>
		A promessa de produto é edição e saída PDF o mais próximas possível —
		idealmente iguais. Para isso separamos papéis que antes estavam misturados no
		preview CSS:
	</p>
	<ul>
		<li>
			<strong>Edição.</strong> TipTap (ProseMirror) guarda
			<code>doc → page+ → blocos | freeformBlock+</code>. Esse JSON é a fonte de
			verdade do que o autor e as IAs criaram — estrutura escalável e amigável a
			agentes.
		</li>
		<li>
			<strong>Superfície de composição (CSS).</strong> A página A4 no navegador
			(<code>794×1123 px</code>, escala visual <code>0.85</code>) continua sendo
			onde se escreve, arrasta e configura. O CSS reflete tokens do modelo; não é
			mais a autoridade do “é assim que imprime”.
		</li>
		<li>
			<strong>Representação intermediária (IR).</strong> Documento de página
			resolvido (caixas, chrome, tipografia, diagnostics) em
			<code>$lib/ir</code>. Flow e freeform entram no mesmo envelope. É a
			autoridade visual compartilhada pela prova e pelo PDF.
		</li>
		<li>
			<strong>Render.</strong> O crate <strong>diagramador</strong> (repo irmão
			<code>material-editor</code>), via WASM em <code>$lib/export</code>, baixa a
			representação intermediária para DisplayList/PDF. Medição e tipografia de
			impressão vivem aqui.
		</li>
	</ul>

	<h2>Onde mora o quê</h2>
	<ul>
		<li>
			<code>$lib/editor</code> — domínio TipTap: nodes, extensions, freeform,
			utilitários de página.
		</li>
		<li>
			<code>$lib/components/editor</code> — shell da aplicação (sidebar, painéis,
			toolbars).
		</li>
		<li>
			<code>$lib/components/ui</code> — primitivos shadcn-svelte (preset Vega).
		</li>
		<li>
			<code>$lib/ir</code> — tipos e (em seguida) compile TipTap → representação
			intermediária.
		</li>
		<li>
			<code>$lib/export</code> — cliente WASM, fontes, medida a partir da
			DisplayList; não é mais a ponte monolítica TipTap→PDF do spike.
		</li>
	</ul>

	<h2>Stack</h2>
	<p>
		SvelteKit 2, Svelte 5, TipTap 3, Tailwind 4. Tipografia da página e do PDF:
		Roboto (pesos estáticos para o WASM). Inter Variable só no chrome da bancada.
	</p>
</article>
