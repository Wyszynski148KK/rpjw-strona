export type InquiryStatus = 'new' | 'read' | 'answered'

export async function updateInquiryStatus(
  apiUrl: string,
  id: number | string,
  status: InquiryStatus,
): Promise<{ status: InquiryStatus; answeredAt?: string | null }> {
  const response = await fetch(`${apiUrl}/inquiries/${id}?depth=0`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
  if (!response.ok) throw new Error(`Nie udało się zmienić statusu zapytania (${response.status})`)
  const { doc } = (await response.json()) as {
    doc: { status: InquiryStatus; answeredAt?: string | null }
  }
  return doc
}
