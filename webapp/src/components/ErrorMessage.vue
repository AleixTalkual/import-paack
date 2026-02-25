<script setup lang="ts">
interface Props {
	message: string;
}

type Emits = (e: 'retry') => void;

defineProps<Props>();
const emit = defineEmits<Emits>();

// Human-readable error messages
function formatError(message: string): string {
	const errorMap: Record<string, string> = {
		'Invalid file format': 'El formato del archivo no es válido. Asegúrate de usar .xlsx, .xls o .csv.',
		'File too large': 'El archivo es demasiado grande. Por favor, usa un archivo menor de 10MB.',
		'Empty file': 'El archivo está vacío o no contiene datos.',
		'Parse error': 'No se pudo leer el archivo. Verifica que el formato sea correcto.',
		'Network error': 'Error de conexión. Por favor, inténtalo de nuevo.',
	};

	// Check for row-specific errors
	const rowMatch = message.match(/row\s*(\d+)/i);
	if (rowMatch) {
		return `Fila ${rowMatch[1]}: El formato de datos no es válido. Haz clic para corregir.`;
	}

	// Check for known errors
	for (const [key, value] of Object.entries(errorMap)) {
		if (message.toLowerCase().includes(key.toLowerCase())) {
			return value;
		}
	}

	// Default: return the original message but more friendly
	return message;
}
</script>

<template>
	<div class="error-container">
		<div class="error-icon">
			<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
				<circle cx="12" cy="12" r="10"></circle>
				<line x1="12" y1="8" x2="12" y2="12"></line>
				<line x1="12" y1="16" x2="12.01" y2="16"></line>
			</svg>
		</div>

		<h2 class="error-title">Algo salió mal</h2>
		<p class="error-message">{{ formatError(message) }}</p>

		<button class="retry-btn" @click="emit('retry')">
			<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<polyline points="23 4 23 10 17 10"></polyline>
				<polyline points="1 20 1 14 7 14"></polyline>
				<path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
			</svg>
			Intentar de nuevo
		</button>
	</div>
</template>

<style scoped>
.error-container {
	text-align: center;
	padding: 3rem 2rem;
	background: var(--glass-bg);
	border: 1px solid rgba(239, 68, 68, 0.2);
	border-radius: var(--radius-lg);
	animation: scaleIn 0.3s ease;
}

.error-icon {
	color: var(--error);
	margin-bottom: 1.5rem;
	display: inline-flex;
	padding: 1rem;
	background: rgba(239, 68, 68, 0.1);
	border-radius: var(--radius-md);
}

.error-title {
	color: var(--text-primary);
	font-size: 1.25rem;
	font-weight: 600;
	margin-bottom: 0.75rem;
}

.error-message {
	color: var(--text-secondary);
	margin-bottom: 2rem;
	max-width: 400px;
	margin-left: auto;
	margin-right: auto;
	line-height: 1.6;
}

.retry-btn {
	display: inline-flex;
	align-items: center;
	gap: 0.5rem;
	padding: 0.875rem 1.75rem;
	background: var(--bg-tertiary);
	color: var(--text-primary);
	border: 1px solid var(--glass-border);
	border-radius: var(--radius-md);
	font-size: 1rem;
	font-weight: 500;
	cursor: pointer;
	transition: all var(--transition-fast);
}

.retry-btn:hover {
	background: var(--bg-elevated);
	border-color: var(--accent);
	color: var(--accent);
	transform: translateY(-1px);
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
