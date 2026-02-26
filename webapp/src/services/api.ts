import axios, { type AxiosInstance } from 'axios';
import type { ProcessResult, BlockedPostcode } from '@/types';

const API_BASE_URL = 'http://localhost:4100/api';

export class ApiService {
	private readonly client: AxiosInstance;

	constructor(baseUrl: string = API_BASE_URL) {
		this.client = axios.create({
			baseURL: baseUrl,
			timeout: 300000, // 5 minutes for large Excel files
		});
	}

	async checkHealth(): Promise<boolean> {
		try {
			await this.client.get('/health');
			return true;
		} catch {
			return false;
		}
	}

	async processExcel(file: File): Promise<ProcessResult> {
		const formData = new FormData();
		formData.append('file', file);

		const response = await this.client.post<ProcessResult>('/process', formData, {
			headers: {
				'Content-Type': 'multipart/form-data',
			},
		});

		return response.data;
	}

	async getBlockedPostcodes(): Promise<BlockedPostcode[]> {
		const response = await this.client.get<{ success: boolean; data: BlockedPostcode[] }>('/blocked-postcodes');
		return response.data.data;
	}
}

export const apiService = new ApiService();
