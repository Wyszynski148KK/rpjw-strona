export type JsonLdObject = { [key: string]: JsonLdValue }

export const schemaContext = 'https://schema.org'

export type JsonLdValue = string | number | boolean | null | JsonLdValue[] | JsonLdObject

const unsafeCharacters: Record<string, string> = {
  '<': '\\u003c',
  '>': '\\u003e',
  '&': '\\u0026',
}

export function serializeJsonLd(data: JsonLdValue): string {
  return JSON.stringify(data).replace(/[<>&]/g, (character) => unsafeCharacters[character])
}
