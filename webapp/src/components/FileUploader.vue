<script setup lang="ts">
interface Props {
	file: File | null;
	isDragging: boolean;
	isLoading: boolean;
}

interface Emits {
	(e: 'update:file', value: File | null): void;
	(e: 'update:dragging', value: boolean): void;
	(e: 'process'): void;
}

defineProps<Props>();
const emit = defineEmits<Emits>();

const formats = [
	{ ext: '.xlsx', label: 'Excel', icon: 'xlsx' },
	{ ext: '.xls', label: 'Excel', icon: 'xls' },
	{ ext: '.csv', label: 'CSV', icon: 'csv' },
];

function formatFileSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function handleDragOver(e: DragEvent) {
	e.preventDefault();
	emit('update:dragging', true);
}

function handleDragLeave(e: DragEvent) {
	e.preventDefault();
	emit('update:dragging', false);
}

function handleDrop(e: DragEvent) {
	e.preventDefault();
	emit('update:dragging', false);
	const files = e.dataTransfer?.files;
	if (files && files.length > 0) {
		const file = files[0];
		if (file) {
			emit('update:file', file);
		}
	}
}

function handleFileSelect(e: Event) {
	const target = e.target as HTMLInputElement;
	if (target.files && target.files.length > 0) {
		const file = target.files[0];
		if (file) {
			emit('update:file', file);
		}
	}
}

function handleClear() {
	emit('update:file', null);
}

function handleProcess() {
	emit('process');
}
</script>

<template>
	<div class="file-uploader">
		<div
			class="drop-zone"
			:class="{ 'drag-over': isDragging, 'has-file': !!file }"
			@dragover="handleDragOver"
			@dragleave="handleDragLeave"
			@drop="handleDrop"
		>
			<template v-if="!file">
				<!-- Upload Icon -->
				<div class="upload-icon-wrapper">
					<div class="upload-icon">
						<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
							<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
							<polyline points="17 8 12 3 7 8"></polyline>
							<line x1="12" y1="3" x2="12" y2="15"></line>
						</svg>
					</div>
				</div>

				<p class="drop-hint">Arrastra tu archivo aqui</p>
				<p class="or">o</p>

				<label class="file-label">
					<input type="file" accept=".xlsx,.xls,.csv" @change="handleFileSelect" />
					<span>Seleccionar archivo</span>
				</label>

				<!-- Format Badges -->
				<div class="format-badges">
					<span
						v-for="format in formats"
						:key="format.ext"
						class="format-badge"
					>
						{{ format.ext }}
					</span>
				</div>

				<!-- Privacy Note -->
				<div class="privacy-note">
					<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
						<path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
					</svg>
					La información de rutas se procesa en tu sesión y no se almacena en servidores externos.
				</div>
			</template>

			<template v-else>
				<!-- File Selected -->
				<div class="file-preview">
					<div class="file-icon-large">
						<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
							<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
							<polyline points="14 2 14 8 20 8"></polyline>
							<line x1="16" y1="13" x2="8" y2="13"></line>
							<line x1="16" y1="17" x2="8" y2="17"></line>
						</svg>
					</div>
					<p class="file-name">{{ file.name }}</p>
					<p class="file-size">{{ formatFileSize(file.size) }}</p>
					<button class="clear-btn" @click="handleClear" type="button">
						<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
							<line x1="18" y1="6" x2="6" y2="18"></line>
							<line x1="6" y1="6" x2="18" y2="18"></line>
						</svg>
						Cambiar archivo
					</button>
				</div>
			</template>
		</div>

		<!-- Process Button -->
		<button
			v-if="file"
			class="process-btn"
			:disabled="isLoading"
			@click="handleProcess"
		>
			<span v-if="isLoading" class="loading">
				<span class="spinner"></span>
				Analizando archivo...
			</span>
			<span v-else>
				<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<polygon points="5 3 19 12 5 21 5 3"></polygon>
				</svg>
				Generar Script
			</span>
		</button>
	</div>
</template>

<style scoped>
.file-uploader {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 1.5rem;
	width: 100%;
}

.drop-zone {
	width: 100%;
	padding: 2.5rem 2rem;
	border: 2px dashed var(--glass-border);
	border-radius: var(--radius-lg);
	text-align: center;
	background: var(--bg-tertiary);
	transition: all var(--transition-normal);
	position: relative;
	overflow: hidden;
}

.drop-zone::before {
	content: '';
	position: absolute;
	inset: 0;
	background: linear-gradient(135deg, var(--accent-muted) 0%, transparent 50%);
	opacity: 0;
	transition: opacity var(--transition-normal);
}

.drop-zone.drag-over {
	border-color: var(--accent);
	background: var(--bg-secondary);
	animation: pulse-border 1.5s ease-in-out infinite;
}

.drop-zone.drag-over::before {
	opacity: 1;
}

