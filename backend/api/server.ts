import {
	ExcelReaderService,
	LocationEnricherService,
	CoverageAnalysisService,
	SQLGenerator,
	Location,
} from '../src';
import type { BlockedCoverage, CoverageDiff } from '../src/types';

// Configuration - absolute paths to data directory
const PROJECT_ROOT = '/home/aleix/projects/import-paack';
const CONFIG = {
	correosDataPath: `${PROJECT_ROOT}/data/all-locations.json`,
	currentCoverageFile: `${PROJECT_ROOT}/data/coverage-paack/current-coverage.json`,
	blockedPostcodesFile: `${PROJECT_ROOT}/data/postcodes-no-available.json`,
};

/**
 * Process Excel buffer and return SQL results
 */
async function processExcel(buffer: ArrayBuffer): Promise<{
	success: boolean;
	data?: {
		summary: {
			currentCount: number;
			newCount: number;
			toAdd: number;
			toRemove: number;
			toUpdate: number;
		};
		files: {
			name: string;
			content: string;
		}[];
		notFoundPostcodes: string[];
	};
	error?: string;
}> {
	try {
		// Initialize services
		const excelReader = new ExcelReaderService();
		const locationEnricher = new LocationEnricherService(CONFIG.correosDataPath);
		const sqlGenerator = new SQLGenerator('paack');

		// Read Excel from buffer
		const rawLocations = await excelReader.readFromBuffer(buffer);
		const locations = rawLocations.map((data) => new Location(data));

		// Load current coverage (empty if not exists)
		let currentLocations: Location[] = [];
		try {
			const fs = await import('fs');
			if (fs.existsSync(CONFIG.currentCoverageFile)) {
				const data = JSON.parse(fs.readFileSync(CONFIG.currentCoverageFile, 'utf-8'));
				currentLocations = data.map((d: any) => Location.fromDb(d));
			}
		} catch (e) {
			// File doesn't exist or is invalid, use empty array
			currentLocations = [];
		}

		// Enrich with location data
		const enrichmentResult = await locationEnricher.enrich(locations);

		// Analyze differences
		const analysisService = new CoverageAnalysisService([]);
		const diff = analysisService.analyze(currentLocations, locations);

		// Generate SQL files (excluding unknown postcodes - they go to notFoundPostcodes list)
		const files = [
			{
				name: 'remove-locations.sql',
				content: sqlGenerator.generateDelete(diff.toRemove),
			},
			{
				name: 'add-locations.sql',
				content: sqlGenerator.generateInsert(diff.toAdd),
			},
			{
				name: 'update-locations.sql',
				content: sqlGenerator.generateUpdate(diff.toUpdate),
			},
			{
				name: 'check-locations.sql',
				content: sqlGenerator.generateSelectCheck(diff.toAdd),
			},
		];

		// Filter out empty files
		const nonEmptyFiles = files.filter((f) => f.content.trim() !== '');

		return {
			success: true,
			data: {
				summary: {
					currentCount: currentLocations.length,
					newCount: locations.length,
					toAdd: diff.toAdd.length,
					toRemove: diff.toRemove.length,
					toUpdate: diff.toUpdate.length,
				},
				files: nonEmptyFiles,
				notFoundPostcodes: enrichmentResult.notFoundPostcodes,
			},
		};
	} catch (error) {
		console.error('Error processing Excel:', error);
		return {
			success: false,
			error: error instanceof Error ? error.message : 'Unknown error',
		};
	}
}

/**
 * Bun HTTP Server
 */
const server = Bun.serve({
	port: 4100,
	async fetch(req) {
		const url = new URL(req.url);

		// CORS headers
		const corsHeaders = {
			'Access-Control-Allow-Origin': '*',
			'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
			'Access-Control-Allow-Headers': 'Content-Type',
		};

		// Handle CORS preflight
		if (req.method === 'OPTIONS') {
			return new Response(null, { headers: corsHeaders });
		}

		// POST /api/process - Process Excel file
		if (url.pathname === '/api/process' && req.method === 'POST') {
			try {
				const formData = await req.formData();
				const file = formData.get('file') as File | null;

				if (!file) {
					return Response.json(
						{ success: false, error: 'No file provided' },
						{ status: 400, headers: corsHeaders }
					);
				}

				const buffer = await file.arrayBuffer();
				const result = await processExcel(buffer);

				return Response.json(result, { headers: corsHeaders });
			} catch (error) {
				return Response.json(
					{
						success: false,
						error: error instanceof Error ? error.message : 'Unknown error',
					},
					{ status: 500, headers: corsHeaders }
				);
			}
		}

		// GET /api/health - Health check
		if (url.pathname === '/api/health' && req.method === 'GET') {
			return Response.json({ status: 'ok' }, { headers: corsHeaders });
		}

		// GET /api/blocked-postcodes - Get blocked postcodes
		if (url.pathname === '/api/blocked-postcodes' && req.method === 'GET') {
			try {
				const fs = await import('fs');
				if (!fs.existsSync(CONFIG.blockedPostcodesFile)) {
					return Response.json({ success: true, data: [] }, { headers: corsHeaders });
				}
				const data = JSON.parse(fs.readFileSync(CONFIG.blockedPostcodesFile, 'utf-8'));
				return Response.json({ success: true, data }, { headers: corsHeaders });
			} catch (error) {
				return Response.json(
					{ success: false, error: 'Failed to load blocked postcodes' },
					{ status: 500, headers: corsHeaders }
				);
			}
		}

		// 404
		return Response.json({ error: 'Not found' }, { status: 404, headers: corsHeaders });
	},
});

console.log(`Server running at http://localhost:${server.port}`);
