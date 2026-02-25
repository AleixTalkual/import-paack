import type { EnrichmentResult } from './services/LocationEnricherService';
import type { CoverageStatistics } from './types';
import type { Location } from './entities/Location';

/**
 * Output formatters for console and file reports
 */
export class OutputFormatter {
	/**
	 * Print statistics summary
	 */
	static printStatistics(stats: CoverageStatistics): void {
		console.info('\n📊 COVERAGE ANALYSIS:');
		console.info('┌─────────────────────────────────┬─────────────┐');
		console.info(
			`│ New coverage locations          │ ${stats.newCount.toLocaleString().padStart(11)} │`
		);
		console.info(
			`│ Current coverage locations      │ ${stats.currentCount.toLocaleString().padStart(11)} │`
		);
		const diffStr =
			stats.diff > 0 ? `+${stats.diff.toLocaleString()}` : stats.diff.toLocaleString();
		console.info(`│ Difference                      │ ${diffStr.padStart(11)} │`);
		console.info('└─────────────────────────────────┴─────────────┘\n');
	}

	/**
	 * Print enrichment result
	 */
	static printEnrichmentResult(result: EnrichmentResult): void {
		const rate = ((result.enhanced / result.total) * 100).toFixed(1);
		console.info(`✨ Enhanced ${result.enhanced.toLocaleString()} locations (${rate}%)`);
		console.info(`⚠️  ${result.notFound.toLocaleString()} postcodes not found in correos data`);
	}

	/**
	 * Print blacklist filtering result
	 */
	static printBlacklistResult(removed: Location[], total: number): void {
		if (removed.length > 0) {
			console.info(`\n❌ Found ${removed.length} blacklisted postcodes:\n`);
			console.info('┌──────────┬──────────────────────────────┬──────────────────────────────┐');
			console.info('│ CP       │ Ciudad                       │ Provincia                   │');
			console.info('├──────────┼──────────────────────────────┼──────────────────────────────┤');
			for (const loc of removed) {
				const city = (loc.city || 'Unknown').padEnd(28).slice(0, 28);
				const state = (loc.state || 'Unknown').padEnd(28).slice(0, 28);
				console.info(`│ ${loc.postcode} │ ${city} │ ${state} │`);
			}
			console.info('└──────────┴──────────────────────────────┴──────────────────────────────┘\n');
		}
		console.info(
			`✅ Filtered out ${removed.length.toLocaleString()} blacklisted postcodes from ${total.toLocaleString()} total`
		);
	}

	/**
	 * Print non-peninsula filtering result
	 */
	static printNonPeninsulaResult(removed: Location[], total: number): void {
		if (removed.length > 0) {
			console.info(`\n🌍 Found ${removed.length} non-peninsula postcodes:\n`);
			console.info('┌──────────┬──────────────────────────────┬──────────────────────────────┐');
			console.info('│ CP       │ Ciudad                       │ Provincia                   │');
			console.info('├──────────┼──────────────────────────────┼──────────────────────────────┤');
			for (const loc of removed) {
				const city = (loc.city || 'Unknown').padEnd(28).slice(0, 28);
				const state = (loc.state || 'Unknown').padEnd(28).slice(0, 28);
				console.info(`│ ${loc.postcode} │ ${city} │ ${state} │`);
			}
			console.info('└──────────┴──────────────────────────────┴──────────────────────────────┘\n');
		}
		console.info(
			`✅ Filtered out ${removed.length.toLocaleString()} non-peninsula postcodes from ${total.toLocaleString()} total`
		);
	}

	/**
	 * Print final summary
	 */
	static printSummary(totalTime: number, toAdd: number, toRemove: number, toUpdate: number): void {
		console.info(`\n${'='.repeat(60)}`);
		console.info('🎉 EXECUTION COMPLETED');
		console.info('='.repeat(60));
		console.info(`⏱️  Total execution time: ${totalTime}ms (${(totalTime / 1000).toFixed(2)}s)`);
		console.info(`📅 Completed at: ${new Date().toLocaleString()}`);
		console.info('='.repeat(60));
		console.info('\n📊 Summary:');
		console.info(`   • Locations to add: ${toAdd.toLocaleString()}`);
		console.info(`   • Locations to remove: ${toRemove.toLocaleString()}`);
		console.info(`   • Locations to update: ${toUpdate.toLocaleString()}`);
		console.info('\n✨ Ready to execute SQL commands!');
	}

	/**
	 * Print execution header
	 */
	static printHeader(): void {
		console.info(`\n${'='.repeat(60)}`);
		console.info('🚀 PAACK COVERAGE UPDATER');
		console.info('='.repeat(60));
		console.info(`📅 Started at: ${new Date().toLocaleString()}`);
		console.info(`${'='.repeat(60)}\n`);
	}
}
