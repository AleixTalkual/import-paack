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

function isZero(key: keyof Summary, summary: Summary): boolean {
	return summary[key] === 0;
}
</script>

<template>
	<div class="results-summary">
		<div class="stats-grid">
			<div
				v-for="stat in stats"
				:key="stat.key"
				class="stat-card"
				:class="[`stat-${stat.color}`, { 'is-zero': isZero(stat.key, summary) }]"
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
	width: 100%;
}

/* Minimal Data Ribbon - No borders */
.stats-grid {
	display: flex;
	align-items: stretch;
	gap: 0;
	border-radius: var(--radius-lg);
	overflow: hidden;
}

.stat-card {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 0.25rem;
	padding: 1.5rem 1rem;
	transition: all var(--transition-fast);
	position: relative;
}

.stat-card:not(:last-child)::after {
	content: '';
	position: absolute;
	right: 0;
	top: 25%;
	height: 50%;
	width: 1px;
	background: var(--glass-border-subtle);
}

.stat-card:hover {
	background: var(--bg-tertiary);
}

/* Hero Numbers */
.stat-value {
	display: block;
	font-size: 2rem;
	font-weight: 600;
	font-family: var(--font-mono);
	color: var(--text-primary);
	line-height: 1.1;
	letter-spacing: -0.02em;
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

/* Zero state - muted gray */
.stat-card.is-zero .stat-value,
.stat-card.is-zero .stat-label {
	color: var(--text-muted);
	opacity: 0.5;
}

.stat-label {
	display: block;
	font-size: 0.75rem;
	color: var(--text-secondary);
	font-weight: 500;
	text-transform: uppercase;
	letter-spacing: 0.05em;
}

/* Responsive */
@media (max-width: 768px) {
	.stats-grid {
		flex-direction: column;
		gap: 1px;
		background: var(--bg-tertiary);
	}

	.stat-card:not(:last-child)::after {
		display: none;
	}

	.stat-card {
		background: var(--bg-console-surface);
		padding: 1.25rem;
	}

	.stat-value {
		font-size: 1.75rem;
	}
}
</style>
