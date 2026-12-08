import { aboutPageSeed } from './about'
import { bookingPageSeed } from './booking'
import { contactPageSeed } from './contact'
import { homePageSeed } from './home'
import { legalPagesSeed } from './legal'
import { offerPageSeed } from './offer'

export const pagesSeed = [
  bookingPageSeed,
  contactPageSeed,
  ...legalPagesSeed,
  aboutPageSeed,
  offerPageSeed,
  homePageSeed,
]
