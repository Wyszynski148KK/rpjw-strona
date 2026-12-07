import type { Payload } from 'payload'

export async function seed(payload: Payload): Promise<void> {
  payload.logger.info('Seed: brak danych startowych do wczytania w tym etapie')
}
