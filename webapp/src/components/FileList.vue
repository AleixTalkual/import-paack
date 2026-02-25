<script setup lang="ts">
import type { SqlFile } from '@/types';

interface Props {
	files: SqlFile[];
}

type Emits = (e: 'download', payload: { name: string; content: string }) => void;

defineProps<Props>();
const emit = defineEmits<Emits>();

function countLines(content: string): number {
	return content.split('\n').filter((line) => line.trim()).length;
}

function handleDownload(file: SqlFile) {
	emit('download', { name: file.name, content: file.content });
}
</script>

<template>
	<div class="file-list-container">
		<h2 class="title">Archivos SQL</h2>

		<div v-if="files.length === 0" class="no-files">
			No hay cambios que generar
		</div>

		<div v-else class="files">
			<div
				v-for="file in files"
				:key="file.name"
				class="file-item"
			>
				<div class="file-info">
					<span class="file-name">{{ file.name }}</span>
					<span class="file-lines">{{ countLines(file.content) }} lineas</span>
				</div>
				<button
					class="download-btn"
					@click="handleDownload(file)"
				>
					Descargar
				</button>
			</div>
		</div>
	</div>
</template>

<style scoped>
.file-list-container {
	margin-bottom: 2rem;
}

.title {
	color: #2c3e50;
	margin-bottom: 1rem;
	font-size: 1.25rem;
	font-weight: 600;
}

.files {
	display: flex;
	flex-direction: column;
	gap: 0.75rem;
}

.file-item {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 1rem;
	background: #f9f9f9;
	border-radius: 8px;
	transition: background 0.2s ease;
}

.file-item:hover {
	background: #f0f0f0;
}

.file-info {
	display: flex;
	flex-direction: column;
	gap: 0.25rem;
}

.file-name {
	font-weight: 500;
	color: #333;
}

.file-lines {
	font-size: 0.85rem;
	color: #666;
}

.download-btn {
	padding: 0.5rem 1rem;
	background: #42b883;
	color: white;
	border: none;
	border-radius: 6px;
	cursor: pointer;
	font-size: 0.9rem;
	transition: background 0.2s ease;
}

.download-btn:hover {
	background: #359268;
}

.no-files {
	text-align: center;
	color: #666;
	padding: 2rem;
	background: #f9f9f9;
	border-radius: 8px;
}
</style>
