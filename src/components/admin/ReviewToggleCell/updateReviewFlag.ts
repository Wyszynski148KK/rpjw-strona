export type ReviewFlag = 'visible' | 'featured'

export async function updateReviewFlag(
  apiUrl: string,
  id: number | string,
  flag: ReviewFlag,
  value: boolean,
): Promise<void> {
  const response = await fetch(`${apiUrl}/reviews/${id}?depth=0`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ [flag]: value }),
  })
  if (!response.ok) throw new Error(`Nie udało się zapisać opinii (${response.status})`)
}
