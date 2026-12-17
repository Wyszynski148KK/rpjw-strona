import {
  cooperationStepsSeed,
  costsFaqSeed,
  extrasSeed,
  finalCtaSeed,
  officeDetailsSeed,
  secondOpinionCtaSeed,
} from './closing'
import { consultationPlansSeed } from './consultations'
import { feeFormsSeed } from './feeForms'
import { flatRatesSeed } from './flatRates'
import { offerPageHeaderSeed } from './header'
import { subscriptionSeed } from './subscription'

export const offerPageSlug = 'oferta'

export const offerPageSeed = {
  title: 'Oferta',
  slug: offerPageSlug,
  meta: {
    title: 'Oferta i ceny – radca prawny Katowice, Jerzy Wyszyński',
    description:
      'Porada prawna 355 zł brutto, porada premium 615 zł, ryczałt, abonament od 811,80 zł i stawka godzinowa. Zobacz, jak krok po kroku wygląda współpraca.',
  },
  type: 'standard',
  pageHeader: offerPageHeaderSeed,
  layout: [
    consultationPlansSeed,
    {
      blockType: 'cards',
      source: 'specializations',
      eyebrow: 'Specjalizacje',
      heading: 'W czym mogę Ci pomóc',
    },
    feeFormsSeed,
    flatRatesSeed,
    subscriptionSeed,
    extrasSeed,
    cooperationStepsSeed,
    secondOpinionCtaSeed,
    costsFaqSeed,
    finalCtaSeed,
    officeDetailsSeed,
  ],
}