@keyframes pulse-border {
	0%, 100% {
		border-color: var(--accent);
		box-shadow: 0 0 0 0 var(--accent-muted);
	}
	50% {
		border-color: var(--accent-hover);
		box-shadow: 0 0 20px 4px var(--accent-muted);
	}
}

.drop-zone.drag-over .upload-icon {
	transform: translateY(-5px);
	color: var(--accent);
}

.drop-zone.has-file {
	border-style: solid;
	border-color: var(--accent);
	background: var(--bg-secondary);
}

.upload-icon-wrapper {
	margin-bottom: 1rem;
}

.upload-icon {
	color: var(--text-muted);
	transition: all var(--transition-normal);
	display: inline-flex;
}

.drop-hint {
	color: var(--text-primary);
	font-weight: 500;
	font-size: 1.1rem;
	margin-bottom: 0.5rem;
}

.or {
	margin: 0.5rem 0;
	font-size: 0.85rem;
	color: var(--text-muted);
}

.file-label {
	position: relative;
	display: inline-flex;
	align-items: center;
	gap: 0.5rem;
	padding: 0.75rem 1.5rem;
	background: linear-gradient(135deg, var(--accent) 0%, #059669 100%);
	color: white;
	border-radius: var(--radius-md);
	font-weight: 500;
	cursor: pointer;
	transition: all var(--transition-fast);
	box-shadow: 0 4px 12px var(--accent-glow);
}

.file-label:hover {
	transform: translateY(-1px);
	box-shadow: 0 6px 16px var(--accent-glow);
}

.file-label:active {
	transform: translateY(0);
}

.file-label input {
	position: absolute;
	width: 1px;
	height: 1px;
	padding: 0;
	margin: -1px;
	overflow: hidden;
	clip: rect(0, 0, 0, 0);
	white-space: nowrap;
	border: 0;
}

.format-badges {
	display: flex;
	justify-content: center;
	gap: 0.5rem;
	margin-top: 1.5rem;
}

.format-badge {
	padding: 0.35rem 0.65rem;
	background: var(--bg-elevated);
	border: 1px solid var(--glass-border);
	border-radius: var(--radius-sm);
	font-family: var(--font-mono);
	font-size: 0.75rem;
	font-weight: 500;
	color: var(--text-secondary);
}

.privacy-note {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 0.4rem;
	margin-top: 1.5rem;
	padding-top: 1rem;
	border-top: 1px solid var(--glass-border);
	font-size: 0.8rem;
	color: var(--text-muted);
}

.privacy-note svg {
	color: var(--accent);
}

/* File Selected State */
.file-preview {
	display: flex;
	flex-direction: column;
	align-items: center;
	animation: scaleIn 0.3s ease;
}

.file-icon-large {
	color: var(--accent);
	margin-bottom: 1rem;
	padding: 1rem;
	background: var(--accent-muted);
	border-radius: var(--radius-md);
}

.file-name {
	font-weight: 600;
	font-size: 1.1rem;
	word-break: break-all;
	color: var(--text-primary);
	max-width: 100%;
}

.file-size {
	font-size: 0.85rem;
	color: var(--text-secondary);
	margin-top: 0.25rem;
	font-family: var(--font-mono);
}

.clear-btn {
	display: flex;
	align-items: center;
	gap: 0.4rem;
	margin-top: 1.25rem;
	padding: 0.5rem 1rem;
	background: transparent;
	border: 1px solid var(--glass-border);
	border-radius: var(--radius-sm);
	cursor: pointer;
	color: var(--text-secondary);
	font-size: 0.9rem;
	transition: all var(--transition-fast);
}

.clear-btn:hover {
	border-color: var(--error);
	color: var(--error);
	background: rgba(239, 68, 68, 0.1);
}

/* Process Button */
.process-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 0.5rem;
	width: 100%;
	max-width: 320px;
	padding: 1rem 2rem;
	background: linear-gradient(135deg, var(--accent) 0%, #059669 100%);
	color: white;
	border: none;
	border-radius: var(--radius-md);
	font-size: 1rem;
	font-weight: 600;
	cursor: pointer;
	transition: all var(--transition-fast);
	box-shadow: 0 4px 16px var(--accent-glow);
}

.process-btn:hover:not(:disabled) {
	transform: translateY(-2px);
	box-shadow: 0 6px 24px var(--accent-glow);
}

.process-btn:active:not(:disabled) {
	transform: translateY(0);
}

.process-btn:disabled {
	opacity: 0.7;
	cursor: not-allowed;
	box-shadow: none;
}

.loading {
	display: flex;
	align-items: center;
	gap: 0.5rem;
}

.spinner {
	width: 18px;
	height: 18px;
	border: 2px solid rgba(255, 255, 255, 0.3);
	border-top-color: white;
	border-radius: 50%;
	animation: spin 0.8s linear infinite;
}

@keyframes spin {
	to {
		transform: rotate(360deg);
	}
}

@keyframes scaleIn {
	from {
		opacity: 0;
		transform: scale(0.95);
	}
	to {
		opacity: 1;
		transform: scale(1);
	}
}
</style>
