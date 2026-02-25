import type { DbLocation, RawLocation } from '../types';
import { NonPeninsulaRegion, ProvincePrefix, TimeSlot } from '../types';

/**
 * Location Entity
 * Encapsulates all location-related logic following OOP principles
 */
export class Location {
	private readonly _postcode: string;
	private _city: string;
	private _state: string;
	private _ccaa: string;
	private readonly _hasTimeSlot: boolean;
	private readonly _hasSaturday: boolean;
	private readonly _hasSunday: boolean;
	private readonly _frequency: string;
	private readonly _warehouse: string;

	constructor(data: RawLocation) {
		this._postcode = data['CP Texto'];
		this._city = data.Población;
		this._state = data.Provincia;
		this._ccaa = data.CCAA;
		this._hasTimeSlot = data.Franja === 'SI';
		this._hasSaturday = data.Sábado === 'SI';
		this._hasSunday = data.Domingo === 'SI';
		this._frequency = data.Frecuencia;
		this._warehouse = data['Almacén destino'];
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
		return this._postcode;
	}

	get city(): string {
		return this._city;
	}

	get state(): string {
		return this._state;
	}

	get ccaa(): string {
		return this._ccaa;
	}

	get hasTimeSlot(): boolean {
		return this._hasTimeSlot;
	}

	get timeSlot(): TimeSlot {
		return this._hasTimeSlot ? TimeSlot.PRIORITY : TimeSlot.STANDARD;
	}

	get hasKnownData(): boolean {
		return (
			this._city !== '' &&
			this._city !== 'Unknown' &&
			this._state !== '' &&
			this._state !== 'Unknown'
		);
	}

	get hasUnknownData(): boolean {
		return (
			this._city === '' ||
			this._city === 'Unknown' ||
			this._state === '' ||
			this._state === 'Unknown'
		);
	}

	// Enrich with external data
	enrich(correosData: { city: string; state: string; ccaa?: string }): void {
		if (correosData.city) {
			this._city = correosData.city;
		}
		if (correosData.state) {
			this._state = correosData.state;
		}
		if (correosData.ccaa) {
			this._ccaa = correosData.ccaa;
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
		return nonPeninsulaRegions.includes(this._state as NonPeninsulaRegion);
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
		return prefixes.some((prefix) => this._postcode.startsWith(prefix));
	}

	// Convert to database format
	toDbFormat(coverage: string = 'paack'): DbLocation {
		return {
			postcode: this._postcode,
			city: this._city || 'Unknown',
			state: this._state || 'Unknown',
			country: 'ES',
			coverage,
			timeSlot: this.timeSlot,
		};
	}

	// Convert to raw format
	toRaw(): RawLocation {
		return {
			'CP Texto': this._postcode,
			Población: this._city,
			Provincia: this._state,
			CCAA: this._ccaa,
			Franja: this._hasTimeSlot ? 'SI' : 'NO',
			Sábado: this._hasSaturday ? 'SI' : 'NO',
			Domingo: this._hasSunday ? 'SI' : 'NO',
			Frecuencia: this._frequency,
			'Almacén destino': this._warehouse,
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
		return this._postcode === other._postcode;
	}
}
