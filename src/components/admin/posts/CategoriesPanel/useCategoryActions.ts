import { toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { useAdminApi } from '@/hooks/useAdminApi'
import { getErrorMessage, requestAdminApi } from '@/lib/payload/adminApi'
import { slugify } from '@/lib/utils/slugify'

const failureMessage = 'Nie udało się zapisać kategorii. Spróbuj ponownie.'

export function useCategoryActions() {
  const apiUrl = useAdminApi()
  const router = useRouter()
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function run(
    path: string,
    method: 'POST' | 'PATCH' | 'DELETE',
    success: string,
    body?: Record<string, string>,
  ): Promise<boolean> {
    setIsBusy(true)
    setError(null)
    try {
      await requestAdminApi(`${apiUrl}/categories${path}`, {
        method,
        body,
        fallbackMessage: failureMessage,
      })
      toast.success(success)
      router.refresh()
      return true
    } catch (failure) {
      setError(getErrorMessage(failure, failureMessage))
      return false
    } finally {
      setIsBusy(false)
    }
  }

  return {
    isBusy,
    error,
    setError,
    create: (name: string) => run('', 'POST', 'Kategoria dodana.', { name, slug: slugify(name) }),
    rename: (id: number, name: string) =>
      run(`/${id}`, 'PATCH', 'Nazwa kategorii zmieniona.', { name, slug: slugify(name) }),
    remove: (id: number) => run(`/${id}`, 'DELETE', 'Kategoria usunięta.'),
  }
}
