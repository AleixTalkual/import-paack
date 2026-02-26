<script setup lang="ts">
import { ref, computed } from 'vue';
import type { SqlFile } from '@/types';

interface Props {
	files: SqlFile[];
}

type Emits = (e: 'download', payload: { name: string; content: string }) => void;

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const activeTab = ref(0);
const copiedFile = ref<string | null>(null);

function selectTab(index: number) {
	activeTab.value = index;
}

function getActiveFile(): SqlFile | undefined {
	return props.files[activeTab.value];
}

function countLines(content: string): number {
	return content.split('\n').filter((line) => line.trim()).length;
}

function handleDownload(file: SqlFile) {
	emit('download', { name: file.name, content: file.content });
}

async function handleCopy(file: SqlFile) {
	try {
		await navigator.clipboard.writeText(file.content);
		copiedFile.value = file.name;
		setTimeout(() => {
			copiedFile.value = null;
		}, 2000);
	} catch (err) {
		console.error('Failed to copy:', err);
	}
}

// Simple SQL syntax highlighting
function highlightSql(content: string): string {
	const lines = content.split('\n');
	return lines
		.map((line) => {
			let highlighted = line
				// Keywords
				.replace(/\b(INSERT|UPDATE|DELETE|SELECT|FROM|WHERE|JOIN|LEFT|RIGHT|INNER|OUTER|ON|AND|OR|NOT|IN|IS|NULL|AS|ORDER|BY|GROUP|HAVING|LIMIT|OFFSET|UNION|ALL|DISTINCT|INTO|VALUES|SET|CREATE|TABLE|ALTER|DROP|INDEX|VIEW|PROCEDURE|FUNCTION|TRIGGER|IF|ELSE|THEN|END|CASE|WHEN|BEGIN|DECLARE|EXEC|EXECUTE|GRANT|REVOKE|COMMIT|ROLLBACK|PRIMARY|KEY|FOREIGN|REFERENCES|UNIQUE|CHECK|DEFAULT|CONSTRAINT|CASCADE|RESTRICT)\b/gi, '<span class="sql-keyword">$1</span>')
				// Data types
				.replace(/\b(INT|INTEGER|BIGINT|SMALLINT|TINYINT|FLOAT|DOUBLE|DECIMAL|NUMERIC|VARCHAR|CHAR|TEXT|NVARCHAR|NCHAR|NTEXT|DATE|TIME|DATETIME|TIMESTAMP|BOOLEAN|BOOL|BINARY|VARBINARY|BLOB|CLOB|UUID|JSON|JSONB|XML|SERIAL|BIGSERIAL|MONEY|REAL)\b/gi, '<span class="sql-type">$1</span>')
				// Strings
				.replace(/'([^']*)'/g, '<span class="sql-string">\'$1\'</span>')
				// Numbers
				.replace(/\b(\d+)\b/g, '<span class="sql-number">$1</span>')
				// Comments
				.replace(/(--.*$)/gm, '<span class="sql-comment">$1</span>');

			return `<span class="sql-line">${highlighted}</span>`;
		})
		.join('\n');
}

const highlightedContent = computed(() => {
	const file = getActiveFile();
	if (!file) return '';
	return highlightSql(file.content);
});
</script>

<template>
	<div class="file-list-container">
		<div class="list-header">
			<h2 class="title">Scripts SQL</h2>
			<p class="subtitle">{{ files.length }} {{ files.length === 1 ? 'archivo' : 'archivos' }} listo{{ files.length === 1 ? '' : 's' }}</p>
		</div>

		<div v-if="files.length === 0" class="no-files">
			<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
				<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
				<polyline points="14 2 14 8 20 8"></polyline>
			</svg>
			<p>No hay cambios que generar</p>
		</div>

		<!-- Tabs Navigation -->
		<div v-else class="tabs-container">
			<div class="tabs-nav">
				<button
					v-for="(file, index) in files"
					:key="file.name"
					class="tab-btn"
					:class="{ active: activeTab === index }"
					@click="selectTab(index)"
				>
					<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
						<polyline points="14 2 14 8 20 8"></polyline>
					</svg>
					<span class="tab-name">{{ file.name }}</span>
				</button>
			</div>

			<!-- Code View -->
			<div v-if="getActiveFile()" class="code-view">
				<div class="code-toolbar">
					<span class="file-info">{{ countLines(getActiveFile()!.content) }} lineas</span>
					<div class="toolbar-actions">
						<button
							class="toolbar-btn"
							:class="{ copied: copiedFile === getActiveFile()?.name }"
							@click="handleCopy(getActiveFile()!)"
						>
							<svg v-if="copiedFile === getActiveFile()?.name" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<polyline points="20 6 9 17 4 12"></polyline>
							</svg>
							<svg v-else xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
								<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
							</svg>
							<span>{{ copiedFile === getActiveFile()?.name ? 'Copiado' : 'Copiar' }}</span>
						</button>
						<button
							class="toolbar-btn primary"
							@click="handleDownload(getActiveFile()!)"
						>
							<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
								<polyline points="7 10 12 15 17 10"></polyline>
								<line x1="12" y1="15" x2="12" y2="3"></line>
							</svg>
							<span>Descargar</span>
						</button>
					</div>
				</div>

				<div class="code-block">
					<pre><code v-html="highlightedContent"></code></pre>
				</div>
			</div>
		</div>
	</div>
