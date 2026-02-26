export interface SqlFile {
	name: string;
	content: string;
}

export interface UploadedFile {
	name: string;
	size: number;
	type: string;
}

export interface Summary {
	currentCount: number;
	newCount: number;
	toAdd: number;
	toRemove: number;
	toUpdate: number;
}

export interface ProcessData {
	summary: Summary;
	files: SqlFile[];
	notFoundPostcodes: string[];
}

export interface ProcessResult {
	success: boolean;
	data?: ProcessData;
	error?: string;
}

export interface FileState {
	file: File | null;
	isDragging: boolean;
}

export interface BlockedPostcode {
	postcode: string;
	city: string;
	state: string;
	ccaa?: string;
}
