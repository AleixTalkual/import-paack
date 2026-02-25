<script setup lang="ts">
import type { File } from '@/types';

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

function formatFileSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function handleDragOver(e: DragEvent) {
	e.preventDefault();
	emit('update:dragging', true);
}

function handleDragLeave() {
	emit('update:dragging', false);
}

function handleDrop(e: DragEvent) {
	e.preventDefault();
	emit('update:dragging', false);
	const files = e.dataTransfer?.files;
	if (files && files.length > 0) {
		emit('update:file', files[0]);
	}
}

function handleFileSelect(e: Event) {
	const target = e.target as HTMLInputElement;
	if (target.files && target.files.length > 0) {
		emit('update:file', target.files[0]);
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
				<div class="upload-icon">
					<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
						<polyline points="17 8 12 3 7 8"></polyline>
						<line x1="12" y1="3" x2="12" y2="15"></line>
					</svg>
				</div>
				<p class="hint">Arrastra un archivo Excel aqui</p>
				<p class="or">o</p>
				<label class="file-label">
					<input type="file" accept=".xlsx,.xls" @change="handleFileSelect" />
					<span>Seleccionar archivo</span>
				</label>
			</template>

			<template v-else>
				<div class="file-icon">
					<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
						<polyline points="14 2 14 8 20 8"></polyline>
					</svg>
				</div>
				<p class="file-name">{{ file.name }}</p>
				<p class="file-size">{{ formatFileSize(file.size) }}</p>
				<button class="clear-btn" @click="handleClear" type="button">
					Cambiar archivo
				</button>
			</template>
		</div>

		<button
			v-if="file"
			class="process-btn"
			:disabled="isLoading"
			@click="handleProcess"
		>
			<span v-if="isLoading" class="loading">
				<span class="spinner"></span>
				Procesando...
			</span>
			<span v-else>Procesar archivo</span>
		</button>
	</div>
</template>

<style scoped>
.file-uploader {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 1.5rem;
}

.drop-zone {
	width: 100%;
	max-width: 500px;
	padding: 3rem;
	border: 2px dashed #ddd;
	border-radius: 12px;
	text-align: center;
	background: white;
	transition: all 0.2s ease;
}

.drop-zone.drag-over {
	border-color: #42b883;
	background: #f0fdf4;
}

.drop-zone.has-file {
	border-style: solid;
	border-color: #42b883;
}

.upload-icon,
.file-icon {
	color: #999;
	margin-bottom: 1rem;
}

.file-icon {
	color: #42b883;
}

.hint {
	color: #666;
	margin-bottom: 0.5rem;
}

.or {
	margin: 0.5rem 0;
	font-size: 0.9rem;
	color: #999;
}

.file-label {
	display: inline-block;
	padding: 0.75rem 1.5rem;
	background: #42b883;
	color: white;
	border-radius: 6px;
	cursor: pointer;
	transition: background 0.2s ease;
}

.file-label:hover {
	background: #359268;
}

.file-label input {
	display: none;
}

.file-name {
	font-weight: 500;
	word-break: break-all;
	color: #333;
}

.file-size {
	font-size: 0.85rem;
	color: #666;
	margin-top: 0.25rem;
}

.clear-btn {
	margin-top: 1rem;
	padding: 0.5rem 1rem;
	background: #f0f0f0;
	border: none;
	border-radius: 4px;
	cursor: pointer;
	color: #666;
	transition: background 0.2s ease;
}

.clear-btn:hover {
	background: #e0e0e0;
}

.process-btn {
	padding: 1rem 3rem;
	background: #42b883;
	color: white;
	border: none;
	border-radius: 8px;
	font-size: 1.1rem;
	font-weight: 500;
	cursor: pointer;
	transition: background 0.2s ease;
}

.process-btn:hover:not(:disabled) {
	background: #359268;
}

.process-btn:disabled {
	background: #999;
	cursor: not-allowed;
}

.loading {
	display: flex;
	align-items: center;
	gap: 0.5rem;
}

.spinner {
	width: 16px;
	height: 16px;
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
</style>
