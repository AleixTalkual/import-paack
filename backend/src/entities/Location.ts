import type { DbLocation, RawLocation } from '../types';
import { NonPeninsulaRegion, ProvincePrefix, TimeSlot } from '../types';

/**
 * Location Entity
 * Encapsulates all location-related logic following OOP principles
 */
export class Location {
	#postcode: string;
	#city: string;
	#state: string;
	#ccaa: string;
	#hasTimeSlot: boolean;
	#hasSaturday: boolean;
	#hasSunday: boolean;
	#frequency: string;
	#warehouse: string;

	constructor(data: RawLocation) {
		this.#postcode = data['CP Texto'];
		this.#city = data.Población;
		this.#state = data.Provincia;
		this.#ccaa = data.CCAA;
		this.#hasTimeSlot = data.Franja === 'SI';
		this.#hasSaturday = data.Sábado === 'SI';
		this.#hasSunday = data.Domingo === 'SI';
		this.#frequency = data.Frecuencia;
		this.#warehouse = data['Almacén destino'];
	}

	// Factory method for database format
	static fromDb(data: DbLocation): Location {
		const raw: RawLocation = {
			'CP Texto': data.postcode,
			Población: data.city,
			Provincia: data.state,
			CCAA: '',
			Franja: data.timeSlot === TimeSlot.PRIORITY ? 'SI' : 'NO',
			Sábado: 'NO',
			Domingo: 'NO',
			Frecuencia: '',
			'Almacén destino': '',
		};
		return new Location(raw);
	}

	// Getters
	get postcode(): string {
		return this.#postcode;
	}

	get city(): string {
		return this.#city;
	}

	get state(): string {
		return this.#state;
	}

	get ccaa(): string {
		return this.#ccaa;
	}

	get hasTimeSlot(): boolean {
		return this.#hasTimeSlot;
	}

	get timeSlot(): TimeSlot {
		return this.#hasTimeSlot ? TimeSlot.PRIORITY : TimeSlot.STANDARD;
	}

	get hasKnownData(): boolean {
		return (
			this.#city !== '' &&
			this.#city !== 'Unknown' &&
			this.#state !== '' &&
			this.#state !== 'Unknown'
		);
	}

	get hasUnknownData(): boolean {
		return (
			this.#city === '' ||
			this.#city === 'Unknown' ||
			this.#state === '' ||
			this.#state === 'Unknown'
		);
	}

	// Enrich with external data
	enrich(correosData: { city: string; state: string; ccaa?: string }): void {
		if (correosData.city) {
			this.#city = correosData.city;
		}
		if (correosData.state) {
			this.#state = correosData.state;
		}
		if (correosData.ccaa) {
			this.#ccaa = correosData.ccaa;
		}
	}

	// Check if location is in non-peninsula region
	isNonPeninsula(): boolean {
		const nonPeninsulaRegions = [
			NonPeninsulaRegion.BALEARES,
			NonPeninsulaRegion.CANARIAS,
			NonPeninsulaRegion.CEUTA,
			NonPeninsulaRegion.MELILLA,
		];
		return nonPeninsulaRegions.includes(this.#state as NonPeninsulaRegion);
	}

	// Check if postcode prefix indicates non-peninsula
	hasNonPeninsulaPrefix(): boolean {
		const prefixes = [
			ProvincePrefix.BALEARES,
			ProvincePrefix.LAS_PALMAS,
			ProvincePrefix.SANTA_CRUZ_TENERIFE,
			ProvincePrefix.CEUTA,
			ProvincePrefix.MELILLA,
		];
		return prefixes.some((prefix) => this.#postcode.startsWith(prefix));
	}

	// Convert to database format
	toDbFormat(coverage: string = 'paack'): DbLocation {
		return {
			postcode: this.#postcode,
			city: this.#city || 'Unknown',
			state: this.#state || 'Unknown',
			country: 'ES',
			coverage,
			timeSlot: this.timeSlot,
		};
	}

	// Convert to raw format
	toRaw(): RawLocation {
		return {
			'CP Texto': this.#postcode,
			Población: this.#city,
			Provincia: this.#state,
			CCAA: this.#ccaa,
			Franja: this.#hasTimeSlot ? 'SI' : 'NO',
			Sábado: this.#hasSaturday ? 'SI' : 'NO',
			Domingo: this.#hasSunday ? 'SI' : 'NO',
			Frecuencia: this.#frequency,
			'Almacén destino': this.#warehouse,
		};
	}

	// Check if time slot has changed from another location
	hasTimeSlotChanged(other: Location): boolean {
		return this.timeSlot !== other.timeSlot;
	}

	// Create a copy with updated time slot
	withUpdatedTimeSlot(newTimeSlot: TimeSlot): Location {
		const raw = this.toRaw();
		raw.Franja = newTimeSlot === TimeSlot.PRIORITY ? 'SI' : 'NO';
		return new Location(raw);
	}

	// Equality check
	equals(other: Location): boolean {
		return this.#postcode === other.postcode;
	}
}
