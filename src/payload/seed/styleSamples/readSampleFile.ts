import { readFile } from 'fs/promises'
import path from 'path'

import mammoth from 'mammoth'

import { htmlToText } from './htmlToText'

export type SampleFileContent = {
  text: string
  warnings: string[]
}

type SampleReader = (file: string) => Promise<SampleFileContent>

const unknownStyleMessage = 'Unrecognised paragraph style'

const docxStyleMap = [
  "p[style-name='TOC Heading'] => !",
  "p[style-name^='toc '] => !",
  "p[style-name='Title'] => h1:fresh",
  "p[style-name='Tytuł'] => h1:fresh",
  "p[style-name='Subtitle'] => h2:fresh",
  "p[style-name='Podtytuł'] => h2:fresh",
]

async function readDocx(file: string): Promise<SampleFileContent> {
  const { value, messages } = await mammoth.convertToHtml(
    { path: file },
    {
      styleMap: docxStyleMap,
      convertImage: mammoth.images.imgElement(async () => ({ src: '' })),
    },
  )
  return {
    text: htmlToText(value),
    warnings: [...new Set(messages.map(({ message }) => message))].filter(
      (message) => !message.startsWith(unknownStyleMessage),
    ),
  }
}

async function readPlainText(file: string): Promise<SampleFileContent> {
  const text = (await readFile(file, 'utf8')).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  return { text: text.replace(/\n{3,}/g, '\n\n').trim(), warnings: [] }
}

async function readPdf(file: string): Promise<SampleFileContent> {
  const { extractText, getDocumentProxy } = await import('unpdf')
  const document = await getDocumentProxy(new Uint8Array(await readFile(file)))
  const { text } = await extractText(document, { mergePages: false })
  return {
    text: text
      .map((page) => page.trim())
      .filter(Boolean)
      .join('\n\n'),
    warnings: ['PDF nie zachowuje akapitów i śródtytułów – sprawdź tekst albo użyj pliku .docx'],
  }
}

const readers: Record<string, SampleReader> = {
  '.docx': readDocx,
  '.txt': readPlainText,
  '.md': readPlainText,
  '.pdf': readPdf,
}

export function isSupportedSampleFile(file: string): boolean {
  return path.extname(file).toLowerCase() in readers && !path.basename(file).startsWith('~$')
}

export function readSampleFile(file: string): Promise<SampleFileContent> {
  return readers[path.extname(file).toLowerCase()](file)
}
