import { buildReorderRequest, moveItem } from './reorder'

const items = [
  { id: 1, orderKey: 'a0' },
  { id: 2, orderKey: 'a1' },
  { id: 3, orderKey: 'a2' },
]

describe('zmiana kolejności', () => {
  it('przesuwa element na wskazane miejsce', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a'])
    expect(moveItem(['a', 'b', 'c'], 2, 1)).toEqual(['a', 'c', 'b'])
  })

  it('w dół ustawia za celem, w górę przed celem', () => {
    expect(buildReorderRequest('specializations', items, 0, 1)).toMatchObject({
      docsToMove: [1],
      newKeyWillBe: 'greater',
      target: { id: 2, key: 'a1' },
    })
    expect(buildReorderRequest('specializations', items, 2, 0)).toMatchObject({
      docsToMove: [3],
      newKeyWillBe: 'less',
      target: { id: 1, key: 'a0' },
    })
  })

  it('nic nie wysyła poza zakresem i bez zmiany miejsca', () => {
    expect(buildReorderRequest('specializations', items, 0, -1)).toBeNull()
    expect(buildReorderRequest('specializations', items, 1, 1)).toBeNull()
  })
})
