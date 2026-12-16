<script lang="ts">
	import type { QueryResult } from '#lib/sql/engine.ts';
	let { result, max = 100 }: { result: QueryResult; max?: number } = $props();
</script>

<div class="overflow-x-auto rounded-box border border-base-300 bg-base-100">
	<table class="table table-zebra table-sm">
		<thead>
			<tr>
				{#each result.columns as c}<th class="font-mono text-primary">{c}</th>{/each}
			</tr>
		</thead>
		<tbody>
			{#each result.rows.slice(0, max) as row}
				<tr>
					{#each row as v}
						<td class="font-mono">{#if v === null}<span class="italic opacity-50">NULL</span>{:else}{v}{/if}</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
	<div class="px-3 py-1 text-xs opacity-60">
		{result.rows.length} ligne{result.rows.length > 1 ? 's' : ''}{result.rows.length > max ? ` (on en affiche ${max})` : ''}
	</div>
</div>
