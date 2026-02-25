import { createDirectoryIfNotExists, getCurrentDate, importJSONFromFileOrDefault, writeJSONToFile } from './utils'
import {
  Location,
  ExcelReaderService,
  LocationEnricherService,
  CoverageAnalysisService,
  SQLGenerator,
  CSVGenerator,
  OutputFormatter,
  logger,
  PAACK_BLACKLISTED_POSTCODES,
  type BlockedCoverage,
  type AppConfig
} from './src'

/**
 * Main execution
 */
const main = async () => {
  const scriptStartTime = Date.now()

  OutputFormatter.printHeader()

  // Configuration
  const currentDate = getCurrentDate()
  const config: AppConfig = {
    workPath: './data/coverage-paack',
    excelFilePath: './data/Cobertura_actualizada_Paack_x_Talkual_2026.xlsx',
    blockedCoveragesFile: 'blocked-coverage.json',
    currentCoverageFile: 'current-coverage.json',
    outputDir: `./sql/coverage-paack/${currentDate}`,
    correosDataPath: './data/correos/all-locations-correos.json'
  }

  // Initialize services
  const excelReader = new ExcelReaderService()
  const locationEnricher = new LocationEnricherService(config.correosDataPath)
  const sqlGenerator = new SQLGenerator('paack')
  const csvGenerator = new CSVGenerator('paack')

  // STEP 1: Read Excel file
  logger.step(1, 'Reading Excel file')
  const startTime = Date.now()
  const rawLocations = await excelReader.read(config.excelFilePath)
  const locations = rawLocations.map(data => new Location(data))
  logger.success(`Excel processed in ${Date.now() - startTime}ms - Found ${locations.length.toLocaleString()} records`)

  // STEP 2: Filter blacklisted postcodes
  logger.step(2, 'Filtering blacklisted postcodes')
  const beforeBlacklist = locations.length
  const blacklistResult = locations.filter(loc => !PAACK_BLACKLISTED_POSTCODES.has(loc.postcode))
  OutputFormatter.printBlacklistResult(
    locations.filter(loc => PAACK_BLACKLISTED_POSTCODES.has(loc.postcode)),
    beforeBlacklist
  )

  // STEP 3: Load blocked coverages
  logger.step(3, 'Loading blocked coverages')
  const blockedCoverages = await importJSONFromFileOrDefault<BlockedCoverage[]>(
    `${config.workPath}/${config.blockedCoveragesFile}`,
    [],
    logger
  )
  const analysisService = new CoverageAnalysisService(blockedCoverages)
  logger.success(`Loaded ${blockedCoverages.length.toLocaleString()} blocked postcodes`)

  // STEP 4: Enrich with location data (before filtering to show city/province)
  logger.step(4, 'Enhancing with location data')
  const enrichmentResult = await locationEnricher.enrich(blacklistResult)
  OutputFormatter.printEnrichmentResult(enrichmentResult)

  // STEP 5: Filter unreachable (non-peninsula) postcodes
  logger.step(5, 'Filtering unreachable postcodes')
  const { filtered: peninsulaLocations, removed: nonPeninsulaRemoved } = analysisService.filterNonPeninsula(blacklistResult)
  OutputFormatter.printNonPeninsulaResult(nonPeninsulaRemoved, blacklistResult.length)

  // STEP 6: Filter blocked postcodes
  const { filtered: blockedFiltered, removed: blockedRemoved } = analysisService.filterByBlocked(peninsulaLocations)
  if (blockedRemoved.length > 0) {
    const preview = blockedRemoved.slice(0, 10).map((loc) => `${loc.postcode} (${loc.city || 'Unknown'}, ${loc.state || 'Unknown'})`).join(', ')
    const suffix = blockedRemoved.length > 10 ? `, ... and ${blockedRemoved.length - 10} more` : ''
    logger.warning(`❌ Filtered out ${blockedRemoved.length} blocked postcodes: ${preview}${suffix}`)
  }

  // STEP 7: Load current coverage
  logger.step(6, 'Loading current coverage')
  const currentLocationsRaw = await importJSONFromFileOrDefault<any[]>(
    `${config.workPath}/${config.currentCoverageFile}`,
    [],
    logger
  )
  const currentLocations = currentLocationsRaw.map(data => Location.fromDb(data))
  logger.success(`Loaded ${currentLocations.length.toLocaleString()} current locations`)

  // Analysis
  const diff = analysisService.analyze(currentLocations, blockedFiltered)
  const stats = analysisService.getStatistics(diff, currentLocations.length, blockedFiltered.length)
  OutputFormatter.printStatistics(stats)

  // STEP 8: Create output directory (clears existing)
  logger.step(7, 'Creating output directory')
  await createDirectoryIfNotExists(config.outputDir, true)
  logger.success(`Output directory: ${config.outputDir}`)

  // STEP 9: Generate SQL and CSV files
  logger.step(8, 'Generating SQL and CSV files')

  const files = [
    { name: 'remove-locations', sql: sqlGenerator.generateDelete(diff.toRemove), csv: csvGenerator.generateRemoveFromILocation(diff.toRemove) },
    { name: 'add-locations', sql: sqlGenerator.generateInsert(diff.toAdd), csv: csvGenerator.generateAdd(diff.toAdd) },
    { name: 'new-locations', sql: sqlGenerator.generateInsertUnknown(diff.toAdd), csv: csvGenerator.generateNewLocations(diff.toAdd) },
    { name: 'check-locations', sql: sqlGenerator.generateSelectCheck(diff.toAdd), csv: '' },
    { name: 'update-locations', sql: sqlGenerator.generateUpdate(diff.toUpdate), csv: csvGenerator.generateUpdate(diff.toUpdate) }
  ]

  for (const file of files) {
    if (file.sql) {
      await writeJSONToFile(`${config.outputDir}/${file.name}.sql`, file.sql)
    }
    if (file.csv) {
      await writeJSONToFile(`${config.outputDir}/${file.name}.csv`, file.csv)
    }
  }

  // Summary
  const totalExecutionTime = Date.now() - scriptStartTime
  OutputFormatter.printSummary(
    totalExecutionTime,
    diff.toAdd.length,
    diff.toRemove.length,
    diff.toUpdate.length
  )
}

// Run the main function
main().catch(console.error)
