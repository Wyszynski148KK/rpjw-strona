import { createIcon, createPathIcon } from './createIcon'

export const ChevronDownIcon = createPathIcon('ChevronDownIcon', 'M6 9l6 6 6-6')
export const ChevronLeftIcon = createPathIcon('ChevronLeftIcon', 'M15 5l-7 7 7 7')
export const ChevronRightIcon = createPathIcon('ChevronRightIcon', 'M9 5l7 7-7 7')
export const ArrowRightIcon = createPathIcon('ArrowRightIcon', 'M5 12h14M13 6l6 6-6 6')
export const ArrowUpIcon = createPathIcon('ArrowUpIcon', 'M12 19V5M6 11l6-6 6 6')
export const CheckIcon = createPathIcon('CheckIcon', 'M5 12l5 5L20 7')
export const PlusIcon = createPathIcon('PlusIcon', 'M12 5v14M5 12h14')
export const CloseIcon = createPathIcon('CloseIcon', 'M6 6l12 12M18 6L6 18')
export const SearchIcon = createPathIcon('SearchIcon', 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5')
export const AlertIcon = createPathIcon('AlertIcon', 'M12 8v5M12 16h.01M12 3l9 16H3z')
export const CopyIcon = createIcon(
  'CopyIcon',
  <>
    <rect x="9" y="9" width="11" height="11" rx="1" />
    <path d="M5 15V5a1 1 0 0 1 1-1h10" />
  </>,
)
export const CookieIcon = createPathIcon(
  'CookieIcon',
  'M12 3a9 9 0 1 0 9 9 4 4 0 0 1-5-5 4 4 0 0 1-4-4zM8.5 11h.01M11 16h.01M15.5 14h.01',
)
export const LockIcon = createPathIcon('LockIcon', 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4')
export const ShieldIcon = createPathIcon('ShieldIcon', 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z')
export const DocumentIcon = createPathIcon('DocumentIcon', 'M14 3H6v18h12V7zM14 3v4h4')
export const PenIcon = createPathIcon('PenIcon', 'M4 20h4l10-10-4-4L4 16zM13 7l4 4')