</template>

<style scoped>
.file-list-container {
	width: 100%;
}

.list-header {
	margin-bottom: 1.25rem;
}

.title {
	color: var(--text-primary);
	font-size: 1.125rem;
	font-weight: 600;
	margin-bottom: 0.125rem;
}

.subtitle {
	color: var(--text-secondary);
	font-size: 0.85rem;
}

.no-files {
	text-align: center;
	color: var(--text-secondary);
	padding: 3rem 2rem;
	background: var(--bg-tertiary);
	border: 1px solid var(--glass-border);
	border-radius: var(--radius-lg);
}

.no-files svg {
	color: var(--text-muted);
	margin-bottom: 1rem;
}

/* Tabs */
.tabs-container {
	background: var(--bg-tertiary);
	border: 1px solid var(--glass-border-subtle);
	border-radius: var(--radius-lg);
	overflow: hidden;
}

.tabs-nav {
	display: flex;
	background: var(--bg-elevated);
	border-bottom: 1px solid var(--glass-border-subtle);
	overflow-x: auto;
}

.tab-btn {
	display: flex;
	align-items: center;
	gap: 0.5rem;
	padding: 0.75rem 1rem;
	background: none;
	border: none;
	color: var(--text-secondary);
	font-size: 0.85rem;
	cursor: pointer;
	transition: all var(--transition-fast);
	white-space: nowrap;
	position: relative;
}

.tab-btn:hover {
	color: var(--text-primary);
	background: rgba(255, 255, 255, 0.03);
}

.tab-btn.active {
	color: var(--accent);
	background: transparent;
}

.tab-btn.active::after {
	content: '';
	position: absolute;
	bottom: 0;
	left: 0;
	right: 0;
	height: 2px;
	background: var(--accent);
}

.tab-name {
	font-family: var(--font-mono);
	font-size: 0.8rem;
}

/* Code View */
.code-view {
	padding: 0;
}

.code-toolbar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0.75rem 1rem;
	background: var(--bg-elevated);
	border-bottom: 1px solid var(--glass-border-subtle);
}

.file-info {
	color: var(--text-muted);
	font-size: 0.8rem;
}

.toolbar-actions {
	display: flex;
	gap: 0.5rem;
}

.toolbar-btn {
	display: flex;
	align-items: center;
	gap: 0.375rem;
	padding: 0.5rem 0.75rem;
	background: var(--bg-tertiary);
	border: 1px solid var(--glass-border-subtle);
	border-radius: var(--radius-sm);
	color: var(--text-secondary);
	font-size: 0.8rem;
	cursor: pointer;
	transition: all var(--transition-fast);
}

.toolbar-btn:hover {
	background: var(--bg-secondary);
	color: var(--text-primary);
	border-color: var(--text-muted);
}

.toolbar-btn.copied {
	background: var(--success);
	border-color: var(--success);
	color: white;
}

.toolbar-btn.primary {
	background: var(--accent);
	border-color: var(--accent);
	color: white;
}

.toolbar-btn.primary:hover {
	background: var(--accent-hover);
}

.code-block {
	background: #0a0a0a;
	padding: 1rem 1.25rem;
	overflow-x: auto;
	max-height: 400px;
	overflow-y: auto;
}

.code-block pre {
	margin: 0;
	font-family: var(--font-mono);
	font-size: 0.8rem;
	line-height: 1.6;
	white-space: pre;
}

.code-block code {
	color: var(--text-primary);
}

/* SQL Syntax Highlighting */
:deep(.sql-keyword) {
	color: #c792ea;
	font-weight: 600;
}

:deep(.sql-type) {
	color: #82aaff;
}

:deep(.sql-string) {
	color: #c3e88d;
}

:deep(.sql-number) {
	color: #f78c6c;
}

:deep(.sql-comment) {
	color: #546e7a;
	font-style: italic;
}

:deep(.sql-line) {
	display: block;
}

/* Responsive */
@media (max-width: 640px) {
	.tabs-nav {
		gap: 0;
	}

	.tab-btn {
		padding: 0.625rem 0.875rem;
	}

	.code-toolbar {
		flex-direction: column;
		gap: 0.75rem;
		align-items: stretch;
	}

	.toolbar-actions {
		justify-content: stretch;
	}

	.toolbar-btn {
		flex: 1;
		justify-content: center;
	}
}
</style>
