<script setup lang="ts">
import type { Summary } from '@/types';

interface Props {
	summary: Summary;
}

defineProps<Props>();

const stats = [
	{ key: 'currentCount', label: 'Locations actuales', color: 'default' },
	{ key: 'newCount', label: 'Locations nuevos', color: 'default' },
	{ key: 'toAdd', label: 'Por anadir', color: 'green', prefix: '+' },
	{ key: 'toRemove', label: 'Por eliminar', color: 'red', prefix: '-' },
	{ key: 'toUpdate', label: 'Por actualizar', color: 'orange', prefix: '' },
] as const;

function formatNumber(num: number): string {
	return num.toLocaleString();
}
</script>

<template>
	<div class="results-summary">
		<h2 class="title">Resumen</h2>
		<div class="stats">
			<div
				v-for="stat in stats"
				:key="stat.key"
				class="stat"
				:class="`stat-${stat.color}`"
			>
				<span class="stat-value">
					{{ stat.prefix }}{{ formatNumber(summary[stat.key]) }}
				</span>
				<span class="stat-label">{{ stat.label }}</span>
			</div>
		</div>
	</div>
</template>

<style scoped>
.results-summary {
	margin-bottom: 2rem;
}

.title {
	color: #2c3e50;
	margin-bottom: 1rem;
	font-size: 1.25rem;
	font-weight: 600;
}

.stats {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
	gap: 1rem;
}

.stat {
	background: #f5f5f5;
	padding: 1rem;
	border-radius: 8px;
	text-align: center;
}

.stat-green .stat-value {
	color: #22c55e;
}

.stat-red .stat-value {
	color: #ef4444;
}

.stat-orange .stat-value {
	color: #f59e0b;
}

.stat-value {
	display: block;
	font-size: 1.5rem;
	font-weight: 600;
	color: #2c3e50;
}

.stat-label {
	display: block;
	font-size: 0.85rem;
	color: #666;
	margin-top: 0.25rem;
}
</style>
