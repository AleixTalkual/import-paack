<script setup lang="ts">
import { ref, computed } from 'vue';
import type { SqlFile } from '@/types';

interface Props {
	files: SqlFile[];
}

type Emits = (e: 'download', payload: { name: string; content: string }) => void;

defineProps<Props>();
const emit = defineEmits<Emits>();

const expandedFiles = ref<Set<string>>(new Set());
const copiedFile = ref<string | null>(null);

function toggleExpand(fileName: string) {
	if (expandedFiles.value.has(fileName)) {
		expandedFiles.value.delete(fileName);
	} else {
		expandedFiles.value.add(fileName);
	}
}

function isExpanded(fileName: string): boolean {
	return expandedFiles.value.has(fileName);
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

const previewContent = computed(() => {
	return (content: string) => {
		const lines = content.split('\n').slice(0, 15).join('\n');
		return highlightSql(lines);
	};
});
</script>

<template>
	<div class="file-list-container">
		<div class="list-header">
			<h2 class="title">Scripts SQL generados</h2>
			<p class="subtitle"> {{ files.length }} {{ files.length === 1 ? 'archivo' : 'archivos' }} listos para ejecutar</p>
		</div>

		<div v-if="files.length === 0" class="no-files">
			<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
				<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
				<polyline points="14 2 14 8 20 8"></polyline>
			</svg>
			<p>No hay cambios que generar</p>
		</div>

		<div v-else class="files">
			<div
				v-for="file in files"
				:key="file.name"
				class="file-item"
			>
				<!-- File Header -->
				<div class="file-header" @click="toggleExpand(file.name)">
					<div class="file-info">
						<div class="file-icon">
							<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
								<polyline points="14 2 14 8 20 8"></polyline>
								<line x1="16" y1="13" x2="8" y2="13"></line>
								<line x1="16" y1="17" x2="8" y2="17"></line>
							</svg>
						</div>
						<div class="file-meta">
							<span class="file-name">{{ file.name }}</span>
							<span class="file-lines">{{ countLines(file.content) }} lineas</span>
						</div>
					</div>
					<div class="file-actions">
						<button
							class="action-btn copy-btn"
							:class="{ copied: copiedFile === file.name }"
							@click.stop="handleCopy(file)"
							:title="copiedFile === file.name ? 'Copiado!' : 'Copiar al portapapeles'"
						>
							<svg v-if="copiedFile === file.name" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<polyline points="20 6 9 17 4 12"></polyline>
							</svg>
							<svg v-else xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
								<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
							</svg>
						</button>
						<button
							class="action-btn download-btn"
							@click.stop="handleDownload(file)"
							title="Descargar archivo"
						>
							<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
								<polyline points="7 10 12 15 17 10"></polyline>
								<line x1="12" y1="15" x2="12" y2="3"></line>
							</svg>
						</button>
						<button
							class="action-btn expand-btn"
							:class="{ expanded: isExpanded(file.name) }"
							:title="isExpanded(file.name) ? 'Colapsar' : 'Expandir'"
						>
							<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<polyline points="6 9 12 15 18 9"></polyline>
							</svg>
						</button>
					</div>
				</div>

				<!-- Code Preview -->
				<div v-if="isExpanded(file.name)" class="code-preview">
					<div class="code-block">
						<pre><code v-html="previewContent(file.content)"></code></pre>
					</div>
					<p v-if="countLines(file.content) > 15" class="more-lines">
						... y {{ countLines(file.content) - 15 }} lineas mas
					</p>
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

.files {
	display: flex;
	flex-direction: column;
	gap: 1rem;
}

.file-item {
	background: var(--bg-tertiary);
	border: 1px solid var(--glass-border);
	border-radius: var(--radius-md);
	overflow: hidden;
	transition: all var(--transition-fast);
}

.file-item:hover {
	border-color: var(--accent);
}

.file-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 1rem 1.25rem;
	cursor: pointer;
}

.file-info {
	display: flex;
	align-items: center;
	gap: 0.75rem;
}

.file-icon {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 36px;
	height: 36px;
	background: var(--accent-muted);
	border-radius: var(--radius-sm);
	color: var(--accent);
}

.file-meta {
	display: flex;
	flex-direction: column;
}

.file-name {
	font-weight: 600;
	font-size: 0.95rem;
	color: var(--text-primary);
	font-family: var(--font-mono);
}

.file-lines {
	font-size: 0.8rem;
	color: var(--text-muted);
}

.file-actions {
	display: flex;
	align-items: center;
	gap: 0.5rem;
}

.action-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 32px;
	height: 32px;
	background: transparent;
	border: 1px solid var(--glass-border);
	border-radius: var(--radius-sm);
	color: var(--text-secondary);
	cursor: pointer;
	transition: all var(--transition-fast);
}

.action-btn:hover {
	background: var(--bg-elevated);
	color: var(--text-primary);
	border-color: var(--text-muted);
}

.copy-btn.copied {
	background: var(--success);
	border-color: var(--success);
	color: white;
}

.download-btn:hover {
	background: var(--accent);
	border-color: var(--accent);
	color: white;
}

.expand-btn {
	transition: transform var(--transition-fast);
}

.expand-btn.expanded {
	transform: rotate(180deg);
}

/* Code Preview */
.code-preview {
	border-top: 1px solid var(--glass-border);
	padding: 1rem 1.25rem;
	animation: slideDown 0.2s ease;
}

.code-block {
	background: var(--bg-primary);
	border: 1px solid var(--glass-border);
	border-radius: var(--radius-sm);
	padding: 1rem;
	overflow-x: auto;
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

.more-lines {
	text-align: center;
	color: var(--text-muted);
	font-size: 0.8rem;
	margin-top: 0.75rem;
	padding-top: 0.75rem;
	border-top: 1px dashed var(--glass-border);
}

@keyframes slideDown {
	from {
		opacity: 0;
		transform: translateY(-10px);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}
</style>
