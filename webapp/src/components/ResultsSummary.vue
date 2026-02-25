<script setup lang="ts">
import type { Summary } from '@/types';

interface Props {
	summary: Summary;
}

defineProps<Props>();

interface Stat {
	key: keyof Summary;
	label: string;
	color: 'default' | 'accent' | 'success' | 'error' | 'warning';
	prefix: string;
}

const stats: Stat[] = [
	{ key: 'currentCount', label: 'Locations actuales', color: 'default', prefix: '' },
	{ key: 'newCount', label: 'Locations nuevos', color: 'accent', prefix: '' },
	{ key: 'toAdd', label: 'Por añadir', color: 'success', prefix: '+' },
	{ key: 'toRemove', label: 'Por eliminar', color: 'error', prefix: '-' },
	{ key: 'toUpdate', label: 'Por actualizar', color: 'warning', prefix: '' },
];

function formatNumber(num: number): string {
	return num.toLocaleString();
}
</script>

<template>
	<div class="results-summary">
		<div class="summary-header">
			<h2 class="title">Resumen del análisis</h2>
			<p class="subtitle">Se han detectado los siguientes cambios en tu base de datos</p>
		</div>

		<div class="stats-grid">
			<div
				v-for="stat in stats"
				:key="stat.key"
				class="stat-card"
				:class="`stat-${stat.color}`"
			>
				<div class="stat-icon">
					<svg v-if="stat.color === 'success'" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<line x1="12" y1="5" x2="12" y2="19"></line>
						<line x1="5" y1="12" x2="19" y2="12"></line>
					</svg>
					<svg v-else-if="stat.color === 'error'" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<line x1="5" y1="12" x2="19" y2="12"></line>
					</svg>
					<svg v-else-if="stat.color === 'warning'" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M12 20h9"></path>
						<path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
					</svg>
					<svg v-else-if="stat.color === 'accent'" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
						<polyline points="14 2 14 8 20 8"></polyline>
					</svg>
					<svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
						<line x1="3" y1="9" x2="21" y2="9"></line>
						<line x1="9" y1="21" x2="9" y2="9"></line>
					</svg>
				</div>
				<div class="stat-content">
					<span class="stat-value">
						{{ stat.prefix }}{{ formatNumber(summary[stat.key]) }}
					</span>
					<span class="stat-label">{{ stat.label }}</span>
				</div>
			</div>
		</div>
	</div>
</template>

<style scoped>
.results-summary {
	width: 100%;
}

.summary-header {
	margin-bottom: 1.5rem;
}

.title {
	color: var(--text-primary);
	font-size: 1.25rem;
	font-weight: 600;
	margin-bottom: 0.25rem;
}

.subtitle {
	color: var(--text-secondary);
	font-size: 0.9rem;
}

.stats-grid {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
	gap: 1rem;
}

.stat-card {
	display: flex;
	align-items: center;
	gap: 1rem;
	padding: 1rem 1.25rem;
	background: var(--bg-tertiary);
	border: 1px solid var(--glass-border);
	border-radius: var(--radius-md);
	transition: all var(--transition-fast);
}

.stat-card:hover {
	transform: translateY(-2px);
	box-shadow: var(--shadow-md);
}

.stat-icon {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 40px;
	height: 40px;
	border-radius: var(--radius-sm);
	flex-shrink: 0;
}

.stat-default .stat-icon {
	background: var(--bg-elevated);
	color: var(--text-secondary);
}

.stat-accent .stat-icon {
	background: var(--accent-muted);
	color: var(--accent);
}

.stat-success .stat-icon {
	background: rgba(34, 197, 94, 0.15);
	color: var(--success);
}

.stat-error .stat-icon {
	background: rgba(239, 68, 68, 0.15);
	color: var(--error);
}

.stat-warning .stat-icon {
	background: rgba(245, 158, 11, 0.15);
	color: var(--warning);
}

.stat-content {
	display: flex;
	flex-direction: column;
}

.stat-value {
	display: block;
	font-size: 1.5rem;
	font-weight: 700;
	font-family: var(--font-mono);
	color: var(--text-primary);
	line-height: 1.2;
}

.stat-default .stat-value {
	color: var(--text-primary);
}

.stat-accent .stat-value {
	color: var(--accent);
}

.stat-success .stat-value {
	color: var(--success);
}

.stat-error .stat-value {
	color: var(--error);
}

.stat-warning .stat-value {
	color: var(--warning);
}

.stat-label {
	display: block;
	font-size: 0.8rem;
	color: var(--text-secondary);
	margin-top: 0.15rem;
}
</style>
