import * as contact from './contactIcons'
import * as feature from './featureIcons'
import * as ui from './interfaceIcons'
import * as specialization from './specializationIcons'

import type { IconGlyph } from './createIcon'

export const specializationIcons = {
  'spory-z-firmami-windykacyjnymi': specialization.DebtCollectionIcon,
  'spory-z-bankami': specialization.BankIcon,
  'spory-z-firmami-pozyczkowymi': specialization.LoanIcon,
  'sprawy-cywilne-w-sadzie': specialization.CivilCourtIcon,
  'egzekucja-komornicza': specialization.EnforcementIcon,
  'wpisy-krd-big-infomonitor': specialization.DebtRegistryIcon,
  'zakladanie-i-obsluga-spolek': specialization.CompanyIcon,
  umowy: specialization.ContractIcon,
  rozwody: specialization.DivorceIcon,
  'prawo-rodzinne': specialization.FamilyIcon,
  spadki: specialization.InheritanceIcon,
  'prawo-karne': specialization.CriminalLawIcon,
} satisfies Record<string, IconGlyph>

export const icons = {
  'chevron-down': ui.ChevronDownIcon,
  'chevron-left': ui.ChevronLeftIcon,
  'chevron-right': ui.ChevronRightIcon,
  'arrow-right': ui.ArrowRightIcon,
  'arrow-up': ui.ArrowUpIcon,
  check: ui.CheckIcon,
  plus: ui.PlusIcon,
  close: ui.CloseIcon,
  search: ui.SearchIcon,
  alert: ui.AlertIcon,
  copy: ui.CopyIcon,
  cookie: ui.CookieIcon,
  lock: ui.LockIcon,
  shield: ui.ShieldIcon,
  document: ui.DocumentIcon,
  pen: ui.PenIcon,
  phone: contact.PhoneIcon,
  mail: contact.MailIcon,
  'map-pin': contact.MapPinIcon,
  clock: contact.ClockIcon,
  calendar: contact.CalendarIcon,
  'calendar-check': contact.CalendarCheckIcon,
  video: contact.VideoIcon,
  office: contact.OfficeIcon,
  card: contact.CardIcon,
  message: contact.MessageIcon,
  'price-tag': feature.PriceTagIcon,
  calculator: feature.CalculatorIcon,
  refresh: feature.RefreshIcon,
  confidential: feature.ConfidentialIcon,
  globe: feature.GlobeIcon,
  time: feature.TimeIcon,
  lawsuit: feature.LawsuitIcon,
  seizure: feature.SeizureIcon,
  ...specializationIcons,
} satisfies Record<string, IconGlyph>

export type IconName = keyof typeof icons
export type SpecializationIconName = keyof typeof specializationIcons

export const iconNames = Object.keys(icons) as IconName[]
export const specializationIconNames = Object.keys(specializationIcons) as SpecializationIconName[]

export type { IconGlyph, IconGlyphProps } from './createIcon'
