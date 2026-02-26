import { escapeSQLString } from '../../utils';
import type { ILocation } from '../types';

/**
 * SQL Generator Service
 * Generates SQL statements for database operations
 * Follows Single Responsibility Principle
 */
export class SQLGenerator {
	private readonly coverage: string;

	constructor(coverage: string = 'paack') {
		this.coverage = coverage;
	}

	/**
	 * Generate DELETE statements for locations to remove
	 */
	generateDelete(locations: ILocation[]): string {
		if (locations.length === 0) return '';

		return locations
			.map(
				(loc) =>
					`delete from locations where coverage = '${this.coverage}' and postcode = '${loc.postcode}';`
			)
			.join('\n');
	}

	/**
	 * Generate INSERT statements for new locations with known data
	 */
	generateInsert(locations: ILocation[]): string {
		const validLocations = locations.filter(
			(loc) => loc.city && loc.state && loc.city !== 'Unknown' && loc.state !== 'Unknown'
		);

		if (validLocations.length === 0) return '';

		return validLocations
			.map((loc) => {
				const city = escapeSQLString(loc.city) || 'Unknown';
				const state = loc.state || 'Unknown';
				const timeSlot = null;
				return (
					`insert into locations (postcode, city, state, country, coverage, "timeSlot")` +
					` values ('${loc.postcode}', '${city}', '${state}', 'ES', '${this.coverage}', ${timeSlot});`
				);
			})
			.join('\n');
	}

	/**
	 * Generate INSERT statements for locations with unknown data
	 */
	generateInsertUnknown(locations: ILocation[]): string {
		const unknownLocations = locations.filter(
			(loc) => !loc.city || !loc.state || loc.city === 'Unknown' || loc.state === 'Unknown'
		);

		if (unknownLocations.length === 0) return '';

		return unknownLocations
			.map((loc) => {
				const city = loc.city || 'Unknown';
				const state = loc.state || 'Unknown';
				return (
					`insert into locations (postcode, city, state, country, coverage, "timeSlot")` +
					` values ('${loc.postcode}', '${city}', '${state}', 'ES', '${this.coverage}', '6h');`
				);
			})
			.join('\n');
	}

	/**
	 * Generate UPDATE statements for locations to update
	 */
	generateUpdate(locations: ILocation[]): string {
		if (locations.length === 0) return '';

		return locations
			.map((loc) => {
				const city = escapeSQLString(loc.city) || 'Unknown';
				const state = loc.state || 'Unknown';
				return `update locations set city = '${city}', state = '${state}', "timeSlot" = '6h' where postcode = '${loc.postcode}' and coverage = '${this.coverage}';`;
			})
			.join('\n');
	}

	/**
	 * Generate SELECT statement to check current locations
	 */
	generateSelectCheck(locations: ILocation[]): string {
		if (locations.length === 0) return '';

		const postcodes = locations.map((loc) => `'${loc.postcode}'`).join(', ');
		return `select * from locations where coverage = '${this.coverage}' and postcode in (${postcodes});`;
	}
}
