import { type ComputedRef, computed, onMounted, type Ref, ref } from 'vue';
import { apiService } from '@/services/api';
import type { BlockedPostcode, ProcessData, ProcessResult, SqlFile } from '@/types';

export interface UseProcessFileReturn {
	// State
	file: Ref<File | null>;
	isDragging: Ref<boolean>;
	isLoading: Ref<boolean>;
	result: Ref<ProcessResult | null>;
	blockedPostcodes: Ref<BlockedPostcode[]>;

	// Computed
	hasFile: ComputedRef<boolean>;
	hasResult: ComputedRef<boolean>;
	isSuccess: ComputedRef<boolean>;
	processData: ComputedRef<ProcessData | undefined>;
	summary: ComputedRef<ProcessData['summary'] | undefined>;
	files: ComputedRef<SqlFile[]>;
	notFoundPostcodes: ComputedRef<string[]>;

	// Methods
	setFile: (newFile: File | null) => void;
	setDragging: (value: boolean) => void;
	processFile: () => Promise<void>;
	clearResult: () => void;
	reset: () => void;
	downloadFile: (fileName: string, content: string) => void;
}

export function useProcessFile(): UseProcessFileReturn {
	const file = ref<File | null>(null);
	const isDragging = ref(false);
	const isLoading = ref(false);
	const result = ref<ProcessResult | null>(null);
	const blockedPostcodes = ref<BlockedPostcode[]>([]);

	// Load blocked postcodes on mount
	onMounted(async () => {
		try {
			blockedPostcodes.value = await apiService.getBlockedPostcodes();
		} catch {
			blockedPostcodes.value = [];
		}
	});

	// Computed properties
	const hasFile = computed(() => file.value !== null);
	const hasResult = computed(() => result.value !== null);
	const isSuccess = computed(
		() => result.value?.success === true && result.value.data !== undefined
	);
	const processData = computed(() => result.value?.data);
	const summary = computed(() => processData.value?.summary);
	const files = computed(() => processData.value?.files ?? []);
	const notFoundPostcodes = computed(() => processData.value?.notFoundPostcodes ?? []);

	// Methods
	const setFile = (newFile: File | null) => {
		file.value = newFile;
	};

	const setDragging = (value: boolean) => {
		isDragging.value = value;
	};

	const processFile = async () => {
		if (!file.value) return;

		isLoading.value = true;
		result.value = null;

		try {
			result.value = await apiService.processExcel(file.value);
		} catch (error) {
			result.value = {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error',
			};
		} finally {
			isLoading.value = false;
		}
	};

	const clearResult = () => {
		result.value = null;
	};

	const reset = () => {
		file.value = null;
		result.value = null;
		isDragging.value = false;
	};

	const downloadFile = (fileName: string, content: string) => {
		const blob = new Blob([content], { type: 'text/plain' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = fileName;
		a.click();
		URL.revokeObjectURL(url);
	};

	return {
		// State
		file,
		isDragging,
		isLoading,
		result,
		blockedPostcodes,

		// Computed
		hasFile,
		hasResult,
		isSuccess,
		processData,
		summary,
		files,
		notFoundPostcodes,

		// Methods
		setFile,
		setDragging,
		processFile,
		clearResult,
		reset,
		downloadFile,
	};
}
