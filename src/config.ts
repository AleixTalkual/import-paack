/**
 * Configuration constants for Paack Coverage Import
 */

// Paack blacklisted postcodes - these should be ignored
/*
export const PAACK_BLACKLISTED_POSTCODES = new Set([
	'25230',
	'25182',
	'25221',
	'25171',
	'25135',
	'25180',
	'25660',
	'25120',
	'25161',
	'25130',
	'25125',
	'25100',
	'25126',
	'25320',
	'25110',
	'25140',
	'25150',
	'25730',
	'25600',
	'25262',
	'25337',
	'25220',
	'25336',
	'25250',
	'25144',
	'25142',
	'25132',
	'25400',
	'25265',
	'25136',
	'25334',
	'25137',
	'25737',
	'25244',
	'25332',
	'25112',
	'25241',
	'25185',
	'25218',
	'25260',
	'25430',
	'25134',
	'25240',
	'25004',
	'25113',
	'25111',
	'25195',
	'25003',
	'25008',
	'25001',
	'25002',
	'25007',
	'25006',
	'25005',
	'25071',
	'25184',
	'25139',
	'25242',
	'25172',
	'25243',
	'25333',
	'25143',
	'25191',
	'25190',
	'25740',
	'25420',
	'25153',
	'25124',
	'25183',
	'25222',
	'25181',
	'25173',
	'25300',
	'25670',
	'25331',
	'25123',
	'25141',
	'25138',
	'25170',
	'25131',
	'25617',
	'25680',
	'25330',
	'25264',
	'25690',
	'25133',
	'25245',
]);
*/

export const PAACK_BLACKLISTED_POSTCODES = new Set([]);

export interface AppConfig {
	workPath: string;
	excelFilePath: string;
	blockedCoveragesFile: string;
	currentCoverageFile: string;
	outputDir: string;
	correosDataPath: string;
}

export const DEFAULT_CONFIG: AppConfig = {
	workPath: './data/coverage-paack',
	excelFilePath: './data/Cobertura_actualizada_Paack_x_Talkual_2026.xlsx',
	blockedCoveragesFile: 'blocked-coverage.json',
	currentCoverageFile: 'current-coverage.json',
	outputDir: './sql/coverage-paack',
	correosDataPath: './data/correos/all-locations-correos.json',
};
