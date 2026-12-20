import { useForm } from '@payloadcms/ui'
import { useCallback } from 'react'

export function useApplyAiText() {
  const { dispatchFields, getField, setModified } = useForm()

  const markAsGenerated = useCallback(() => {
    if (!getField('aiGenerated')) return
    dispatchFields({ type: 'UPDATE', path: 'aiGenerated', value: true })
    dispatchFields({ type: 'UPDATE', path: 'aiVerified', value: false })
    setModified(true)
  }, [dispatchFields, getField, setModified])

  const applyToField = useCallback(
    (path: string, value: string) => {
      dispatchFields({ type: 'UPDATE', path, value, valid: true })
      markAsGenerated()
      setModified(true)
    },
    [dispatchFields, markAsGenerated, setModified],
  )

  return { applyToField, markAsGenerated }
}
