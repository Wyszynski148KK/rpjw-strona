import { existsSync, readdirSync, writeFileSync } from 'fs'
import path from 'path'

import { buildStyleSamples } from './buildStyleSamples'
import { findPersonalData } from './findPersonalData'
import { isSupportedSampleFile, readSampleFile } from './readSampleFile'
import { styleSamplesDataFile, styleSamplesSourceDir } from './styleSamplePaths'
import { styleSampleKey } from './styleSampleRecord'

import type { StyleSampleRecord } from './styleSampleRecord'

function readSourceDir(argv: string[]): string {
  const directory = argv.find((argument) => !argument.startsWith('--'))
  return directory ? path.resolve(directory) : styleSamplesSourceDir
}

async function convertFile(file: string): Promise<StyleSampleRecord[]> {
  const { text, warnings } = await readSampleFile(file)
  const records = buildStyleSamples(file, text)
  const characters = records.reduce((sum, record) => sum + record.characters, 0)
  console.log(`• ${path.basename(file)}: ${characters} znaków, części: ${records.length}`)
  if (records.length === 0) console.warn('  ! brak tekstu w pliku – pominięto')
  warnings.forEach((warning) => console.warn(`  ! ${warning}`))

  const personalData = findPersonalData(text)
  if (personalData.length > 0) {
    console.warn('  ? możliwe dane osobowe – sprawdź i zdecyduj (nic nie zostało zmienione):')
    personalData.forEach(({ kind, value }) => console.warn(`    - ${kind}: ${value}`))
  }
  return records
}

async function main() {
  const sourceDir = readSourceDir(process.argv.slice(2))
  if (!existsSync(sourceDir)) {
    console.error(`Brak katalogu ${sourceDir}. Umieść w nim pliki .docx, .txt, .md lub .pdf.`)
    process.exit(1)
  }
  const entries = readdirSync(sourceDir).sort((a, b) => a.localeCompare(b, 'pl'))
  const files = entries.filter(isSupportedSampleFile)
  entries
    .filter((entry) => !files.includes(entry))
    .forEach((entry) => console.warn(`! pominięto nieobsługiwany plik: ${entry}`))
  if (files.length === 0) {
    console.error('Brak plików do przetworzenia – plik JSON pozostaje bez zmian.')
    process.exit(1)
  }

  const records = new Map<string, StyleSampleRecord>()
  for (const file of files) {
    for (const record of await convertFile(path.join(sourceDir, file))) {
      const key = styleSampleKey(record)
      if (records.has(key)) console.warn(`  ! powtórzony tytuł „${record.title}” – zostaje ostatni`)
      records.set(key, record)
    }
  }
  writeFileSync(styleSamplesDataFile, `${JSON.stringify([...records.values()], null, 2)}\n`)
  console.log(
    `Zapisano ${records.size} próbek do ${path.relative(process.cwd(), styleSamplesDataFile)}`,
  )
}

await main()
