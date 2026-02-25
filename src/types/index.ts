/**
 * Core type definitions for Paack Coverage Import
 * Following TypeScript best practices with strict typing
 */

// Excel row format from input file
export interface ExcelRow {
	PostalCode: string | number;
	Franja: 'Y' | 'N' | string;
	Sábado: 'Y' | 'N' | string;
	Domingo: 'Y' | 'N' | string;
	Frecuencia: string | number;
	'__EMPTY'?: string; // Almacén destino column (renamed in updated Excel)
}

// Internal location format after Excel conversion
export interface RawLocation {
	'CP Texto': string;
	Población: string;
	Provincia: string;
	CCAA: string;
	Franja: 'SI' | 'NO';
	Sábado: 'SI' | 'NO';
	Domingo: 'SI' | 'NO';
	Frecuencia: string;
	'Almacén destino': string;
}

// Enriched location from correos data
export interface CorreosLocation {
	postcode: string;
	city: string;
	state: string;
	ccaa?: string;
}

// Location in the database format
export interface DbLocation {
	postcode: string;
	city: string;
	state: string;
	country: string;
	coverage: string;
	timeSlot: string;
}

// Blocked coverage entry
export interface BlockedCoverage {
	'CP Texto': string;
}

// Generic type for location with basic data
export interface ILocation {
	postcode: string;
	city: string;
	state: string;
}

// Result of comparing two coverage lists
export interface CoverageDiff {
	toAdd: ILocation[];
	toRemove: ILocation[];
	toUpdate: ILocation[];
	knownData: ILocation[];
	unknownData: ILocation[];
}

// Configuration for the import process
export interface ImportConfig {
	workPath: string;
	excelFilePath: string;
	blockedCoveragesFile: string;
	currentCoverageFile: string;
	outputDir: string;
	correosDataPath: string;
}

// Time slot mapping
export enum TimeSlot {
	PRIORITY = '4h',
	STANDARD = '6h',
}

// Statistics interface
export interface CoverageStatistics {
	currentCount: number;
	newCount: number;
	diff: number;
	toAddCount: number;
	toRemoveCount: number;
	toUpdateCount: number;
	knownDataCount: number;
	unknownDataCount: number;
}

// Non-peninsula regions
export enum NonPeninsulaRegion {
	BALEARES = 'Baleares',
	CANARIAS = 'Canarias',
	CEUTA = 'Ceuta',
	MELILLA = 'Melilla',
}

// Province prefixes for non-peninsula regions
export enum ProvincePrefix {
	BALEARES = '07',
	LAS_PALMAS = '35',
	SANTA_CRUZ_TENERIFE = '38',
	CEUTA = '51',
	MELILLA = '52',
}

// Progress callback type
export type ProgressCallback = (message: string, percentage?: number) => void;

// Logger interface for dependency injection
export interface Logger {
	info: (message: string) => void;
	warn: (message: string) => void;
	error: (message: string) => void;
}

// File service interface for dependency injection
export interface FileService {
	readJSON: <T>(path: string) => Promise<T>;
	writeFile: (path: string, content: string) => Promise<void>;
	exists: (path: string) => Promise<boolean>;
	createDirectory: (path: string) => Promise<void>;
}
