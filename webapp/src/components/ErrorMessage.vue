<script setup lang="ts">
interface Props {
	message: string;
}

type Emits = (e: 'retry') => void;

defineProps<Props>();
const emit = defineEmits<Emits>();
</script>

<template>
	<div class="error-container">
		<div class="error-icon">
			<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<circle cx="12" cy="12" r="10"></circle>
				<line x1="12" y1="8" x2="12" y2="12"></line>
				<line x1="12" y1="16" x2="12.01" y2="16"></line>
			</svg>
		</div>
		<h2 class="error-title">Error</h2>
		<p class="error-message">{{ message }}</p>
		<button class="retry-btn" @click="emit('retry')">
			Intentar de nuevo
		</button>
	</div>
</template>

<style scoped>
.error-container {
	text-align: center;
	padding: 2rem;
}

.error-icon {
	color: #ef4444;
	margin-bottom: 1rem;
}

.error-title {
	color: #ef4444;
	margin-bottom: 0.5rem;
}

.error-message {
	color: #666;
	margin-bottom: 1.5rem;
}

.retry-btn {
	padding: 0.75rem 1.5rem;
	background: #f0f0f0;
	color: #333;
	border: none;
	border-radius: 6px;
	cursor: pointer;
	font-size: 1rem;
	transition: background 0.2s ease;
}

.retry-btn:hover {
	background: #e0e0e0;
}
</style>
