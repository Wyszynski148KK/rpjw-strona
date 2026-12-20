import path from 'path'

import { buildStyleSamples } from './buildStyleSamples'
import { findPersonalData } from './findPersonalData'
import { isSupportedSampleFile, readSampleFile } from './readSampleFile'
import { mergeStyleSamples } from './seedAiStyle'
import { splitText } from './splitText'

import type { StyleSampleRecord } from './styleSampleRecord'

const docxFixture = path.resolve(__dirname, 'fixtures/wpis-testowy.docx')

const record = (title: string, text: string, part = 1, parts = 1): StyleSampleRecord => ({
  title,
  part,
  parts,
  kind: 'post',
  text,
  characters: text.length,
})

describe('generator próbek stylu', () => {
  it('czyta .docx z akapitami, śródtytułami i listą', async () => {
    const { text } = await readSampleFile(docxFixture)
    const [sample] = buildStyleSamples(docxFixture, text)
    expect(sample.title).toBe('Kredyt konsumencki w praktyce')
    expect(sample.text).toBe(
      [
        'Umowa kredytu bywa długa i trudna w odbiorze.',
        'Warto przeczytać ją spokojnie, punkt po punkcie.',
        '## Co sprawdzić',
        '- wysokość opłat\n- termin spłaty',
        'W razie wątpliwości zapytaj radcę prawnego.',
      ].join('\n\n'),
    )
    expect(sample.characters).toBe(sample.text.length)
  })

  it('bez nagłówka bierze tytuł z nazwy pliku', () => {
    expect(buildStyleSamples('C:/x/Najem_lokalu.txt', 'Sam tekst.')[0].title).toBe('Najem lokalu')
    expect(buildStyleSamples('Najem.docx', 'Wstęp.\n\n# Śródtytuł\n\nTekst.')[0]).toMatchObject({
      title: 'Najem',
      text: 'Wstęp.\n\n# Śródtytuł\n\nTekst.',
    })
  })

  it('pomija pliki tymczasowe Worda i nieobsługiwane formaty', () => {
    expect(isSupportedSampleFile('wpis.DOCX')).toBe(true)
    expect(isSupportedSampleFile('~$wpis.docx')).toBe(false)
    expect(isSupportedSampleFile('zdjecie.png')).toBe(false)
  })

  it('dzieli za długi tekst na numerowane części bez utraty treści', () => {
    const paragraphs = Array.from({ length: 5 }, (_, index) => `${index}`.repeat(2_500))
    const samples = buildStyleSamples('wpis.txt', paragraphs.join('\n\n'))
    expect(samples.map(({ part, parts }) => `${part}/${parts}`)).toEqual(['1/3', '2/3', '3/3'])
    expect(samples.every(({ characters }) => characters <= 6_000)).toBe(true)
    expect(samples.map(({ text }) => text).join('\n\n')).toBe(paragraphs.join('\n\n'))
    expect(splitText('Jedno zdanie. Drugie zdanie.', 15)).toEqual([
      'Jedno zdanie.',
      'Drugie zdanie.',
    ])
  })

  it('wypisuje możliwe dane osobowe', () => {
    const text =
      'Jan Kowalski i Anna Nowak, ul. Długa 5/7, 40-001 Katowice, PESEL 90010112345, tel. 600 700 800, a.nowak@example.com, sygn. akt I C 123/24.'
    const kinds = findPersonalData(text).map(({ kind, value }) => `${kind}: ${value}`)
    expect(kinds).toEqual(
      expect.arrayContaining([
        'PESEL: 90010112345',
        'e-mail: a.nowak@example.com',
        'telefon: 600 700 800',
        'adres: ul. Długa 5/7',
        'sygnatura: I C 123/24',
        'imię i nazwisko: Jan Kowalski',
        'imię i nazwisko: Anna Nowak',
      ]),
    )
    expect(findPersonalData('Historia p. Janiny\n\nPrzedstawię ją.')).toEqual([
      { kind: 'imię i nazwisko', value: 'p. Janiny' },
    ])
    expect(findPersonalData('Sąd Najwyższy w 2023 r. wydał uchwałę.')).toEqual([])
  })
})

describe('seed próbek stylu', () => {
  const records = [record('Kredyt', 'Część 1', 1, 2), record('Kredyt', 'Część 2', 2, 2)]

  it('jest idempotentny po tytule i części', () => {
    const first = mergeStyleSamples([], records)
    expect(first.summary).toMatchObject({ created: 2 })
    expect(first.samples.map(({ title }) => title)).toEqual(['Kredyt (1/2)', 'Kredyt (2/2)'])
    const second = mergeStyleSamples(first.samples, records)
    expect(second.summary).toEqual({ created: 0, skipped: 2, updated: 0, removed: 0 })
    expect(second.samples).toEqual(first.samples)
  })

  it('nie rusza próbek dodanych ręcznie i zachowuje wyłączenie próbki', () => {
    const manual = { id: 'a', title: 'Kredyt', kind: 'other' as const, text: 'Ręczna' }
    const [seeded] = mergeStyleSamples([], records).samples
    const { samples, summary } = mergeStyleSamples(
      [manual, { ...seeded, active: false }],
      [record('Kredyt', 'Nowa treść', 1, 2)],
    )
    expect(samples).toEqual([manual, { ...seeded, active: false, text: 'Nowa treść' }])
    expect(summary).toEqual({ created: 0, skipped: 0, updated: 1, removed: 0 })
  })
})
