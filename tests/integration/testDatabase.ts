export const defaultTestDatabaseUrl = 'postgres://postgres:postgres@localhost:5433/rpjw_test'

export function getTestDatabaseUrl(): string {
  return process.env.TEST_DATABASE_URL || defaultTestDatabaseUrl
}
