'use client'

import { useEffect, useState } from 'react'

export const officePhoneEndpoint = '/next/office-phone'

export function useOfficePhone(): string | null {
  const [phone, setPhone] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch(officePhoneEndpoint, { signal: controller.signal })
      .then((response) => response.json())
      .then((data: { phone?: unknown }) => {
        if (typeof data.phone === 'string') setPhone(data.phone)
      })
      .catch(() => undefined)
    return () => controller.abort()
  }, [])

  return phone
}
