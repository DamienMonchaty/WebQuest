<script lang="ts">
	import { onMount } from 'svelte';
	import { EditorView, basicSetup } from 'codemirror';
	import { EditorState, Prec } from '@codemirror/state';
	import { keymap } from '@codemirror/view';
	import { indentWithTab } from '@codemirror/commands';
	import { html } from '@codemirror/lang-html';
	import { css } from '@codemirror/lang-css';
	import { sql } from '@codemirror/lang-sql';
	import { javascript } from '@codemirror/lang-javascript';
	import { oneDark } from '@codemirror/theme-one-dark';

	let {
		value = $bindable(''),
		lang = 'html',
		readonly = false,
		minHeight = '220px',
		onrun
	}: { value?: string; lang?: 'html' | 'css' | 'sql' | 'js'; readonly?: boolean; minHeight?: string; onrun?: () => void } = $props();

	let el: HTMLDivElement;
	let view: EditorView | undefined;

	onMount(() => {
		view = new EditorView({
			doc: value,
			parent: el,
			extensions: [
				basicSetup,
				// Ctrl+Entrée = exécuter (prioritaire sur le raccourci de CodeMirror)
				Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => (onrun ? (onrun(), true) : false) }])),
				keymap.of([indentWithTab]),
				lang === 'html' ? html() : lang === 'css' ? css() : lang === 'sql' ? sql() : javascript(),
				oneDark,
				EditorView.lineWrapping,
				EditorState.tabSize.of(2),
				EditorState.readOnly.of(readonly),
				EditorView.theme({ '&': { minHeight }, '.cm-scroller': { minHeight } }),
				EditorView.updateListener.of((u) => {
					if (u.docChanged) value = u.state.doc.toString();
				})
			]
		});
		return () => view?.destroy();
	});

	// Si la valeur change de l'extérieur (bouton « Solution », « Recommencer »…)
	$effect(() => {
		const v = value;
		if (view && v !== view.state.doc.toString()) {
			view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: v } });
		}
	});
</script>

<div bind:this={el} class="h-full overflow-hidden rounded-b-box bg-[#282c34]"></div>
