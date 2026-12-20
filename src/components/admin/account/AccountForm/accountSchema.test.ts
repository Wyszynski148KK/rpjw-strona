import { accountSchema, toAccountUpdate } from './accountSchema'

const input = {
  name: 'Jan Nowak',
  email: 'jan@example.com',
  password: '',
  confirmPassword: '',
}

describe('formularz konta', () => {
  it('puste hasło nie trafia do zapisu', () => {
    const data = accountSchema.parse(input)
    expect(toAccountUpdate(data)).toEqual({ name: 'Jan Nowak', email: 'jan@example.com' })
  })

  it('odrzuca krótkie i różne hasła', () => {
    const short = { ...input, password: 'krotkie', confirmPassword: 'krotkie' }
    const different = { ...input, password: 'dlugie-haslo-123', confirmPassword: 'inne' }
    expect(accountSchema.safeParse(short).success).toBe(false)
    expect(accountSchema.safeParse(different).error?.issues[0].message).toBe(
      'Hasła nie są takie same.',
    )
  })
})
