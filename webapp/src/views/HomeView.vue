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
		<!-- Hero Section -->
		<section v-if="!hasResult" class="hero-section">
			<div class="hero-content">
				<h1 class="hero-title">
					Gestiona zonas, códigos postales y nodos
				</h1>
				<p class="hero-subtitle">
					Carga tu archivo para validar la estructura y generar el script de actualización.
				</p>
			</div>

			<!-- Bento Grid -->
			<div class="bento-grid">
				<div class="bento-card upload-card">
					<FileUploader
						:file="file"
						:is-dragging="isDragging"
						:is-loading="isLoading"
						@update:file="setFile"
						@update:dragging="setDragging"
						@process="handleProcess"
					/>
				</div>

				<!-- Feature Cards -->
				<div class="bento-card feature-card">
					<div class="feature-icon">
						<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
							<polyline points="22 4 12 14.01 9 11.01"></polyline>
						</svg>
					</div>
					<h3 class="feature-title">Validación de Formato</h3>
					<p class="feature-desc">Verificación automática de CPs, tipos de servicio y nodos para evitar errores en la base de datos.</p>
				</div>

				<div class="bento-card feature-card">
					<div class="feature-icon">
						<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
							<rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
							<path d="M9 14l2 2 4-4"></path>
						</svg>
					</div>
					<h3 class="feature-title">SQL de Cobertura</h3>
					<p class="feature-desc">Generación de sentencias optimizadas (INSERT/UPDATE) específicas para la tabla de rutas.</p>
				</div>

				<div class="bento-card feature-card">
					<div class="feature-icon">
						<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
							<polyline points="14 2 14 8 20 8"></polyline>
							<line x1="16" y1="13" x2="8" y2="13"></line>
							<line x1="16" y1="17" x2="8" y2="17"></line>
							<polyline points="10 9 9 9 8 9"></polyline>
						</svg>
					</div>
					<h3 class="feature-title">Plantilla Operativa</h3>
					<p class="feature-desc">Totalmente compatible con el Excel estándar de nodos y zonas utilizado por el equipo.</p>
				</div>
			</div>
		</section>

		<!-- Results Section -->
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
				<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<line x1="12" y1="5" x2="12" y2="19"></line>
					<line x1="5" y1="12" x2="19" y2="12"></line>
				</svg>
				Procesar otro archivo
			</button>
		</section>
	</div>
</template>

<style scoped>
.home-view {
	max-width: 1000px;
	margin: 0 auto;
}

/* Hero Section */
.hero-section {
	animation: fadeIn 0.4s ease;
}

.hero-content {
	text-align: center;
	margin-bottom: 2.5rem;
}

.hero-title {
	font-size: 2.25rem;
	font-weight: 700;
	letter-spacing: -0.03em;
	line-height: 1.2;
	color: var(--text-primary);
	margin-bottom: 0.75rem;
}

.hero-subtitle {
	font-size: 1rem;
	color: var(--text-secondary);
	font-weight: 500;
	max-width: 520px;
	margin: 0 auto;
	line-height: 1.5;
}

/* Bento Grid */
.bento-grid {
	display: grid;
	grid-template-columns: 1.4fr 1fr 1fr;
	grid-template-rows: auto auto;
	gap: 0.75rem;
}

.bento-card {
	background: var(--glass-bg);
	backdrop-filter: blur(var(--glass-blur));
	-webkit-backdrop-filter: blur(var(--glass-blur));
	border: 1px solid var(--glass-border);
	border-radius: var(--radius-lg);
	padding: 1.25rem;
	transition: all var(--transition-normal);
}

.upload-card {
	grid-row: span 2;
	padding: 1.75rem;
}

.feature-card {
	display: flex;
	flex-direction: column;
	gap: 0.6rem;
}

.feature-card:hover {
	border-color: var(--accent);
	box-shadow: 0 0 30px var(--accent-muted);
	transform: translateY(-2px);
}

.feature-icon {
	width: 40px;
	height: 40px;
	display: flex;
	align-items: center;
	justify-content: center;
	background: var(--accent-muted);
	border-radius: var(--radius-sm);
	color: var(--accent);
}

.feature-title {
	font-size: 0.95rem;
	font-weight: 600;
	color: var(--text-primary);
}

.feature-desc {
	font-size: 0.8rem;
	color: var(--text-secondary);
	line-height: 1.5;
}

/* Results Section */
.results-section {
	animation: slideUp 0.4s ease;
}

.results-section :deep(.results-summary) {
	background: var(--glass-bg);
	backdrop-filter: blur(var(--glass-blur));
	border: 1px solid var(--glass-border);
	border-radius: var(--radius-lg);
	padding: 1.5rem;
	margin-bottom: 1rem;
}

.results-section :deep(.file-list-container) {
	background: var(--glass-bg);
	backdrop-filter: blur(var(--glass-blur));
	border: 1px solid var(--glass-border);
	border-radius: var(--radius-lg);
	padding: 1.5rem;
}

.new-file-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 0.5rem;
	width: 100%;
	padding: 0.875rem;
	background: var(--bg-tertiary);
	color: var(--text-primary);
	border: 1px solid var(--glass-border);
	border-radius: var(--radius-md);
	font-size: 0.95rem;
	font-weight: 500;
	cursor: pointer;
	transition: all var(--transition-fast);
	margin-top: 1rem;
}

.new-file-btn:hover {
	background: var(--bg-elevated);
	border-color: var(--accent);
	color: var(--accent);
}

@keyframes fadeIn {
	from {
		opacity: 0;
	}
	to {
		opacity: 1;
	}
}

@keyframes slideUp {
	from {
		opacity: 0;
		transform: translateY(20px);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}

/* Responsive */
@media (max-width: 900px) {
	.bento-grid {
		grid-template-columns: 1fr;
	}

	.upload-card {
		grid-row: span 1;
	}

	.hero-title {
		font-size: 1.75rem;
	}
}

@media (max-width: 640px) {
	.hero-title {
		font-size: 1.5rem;
	}

	.hero-subtitle {
		font-size: 0.9rem;
	}

	.bento-card {
		padding: 1rem;
	}

	.upload-card {
		padding: 1.25rem;
	}
}
</style>
