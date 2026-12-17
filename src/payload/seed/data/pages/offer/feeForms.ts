import { anchorLink } from './links'

export const feeFormsSeed = {
  blockType: 'feeForms',
  eyebrow: 'Formy wynagrodzenia',
  heading: 'Wybierz sposób rozliczenia, który Ci odpowiada',
  subtitle:
    'Formę wynagrodzenia dobieramy wspólnie do Twojej sprawy i zapisujemy w umowie. Najczęściej rozliczam się ryczałtem, bo od początku wiesz, ile zapłacisz.',
  items: [
    {
      icon: 'price-tag',
      badge: 'Najczęściej wybierane',
      title: 'Ryczałt',
      text: 'Stała kwota za prowadzenie sprawy w danej instancji, za prowadzenie całej sprawy albo za konkretne czynności, np. pozew, sprzeciw od nakazu zapłaty czy udział w rozprawie.',
      audience: 'Dla kogo: dla większości spraw sądowych, gdy chcesz znać koszt z góry.',
      price: 'od 110,70 zł brutto za instancję',
      priceNote: '90 zł netto. Kwota zależy od wartości przedmiotu sprawy. Zobacz stawki poniżej.',
      link: anchorLink('Stawki ryczałtowe →', 'ryczalt'),
    },
    {
      icon: 'calendar',
      title: 'Abonament',
      text: 'Płacisz uzgodnioną kwotę co miesiąc i masz zapewnioną pomoc prawną w ramach określonej liczby godzin pracy. Im większy pakiet, tym niższa stawka za godzinę.',
      audience: 'Dla kogo: dla przedsiębiorców i konsumentów, którzy potrzebują stałego wsparcia.',
      price: 'od 811,80 zł brutto miesięcznie',
      priceNote: '660 zł netto, pakiet 3 godzin.',
      link: anchorLink('Pakiety abonamentowe →', 'abonament'),
    },
    {
      icon: 'time',
      title: 'Stawka godzinowa',
      text: 'Płacisz za faktycznie przepracowany czas. Rozliczamy się na koniec miesiąca za godziny przepracowane w tym miesiącu. Dostajesz zestawienie wykonanych czynności.',
      audience:
        'Dla kogo: dla skomplikowanych, wielowątkowych spraw, w których nie da się z góry oszacować nakładu pracy, albo na Twoje życzenie.',
      price: '295,20 zł brutto za godzinę',
      priceNote: '240 zł netto.',
      link: { type: 'none' },
    },
  ],
}
