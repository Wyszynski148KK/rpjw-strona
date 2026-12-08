import { createIcon, createPathIcon } from './createIcon'

export const PhoneIcon = createPathIcon(
  'PhoneIcon',
  'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
)
export const MailIcon = createPathIcon('MailIcon', 'M3 6h18v12H3zM3 7l9 6 9-6')
export const MapPinIcon = createPathIcon(
  'MapPinIcon',
  'M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',
)
export const ClockIcon = createIcon(
  'ClockIcon',
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </>,
)
export const CalendarIcon = createPathIcon('CalendarIcon', 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4')
export const CalendarCheckIcon = createPathIcon(
  'CalendarCheckIcon',
  'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',
)
export const VideoIcon = createIcon(
  'VideoIcon',
  <>
    <rect x="3" y="6" width="13" height="12" rx="1" />
    <path d="M16 10l5-3v10l-5-3" />
  </>,
)
export const OfficeIcon = createPathIcon('OfficeIcon', 'M4 21V5h9v16M13 9h7v12M7 9h3M7 13h3M3 21h18')
export const CardIcon = createPathIcon('CardIcon', 'M3 6h18v12H3zM3 10h18M7 15h4')
export const MessageIcon = createPathIcon('MessageIcon', 'M4 5h16v11H9l-5 4z')
