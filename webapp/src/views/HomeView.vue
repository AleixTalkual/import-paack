<script setup lang="ts">
import { useProcessFile } from '@/composables/useProcessFile';
import FileUploader from '@/components/FileUploader.vue';
import ResultsSummary from '@/components/ResultsSummary.vue';
import FileList from '@/components/FileList.vue';
import ErrorMessage from '@/components/ErrorMessage.vue';

const {
	file,
	isDragging,
	isLoading,
	result,
	hasResult,
	isSuccess,
	summary,
	files,
	setFile,
	setDragging,
	processFile,
	clearResult,
	reset,
	downloadFile,
} = useProcessFile();

function handleProcess() {
	processFile();
}

function handleDownload(payload: { name: string; content: string }) {
	downloadFile(payload.name, payload.content);
}

function handleReset() {
	reset();
}

function handleRetry() {
	clearResult();
}
</script>

<template>
	<div class="home-view">
		<section v-if="!hasResult" class="upload-section">
			<FileUploader
				:file="file"
				:is-dragging="isDragging"
				:is-loading="isLoading"
				@update:file="setFile"
				@update:dragging="setDragging"
				@process="handleProcess"
			/>
		</section>

		<section v-else class="results-section">
			<template v-if="isSuccess && summary">
				<ResultsSummary :summary="summary" />
				<FileList
					:files="files"
					@download="handleDownload"
				/>
			</template>

			<ErrorMessage
				v-else-if="result"
				:message="result.error || 'Error desconocido'"
				@retry="handleRetry"
			/>

			<button class="new-file-btn" @click="handleReset">
				Procesar otro archivo
			</button>
		</section>
	</div>
</template>

<style scoped>
.home-view {
	max-width: 800px;
	margin: 0 auto;
	background: white;
	border-radius: 12px;
	padding: 2rem;
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.upload-section {
	display: flex;
	justify-content: center;
	padding: 1rem 0;
}

.results-section {
	animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
	from {
		opacity: 0;
		transform: translateY(10px);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}

.new-file-btn {
	display: block;
	width: 100%;
	padding: 1rem;
	background: #f0f0f0;
	color: #333;
	border: none;
	border-radius: 8px;
	font-size: 1rem;
	cursor: pointer;
	transition: background 0.2s ease;
	margin-top: 2rem;
}

.new-file-btn:hover {
	background: #e0e0e0;
}
</style>
