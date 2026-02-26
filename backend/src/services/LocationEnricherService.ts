import { importJSONFromFile, importJSONFromFileOrDefault } from '../../utils';
import { Location } from '../entities/Location';
import type { CorreosLocation } from '../types';

/**
 * Location Enricher Service
 * Enriches location data with geographic information from correos data
 * Follows Single Responsibility Principle
 */
export class LocationEnricherService {
	private readonly correosDataPath: string;
	private readonly additionalDataPath: string;
	private readonly unavailablePostcodesPath: string;
	private locationMap: Map<string, { city: string; state: string; ccaa?: string }> | null = null;

	constructor(correosDataPath: string, additionalDataPath?: string, unavailablePostcodesPath?: string) {
		this.correosDataPath = correosDataPath;
		this.additionalDataPath = additionalDataPath || './data/all-locations.json';
		this.unavailablePostcodesPath = unavailablePostcodesPath || './data/postcodes-no-available.json';
	}

	/**
	 * Load and build location map from correos data
	 */
	private async loadCorreosData(): Promise<void> {
		const correosLocations = await importJSONFromFile<CorreosLocation[] | Record<string, CorreosLocation[]>>(this.correosDataPath);

		this.locationMap = new Map();

		// Handle both array format and object with SQL query key format
		let locationsArray: CorreosLocation[];
		if (Array.isArray(correosLocations)) {
			locationsArray = correosLocations;
		} else {
			// Object format: { "select * from locations ...": [...] }
			const keys = Object.keys(correosLocations);
			const firstKey = keys[0];
			if (firstKey !== undefined && correosLocations[firstKey] !== undefined) {
				locationsArray = correosLocations[firstKey];
			} else {
				locationsArray = [];
			}
		}

		for (const location of locationsArray) {
			// Skip duplicates - keep first occurrence
			if (!this.locationMap.has(location.postcode)) {
				this.locationMap.set(location.postcode, {
					city: location.city,
					state: location.state,
					ccaa: location.ccaa || location.state,
				});
			}
		}

		// Load additional data (all-locations.json or otros)
		const additionalLocations = await importJSONFromFileOrDefault<CorreosLocation[] | Record<string, CorreosLocation[]>>(this.additionalDataPath, []);

		let additionalArray: CorreosLocation[];
		if (Array.isArray(additionalLocations)) {
			additionalArray = additionalLocations;
		} else {
			const keys = Object.keys(additionalLocations);
			const firstKey = keys[0];
			additionalArray = (firstKey !== undefined && additionalLocations[firstKey] !== undefined) ? additionalLocations[firstKey] : [];
		}

		for (const location of additionalArray) {
			// Add only if not already present
			if (!this.locationMap.has(location.postcode)) {
				this.locationMap.set(location.postcode, {
					city: location.city,
					state: location.state,
					ccaa: location.ccaa || location.state,
				});
			}
		}

		// Load unavailable postcodes data (postcodes-no-available.json)
		const unavailablePostcodes = await importJSONFromFileOrDefault<{ postcode: string; city: string; state: string }[]>(this.unavailablePostcodesPath, []);

		for (const location of unavailablePostcodes) {
			// Add only if not already present
			if (!this.locationMap.has(location.postcode)) {
				this.locationMap.set(location.postcode, {
					city: location.city,
					state: location.state,
					ccaa: location.state,
				});
			}
		}
	}

	/**
	 * Enrich locations with geographic data
	 */
	async enrich(locations: Location[]): Promise<EnrichmentResult> {
		if (!this.locationMap) {
			await this.loadCorreosData();
		}

		const result: EnrichmentResult = {
			enhanced: 0,
			notFound: 0,
			total: locations.length,
			notFoundPostcodes: [],
		};

		for (const location of locations) {
			const correosData = this.locationMap?.get(location.postcode);

			if (correosData) {
				location.enrich(correosData);
				result.enhanced++;
			} else {
				result.notFound++;
				result.notFoundPostcodes.push(location.postcode);
			}
		}

		return result;
	}

	/**
	 * Get the number of loaded postal codes
	 */
	getLoadedCount(): number {
		return this.locationMap?.size ?? 0;
	}
}

export interface EnrichmentResult {
	enhanced: number;
	notFound: number;
	total: number;
	notFoundPostcodes: string[];
}
