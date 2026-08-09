import type { Component } from "svelte";
import BlocosLayouts from "./content/BlocosLayouts.svelte";
import ExportacaoPdf from "./content/ExportacaoPdf.svelte";
import ModeloDocumento from "./content/ModeloDocumento.svelte";
import ModosPagina from "./content/ModosPagina.svelte";
import PesquisaOpenspec from "./content/PesquisaOpenspec.svelte";
import ShellEditor from "./content/ShellEditor.svelte";
import TipografiaChrome from "./content/TipografiaChrome.svelte";
import VisaoGeral from "./content/VisaoGeral.svelte";

/** Mapa slug → componente de conteúdo do capítulo. */
export const CHAPTER_CONTENT: Record<string, Component> = {
	"visao-geral": VisaoGeral,
	"modelo-documento": ModeloDocumento,
	"shell-editor": ShellEditor,
	"modos-pagina": ModosPagina,
	"blocos-layouts": BlocosLayouts,
	"tipografia-chrome": TipografiaChrome,
	"exportacao-pdf": ExportacaoPdf,
	"pesquisa-openspec": PesquisaOpenspec,
};
