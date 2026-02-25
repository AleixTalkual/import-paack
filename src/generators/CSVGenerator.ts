import type { DbLocation, ILocation } from '../types';

/**
 * CSV Generator Service
 * Generates CSV files for different operations
 * Follows Single Responsibility Principle
 */
export class CSVGenerator {
	private readonly coverage: string;

	constructor(coverage: string = 'paack') {
		this.coverage = coverage;
	}

	/**
	 * Escape CSV field value
	 */
	private escapeField(value: string | undefined): string {
		if (value === undefined || value === null) return '';
		return String(value).replace(/"/g, '""');
	}

	/**
	 * Wrap value in quotes for CSV
	 */
	private quote(value: string | undefined): string {
		return `"${this.escapeField(value)}"`;
	}

	/**
	 * Generate CSV for locations to remove (from ILocation)
	 */
	generateRemoveFromILocation(locations: ILocation[]): string {
		const headers = 'postcode,city,state,country,coverage,timeSlot,reason';
		if (locations.length === 0) return `${headers}\n`;

		const rows = locations.map((loc) => {
			return [
				this.quote(loc.postcode),
				this.quote(loc.city || 'Unknown'),
				this.quote(loc.state || 'Unknown'),
				this.quote('ES'),
				this.quote(this.coverage),
				this.quote('6h'),
				this.quote('No longer in new coverage list'),
			].join(',');
		});

		return [headers, ...rows].join('\n');
	}

	/**
	 * Generate CSV for locations to remove
	 */
	generateRemove(locations: DbLocation[]): string {
		const headers = 'postcode,city,state,country,coverage,timeSlot,reason';
		if (locations.length === 0) return `${headers}\n`;

		const rows = locations.map((loc) => {
			return [
				this.quote(loc.postcode),
				this.quote(loc.city || 'Unknown'),
				this.quote(loc.state || 'Unknown'),
				this.quote(loc.country),
				this.quote(this.coverage),
				this.quote(loc.timeSlot),
				this.quote('No longer in new coverage list'),
			].join(',');
		});

		return [headers, ...rows].join('\n');
	}

	/**
	 * Generate CSV for locations to add
	 */
	generateAdd(locations: ILocation[]): string {
		const headers = 'postcode,city,state,country,coverage,timeSlot';
		if (locations.length === 0) return `${headers}\n`;

		const rows = locations.map((loc) => {
			return [
				this.quote(loc.postcode),
				this.quote(loc.city),
				this.quote(loc.state),
				this.quote('ES'),
				this.quote(this.coverage),
				this.quote('6h'),
			].join(',');
		});

		return [headers, ...rows].join('\n');
	}

	/**
	 * Generate CSV for new locations (with unknown data)
	 */
	generateNewLocations(locations: ILocation[]): string {
		const unknownLocations = locations.filter(
			(loc) => !loc.city || !loc.state || loc.city === 'Unknown' || loc.state === 'Unknown'
		);

		const headers = 'postcode,city,state,country,coverage,timeSlot,status';
		if (unknownLocations.length === 0) return `${headers}\n`;

		const rows = unknownLocations.map((loc) => {
			return [
				this.quote(loc.postcode),
				this.quote('Unknown'),
				this.quote('Unknown'),
				this.quote('ES'),
				this.quote(this.coverage),
				this.quote('6h'),
				this.quote('Needs geographic data research'),
			].join(',');
		});

		return [headers, ...rows].join('\n');
	}

	/**
	 * Generate CSV for locations to update
	 */
	generateUpdate(locations: ILocation[]): string {
		const headers = 'postcode,old_timeSlot,new_timeSlot,city,state,country,coverage,change_reason';
		if (locations.length === 0) return `${headers}\n`;

		const rows = locations.map((loc) => {
			return [
				this.quote(loc.postcode),
				this.quote('6h'),
				this.quote('4h'),
				this.quote(loc.city),
				this.quote(loc.state),
				this.quote('ES'),
				this.quote(this.coverage),
				this.quote('Updated from 6h to 4h'),
			].join(',');
		});

		return [headers, ...rows].join('\n');
	}
}
