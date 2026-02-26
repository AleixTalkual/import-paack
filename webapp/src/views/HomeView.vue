<script setup lang="ts">
import { ref } from 'vue';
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
	notFoundPostcodes,
	blockedPostcodes,
	setFile,
	setDragging,
	processFile,
	clearResult,
	reset,
	downloadFile,
} = useProcessFile();

const showErrorDetails = ref(false);
const showBlockedPostcodes = ref(false);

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

function toggleErrorDetails() {
	showErrorDetails.value = !showErrorDetails.value;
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

			<!-- Blocked Postcodes Section -->
			<div class="blocked-postcodes-section">
				<button class="blocked-toggle" @click="showBlockedPostcodes = !showBlockedPostcodes">
					<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
						<path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
					</svg>
					<span>Códigos postales bloqueados ({{ blockedPostcodes.length }})</span>
					<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" :class="{ rotated: showBlockedPostcodes }">
						<polyline points="6 9 12 15 18 9"></polyline>
					</svg>
				</button>
				<div v-if="showBlockedPostcodes" class="blocked-table-container">
					<table class="blocked-table">
						<thead>
							<tr>
								<th>Código Postal</th>
								<th>Ciudad</th>
								<th>Provincia</th>
							</tr>
						</thead>
						<tbody>
							<tr v-for="pc in blockedPostcodes" :key="pc.postcode">
								<td class="postcode-cell">{{ pc.postcode }}</td>
								<td>{{ pc.city }}</td>
								<td>{{ pc.state }}</td>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
		</section>

		<!-- Results Section -->
		<section v-else class="results-section">
			<!-- Console Container - Premium Unified Layout -->
			<div class="console-container">
				<template v-if="isSuccess && summary">
					<ResultsSummary :summary="summary" />

					<!-- Blocked Postcodes Section -->
					<div class="blocked-postcodes-section">
						<button class="blocked-toggle" @click="showBlockedPostcodes = !showBlockedPostcodes">
							<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
								<path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
							</svg>
							<span>Códigos postales bloqueados ({{ blockedPostcodes.length }})</span>
							<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" :class="{ rotated: showBlockedPostcodes }">
								<polyline points="6 9 12 15 18 9"></polyline>
							</svg>
						</button>
						<div v-if="showBlockedPostcodes" class="blocked-table-container">
							<table class="blocked-table">
								<thead>
									<tr>
										<th>Código Postal</th>
										<th>Ciudad</th>
										<th>Provincia</th>
									</tr>
								</thead>
								<tbody>
									<tr v-for="pc in blockedPostcodes" :key="pc.postcode">
										<td class="postcode-cell">{{ pc.postcode }}</td>
										<td>{{ pc.city }}</td>
										<td>{{ pc.state }}</td>
									</tr>
								</tbody>
							</table>
						</div>
					</div>

					<!-- Not Found Postcodes Warning - Collapsible -->
					<div v-if="notFoundPostcodes.length > 0" class="warning-banner">
						<div class="warning-summary" @click="toggleErrorDetails">
							<div class="warning-icon">
								<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
									<circle cx="12" cy="12" r="10"></circle>
									<line x1="12" y1="8" x2="12" y2="12"></line>
									<line x1="12" y1="16" x2="12.01" y2="16"></line>
								</svg>
							</div>
							<span class="warning-text">{{ notFoundPostcodes.length }} códigos postales no encontrados</span>
							<button class="details-toggle">
								{{ showErrorDetails ? 'Ocultar' : 'Ver detalles' }}
								<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" :class="{ rotated: showErrorDetails }">
									<polyline points="6 9 12 15 18 9"></polyline>
								</svg>
							</button>
						</div>
						<div v-if="showErrorDetails" class="warning-details">
							<p class="warning-desc">No se incluirán en el SQL:</p>
							<div class="not-found-list">
								<span v-for="postcode in notFoundPostcodes" :key="postcode" class="postcode-tag">
									{{ postcode }}
								</span>
							</div>
						</div>
					</div>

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

				<!-- Primary Action Button -->
				<button class="primary-action-btn" @click="handleReset">
					<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<line x1="12" y1="5" x2="12" y2="19"></line>
						<line x1="5" y1="12" x2="19" y2="12"></line>
					</svg>
					Comenzar nueva importación
				</button>

				<!-- Footer -->
				<div class="console-footer">
					<span>Import Paack</span>
					<span class="separator">·</span>
					<span>Herramienta de operaciones</span>
				</div>
			</div>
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

/* Blocked Postcodes Section */
.blocked-postcodes-section {
	margin-top: 1.5rem;
	background: var(--glass-bg);
	backdrop-filter: blur(var(--glass-blur));
	-webkit-backdrop-filter: blur(var(--glass-blur));
	border: 1px solid var(--glass-border);
	border-radius: var(--radius-lg);
	overflow: hidden;
}

.blocked-toggle {
	display: flex;
	align-items: center;
	gap: 0.75rem;
	width: 100%;
	padding: 1rem 1.25rem;
	background: none;
	border: none;
	color: var(--text-primary);
	font-size: 0.95rem;
	font-weight: 500;
	cursor: pointer;
	transition: background var(--transition-fast);
}

.blocked-toggle:hover {
	background: rgba(255, 255, 255, 0.03);
}

.blocked-toggle svg:last-child {
	margin-left: auto;
	transition: transform var(--transition-fast);
}

.blocked-toggle svg:last-child.rotated {
	transform: rotate(180deg);
}

.blocked-table-container {
	border-top: 1px solid var(--glass-border);
	max-height: 400px;
	overflow-y: auto;
}

.blocked-table {
	width: 100%;
	border-collapse: collapse;
	font-size: 0.85rem;
}

.blocked-table th {
	text-align: left;
	padding: 0.75rem 1.25rem;
	background: rgba(0, 0, 0, 0.2);
	color: var(--text-secondary);
	font-weight: 600;
	font-size: 0.75rem;
	text-transform: uppercase;
	letter-spacing: 0.05em;
}

.blocked-table td {
	padding: 0.75rem 1.25rem;
	border-top: 1px solid var(--glass-border);
	color: var(--text-primary);
}

.blocked-table tr:hover td {
	background: rgba(255, 255, 255, 0.02);
}

.postcode-cell {
	font-family: var(--font-mono);
	color: var(--accent);
	font-weight: 500;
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

/* Console Container - Premium Unified Layout */
.console-container {
	background: var(--bg-console-surface);
	border: 1px solid var(--glass-border-subtle);
	border-radius: var(--radius-xl);
	box-shadow: var(--shadow-lg), 0 0 80px rgba(0, 0, 0, 0.3);
	padding: 1.5rem;
}

.console-container :deep(.results-summary) {
	background: transparent;
	border: none;
	border-radius: 0;
	padding: 0;
	margin-bottom: 1.5rem;
}

.console-container :deep(.file-list-container) {
	background: transparent;
	border: none;
	border-top: 1px solid var(--glass-border-subtle);
	border-radius: 0;
	padding-top: 1.5rem;
	margin-top: 1.5rem;
}

/* Not Found Warning - Minimal Banner */
.warning-banner {
	background: rgba(245, 158, 11, 0.08);
	border: 1px solid rgba(245, 158, 11, 0.2);
	border-radius: var(--radius-md);
	overflow: hidden;
	margin-top: 1rem;
}

.warning-summary {
	display: flex;
	align-items: center;
	gap: 0.75rem;
	padding: 0.875rem 1rem;
	cursor: pointer;
	transition: background var(--transition-fast);
}

.warning-summary:hover {
	background: rgba(245, 158, 11, 0.1);
}

.warning-icon {
	display: flex;
	color: var(--warning);
	flex-shrink: 0;
}

.warning-text {
	flex: 1;
	color: var(--warning);
	font-size: 0.9rem;
	font-weight: 500;
}

.details-toggle {
	display: flex;
	align-items: center;
	gap: 0.375rem;
	background: none;
	border: none;
	color: var(--text-secondary);
	font-size: 0.8rem;
	cursor: pointer;
	transition: color var(--transition-fast);
}

.details-toggle:hover {
	color: var(--text-primary);
}

.details-toggle svg {
	transition: transform var(--transition-fast);
}

.details-toggle svg.rotated {
	transform: rotate(180deg);
}

.warning-details {
	padding: 0 1rem 1rem 1rem;
	animation: slideDown 0.2s ease;
}

.warning-desc {
	color: var(--text-muted);
	font-size: 0.8rem;
	margin-bottom: 0.75rem;
}

.not-found-list {
	display: flex;
	flex-wrap: wrap;
	gap: 0.375rem;
	max-height: 120px;
	overflow-y: auto;
}

.postcode-tag {
	background: rgba(245, 158, 11, 0.12);
	color: #fbbf24;
	padding: 0.25rem 0.5rem;
	border-radius: var(--radius-sm);
	font-size: 0.75rem;
	font-family: var(--font-mono);
}

.primary-action-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 0.5rem;
	width: 100%;
	padding: 1rem 1.5rem;
	background: var(--accent);
	color: white;
	border: none;
	border-radius: var(--radius-md);
	font-size: 1rem;
	font-weight: 600;
	cursor: pointer;
	transition: all var(--transition-fast);
	margin-top: 1.5rem;
}

.primary-action-btn:hover {
	background: var(--accent-hover);
}

.primary-action-btn:active {
	transform: scale(0.98);
}

.console-footer {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 0.5rem;
	margin-top: 1.5rem;
	padding-top: 1.5rem;
	border-top: 1px solid var(--glass-border-subtle);
	color: var(--text-muted);
	font-size: 0.75rem;
}

.console-footer .separator {
	opacity: 0.5;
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
