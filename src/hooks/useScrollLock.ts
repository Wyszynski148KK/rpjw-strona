'use client'

import { useEffect } from 'react'

let activeLocks = 0
let savedHtmlOverflow = ''
let savedBodyOverflow = ''
let savedBodyPaddingRight = ''

function lock() {
  if (activeLocks === 0) {
    const { documentElement, body } = document
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth
    savedHtmlOverflow = documentElement.style.overflow
    savedBodyOverflow = body.style.overflow
    savedBodyPaddingRight = body.style.paddingRight
    documentElement.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`
  }
  activeLocks += 1
}

function unlock() {
  activeLocks = Math.max(0, activeLocks - 1)
  if (activeLocks === 0) {
    document.documentElement.style.overflow = savedHtmlOverflow
    document.body.style.overflow = savedBodyOverflow
    document.body.style.paddingRight = savedBodyPaddingRight
  }
}

export function useScrollLock(isLocked: boolean): void {
  useEffect(() => {
    if (!isLocked) return
    lock()
    return unlock
  }, [isLocked])
}
