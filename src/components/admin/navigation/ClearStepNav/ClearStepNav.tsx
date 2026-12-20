'use client'

import { useStepNav } from '@payloadcms/ui'
import { useEffect } from 'react'

export function ClearStepNav() {
  const { setStepNav } = useStepNav()
  useEffect(() => setStepNav([]), [setStepNav])
  return null
}
