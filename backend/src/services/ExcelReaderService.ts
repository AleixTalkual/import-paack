import XLSX from 'xlsx';
import type { ExcelRow, RawLocation } from '../types';

/**
 * Excel Reader Service
 * Handles reading and converting Excel files to internal format
 * Follows Single Responsibility Principle
 */
export class ExcelReaderService {
	/**
	 * Read Excel file and convert to RawLocation array
	 */
	async read(filePath: string): Promise<RawLocation[]> {
		const workbook = XLSX.readFile(filePath);
		const sheetName = workbook.SheetNames[0];
		const worksheet = workbook.Sheets[sheetName];
		const data = XLSX.utils.sheet_to_json<ExcelRow>(worksheet);

		return data.map((row) => this.convertToRawLocation(row));
	}

	/**
	 * Read Excel from buffer and convert to RawLocation array
	 */
	async readFromBuffer(buffer: ArrayBuffer): Promise<RawLocation[]> {
		const workbook = XLSX.read(buffer, { type: 'array' });
		const sheetName = workbook.SheetNames[0];
		const worksheet = workbook.Sheets[sheetName];
		const data = XLSX.utils.sheet_to_json<ExcelRow>(worksheet);

		return data.map((row) => this.convertToRawLocation(row));
	}

	/**
	 * Convert Excel row to internal RawLocation format
	 */
	private convertToRawLocation(row: ExcelRow): RawLocation {
		return {
			'CP Texto': this.formatPostcode(String(row.PostalCode)),
			Población: '',
			Provincia: '',
			CCAA: '',
			Franja: this.convertYesNo(row.Franja),
			Sábado: this.convertYesNo(row.Sábado),
			Domingo: this.convertYesNo(row.Domingo),
			Frecuencia: String(row.Frecuencia),
			'Almacén destino': row.__EMPTY || '',
		};
	}

	/**
	 * Format postcode to 5-digit string with leading zeros
	 */
	private formatPostcode(postcode: string): string {
		return postcode.padStart(5, '0');
	}

	/**
	 * Convert Y/N to SI/NO format
	 */
	private convertYesNo(value: string | undefined): 'SI' | 'NO' {
		return value === 'Y' ? 'SI' : 'NO';
	}
}
