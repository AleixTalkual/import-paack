import { Location } from '../entities/Location';
import type { BlockedCoverage, CoverageDiff, CoverageStatistics } from '../types';

/**
 * Coverage Analysis Service
 * Handles all comparison logic between current and new coverage data
 * Follows Single Responsibility Principle (SRP)
 */
export class CoverageAnalysisService {
	private readonly blockedPostcodes: Set<string>;

	constructor(blockedCoverages: BlockedCoverage[]) {
		this.blockedPostcodes = new Set(blockedCoverages.map((b) => b['CP Texto']));
	}

	/**
	 * Analyze differences between current and new coverage data
	 */
	analyze(current: Location[], next: Location[]): CoverageDiff {
		const currentMap = new Map(current.map((loc) => [loc.postcode, loc]));
		const nextMap = new Map(next.map((loc) => [loc.postcode, loc]));

		const toRemove: Location[] = [];
		const toAdd: Location[] = [];
		const toUpdate: Location[] = [];
		const knownData: Location[] = [];
		const unknownData: Location[] = [];

		// Find locations to remove (in current but not in next)
		for (const location of current) {
			if (!nextMap.has(location.postcode)) {
				toRemove.push(location);
			}
		}

		// Find locations to add or update (in next)
		for (const location of next) {
			const currentLocation = currentMap.get(location.postcode);

			if (!currentLocation) {
				// New location
				toAdd.push(location);
				if (location.hasKnownData) {
					knownData.push(location);
				} else {
					unknownData.push(location);
				}
			} else {
				// Existing location - check if time slot changed
				if (location.hasTimeSlotChanged(currentLocation)) {
					toUpdate.push(location);
				}
			}
		}

		return {
			toAdd,
			toRemove,
			toUpdate,
			knownData,
			unknownData,
		};
	}

	/**
	 * Filter locations by blacklist
	 */
	filterByBlacklist(
		locations: Location[],
		blacklist: Set<string>
	): { filtered: Location[]; removed: string[] } {
		const removed: string[] = [];
		const filtered = locations.filter((location) => {
			if (blacklist.has(location.postcode)) {
				removed.push(location.postcode);
				return false;
			}
			return true;
		});
		return { filtered, removed };
	}

	/**
	 * Filter locations by blocked postcodes
	 */
	filterByBlocked(locations: Location[]): { filtered: Location[]; removed: Location[] } {
		const filtered: Location[] = [];
		const removed: Location[] = [];

		for (const location of locations) {
			if (this.blockedPostcodes.has(location.postcode)) {
				removed.push(location);
			} else {
				filtered.push(location);
			}
		}

		return { filtered, removed };
	}

	/**
	 * Filter non-peninsula locations
	 */
	filterNonPeninsula(locations: Location[]): { filtered: Location[]; removed: Location[] } {
		const filtered: Location[] = [];
		const removed: Location[] = [];

		for (const location of locations) {
			if (location.isNonPeninsula() || location.hasNonPeninsulaPrefix()) {
				removed.push(location);
			} else {
				filtered.push(location);
			}
		}

		return { filtered, removed };
	}

	/**
	 * Separate locations by data completeness
	 */
	separateByDataCompleteness(locations: Location[]): { known: Location[]; unknown: Location[] } {
		const known: Location[] = [];
		const unknown: Location[] = [];

		for (const location of locations) {
			if (location.hasKnownData) {
				known.push(location);
			} else {
				unknown.push(location);
			}
		}

		return { known, unknown };
	}

	/**
	 * Generate statistics from coverage diff
	 */
	getStatistics(diff: CoverageDiff, currentCount: number, newCount: number): CoverageStatistics {
		return {
			currentCount,
			newCount,
			diff: newCount - currentCount,
			toAddCount: diff.toAdd.length,
			toRemoveCount: diff.toRemove.length,
			toUpdateCount: diff.toUpdate.length,
			knownDataCount: diff.knownData.length,
			unknownDataCount: diff.unknownData.length,
		};
	}
}
