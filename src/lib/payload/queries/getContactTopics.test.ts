import { toContactTopics } from './getContactTopics'

vi.mock('./getMenuSpecializations', () => ({ getMenuSpecializations: vi.fn() }))

describe('toContactTopics', () => {
  it('lista specjalizacji w kolejności z panelu i „Inna sprawa” na końcu', () => {
    expect(toContactTopics(['Spory z bankami', 'Umowy', 'Inna sprawa', 'Umowy', ''])).toEqual([
      'Spory z bankami',
      'Umowy',
      'Inna sprawa',
    ])
  })
})
