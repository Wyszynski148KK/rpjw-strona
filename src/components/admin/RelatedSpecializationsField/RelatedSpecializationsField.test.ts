import { toggleRelated } from './RelatedSpecializationsField'

vi.mock('@payloadcms/ui', () => ({}))

it('wybiera i odznacza, ale nie więcej niż limit', () => {
  expect(toggleRelated([1], 2, 3)).toEqual([1, 2])
  expect(toggleRelated([1, 2, 3], 4, 3)).toEqual([1, 2, 3])
  expect(toggleRelated([1, 2, 3], 2, 3)).toEqual([1, 3])
})
