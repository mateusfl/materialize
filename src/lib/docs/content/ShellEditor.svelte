<article class="docs-prose">
	<p class="lead">
		A interface do editor e a lógica TipTap não ficam no mesmo lugar do
		repositório. Essa separação evita que NodeViews, painéis e regras de
		ProseMirror se misturem num único emaranhado de Svelte e schema.
	</p>

	<h2>Shell</h2>
	<p>
		O componente <code>TipTap.svelte</code>, em
		<code>$lib/components/editor</code>, monta a composição da aplicação: a
		instância do <code>Editor</code>, a sidebar com a árvore do documento e os
		painéis, o bubble menu de formatação, o painel JSON e o fluxo de exportação
		PDF. Esse arquivo orquestra a bancada; ele não define o schema do documento.
	</p>

	<h2>Domínio</h2>
	<p>
		O arquivo <code>createExtensions.ts</code> registra os nodes (Page,
		ColumnLayout, Callout, FreeformBlock e demais), os plugins (indicador de
		overflow, slash commands, drag handle) e o documento estendido. As definições
		de nodes e os NodeViews Svelte ficam em <code>$lib/editor/nodes</code>; os
		plugins ficam em <code>$lib/editor/extensions</code>.
	</p>

	<h2>Convenções</h2>
	<ul>
		<li>
			A lógica de ProseMirror e TipTap deve permanecer em
			<code>$lib/editor</code>.
		</li>
		<li>
			Os componentes de interface reutilizáveis devem permanecer em
			<code>$lib/components/ui</code>, instalados via shadcn-svelte.
		</li>
		<li>
			A composição específica da aplicação — sidebars, painéis e toolbars do
			editor — deve permanecer em <code>$lib/components/editor</code>.
		</li>
		<li>
			O arquivo <code>blockDragHandle.ts</code> permanece em DOM nativo porque o
			DragHandle do TipTap exige isso. Não vale reescrevê-lo em Svelte sem um
			motivo técnico claro.
		</li>
	</ul>
</article>
