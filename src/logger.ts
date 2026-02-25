/**
 * Logger service with formatted console output
 */
export class Logger {
	private readonly separator: string;

	constructor(separatorCount: number = 60) {
		this.separatorCount = separatorCount;
		this.separator = '='.repeat(separatorCount);
	}

	info(message: string): void {
		console.info(message);
	}

	warn(message: string): void {
		console.warn(message);
	}

	error(message: string): void {
		console.error(message);
	}

	step(step: number, title: string): void {
		console.info(`\n${this.separator}`);
		console.info(`STEP ${step}: ${title}`);
		console.info(this.separator);
	}

	header(title: string): void {
		console.info(`\n${this.separator}`);
		console.info(title);
		console.info(`${this.separator}\n`);
	}

	subHeader(title: string): void {
		console.info(`\n${title}`);
		console.info('-'.repeat(40));
	}

	success(message: string): void {
		console.info(`✅ ${message}`);
	}

	failure(message: string): void {
		console.info(`❌ ${message}`);
	}

	warning(message: string): void {
		console.info(`⚠️  ${message}`);
	}

	bullet(message: string): void {
		console.info(`   • ${message}`);
	}
}

export const logger = new Logger();
