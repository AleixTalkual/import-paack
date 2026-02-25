import { importJSONFromFile } from '../../utils';
import { Location } from '../entities/Location';
import type { CorreosLocation } from '../types';

/**
 * Location Enricher Service
 * Enriches location data with geographic information from correos data
 * Follows Single Responsibility Principle
 */
export class LocationEnricherService {
	private readonly correosDataPath: string;
	private locationMap: Map<string, { city: string; state: string; ccaa?: string }> | null = null;

	constructor(correosDataPath: string) {
		this.correosDataPath = correosDataPath;
	}

	/**
	 * Load and build location map from correos data
	 */
	private async loadCorreosData(): Promise<void> {
		const correosLocations = await importJSONFromFile<CorreosLocation[]>(this.correosDataPath);

		this.locationMap = new Map();
		for (const location of correosLocations) {
			this.locationMap.set(location.postcode, {
				city: location.city,
				state: location.state,
				ccaa: location.ccaa || location.state,
			});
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
				if (result.notFoundPostcodes.length < 10) {
					result.notFoundPostcodes.push(location.postcode);
				}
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
