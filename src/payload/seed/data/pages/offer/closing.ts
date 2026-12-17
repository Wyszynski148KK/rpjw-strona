import { bookOnlineLink, contactLink } from './links'
import { paragraphs } from '../../../lexical'

export const extrasSeed = {
  blockType: 'cards',
  source: 'custom',
  eyebrow: 'Warto wiedzieć',
  heading: 'Premia za wynik, raty i koszty sądowe',
  items: [
    {
      icon: 'price-tag',
      title: 'Premia za wynik (success fee)',
      text: [
        'W niektórych rodzajach spraw, np. frankowych, możemy umówić się na premię za wynik obok niższego niż zwykle wynagrodzenia podstawowego.',
        'Często premią są koszty zastępstwa procesowego zasądzone w wyroku, które ściągam bezpośrednio od Twojego przeciwnika, np. banku czy firmy windykacyjnej. Ty nic wtedy dodatkowo nie płacisz.',
        'Nie krępuj się zapytać na spotkaniu, czy w Twojej sprawie jest możliwa taka forma rozliczenia.',
      ].join('\n\n'),
    },
    {
      icon: 'card',
      title: 'Płatność w ratach',
      text: 'W uzasadnionych przypadkach możesz rozłożyć wynagrodzenie na raty. Ich liczbę i terminy ustalamy wspólnie przed rozpoczęciem pracy i zapisujemy w umowie.',
    },
    {
      icon: 'lawsuit',
      title: 'Opłaty sądowe i inne koszty',
      text: [
        'Opłaty sądowe oraz koszty biegłych i świadków nie są moim wynagrodzeniem i płacisz je osobno. Przed każdym takim wydatkiem informuję Cię o jego wysokości.',
        'Jeśli wygrasz sprawę, co do zasady zwraca Ci je przeciwnik. Przy częściowej wygranej sąd rozlicza koszty proporcjonalnie.',
      ].join('\n\n'),
    },
  ],
}

export const cooperationStepsSeed = {
  blockType: 'cards',
  source: 'steps',
  anchor: 'wspolpraca',
  eyebrow: 'Krok po kroku',
  heading: 'Jak wygląda współpraca ze mną',
  items: [
    {
      title: 'Rezerwujesz spotkanie',
      text: 'Wybierasz termin w kalendarzu online albo kontaktujesz się ze mną telefonicznie, e-mailem lub przez komunikator.',
    },
    {
      title: 'Opisujesz problem',
      text: 'Przedstawiasz problem prawny, którego rozwiązania oczekujesz, i przesyłasz dokumenty, jeśli je masz.',
    },
    {
      title: 'Analizuję Twoją sytuację',
      text: 'Przed spotkaniem zapoznaję się z opisem sprawy, dokumentami i przepisami, które mają w niej zastosowanie.',
    },
    {
      title: 'Spotkanie, plan i wycena',
      text: 'Spotykamy się w dogodnej dla Ciebie formie. Wskazuję Ci sposoby rozwiązania sprawy, wspólnie ustalamy plan działania i podaję koszt dalszej pomocy.',
    },
    {
      title: 'Umowa i pełnomocnictwo',
      text: 'Spisujemy umowę, w której zapisujemy wynagrodzenie i sposób płatności, a Ty udzielasz mi pełnomocnictwa do prowadzenia sprawy.',
    },
    {
      title: 'Działam w Twojej sprawie',
      text: 'Przystępuję do działania: przygotowuję pisma, negocjuję, reprezentuję Cię przed sądem i na bieżąco informuję Cię o postępach.',
    },
  ],
}

export const secondOpinionCtaSeed = {
  blockType: 'cta',
  variant: 'light',
  heading: 'Chcesz tylko porady albo drugiej opinii?',
  text: 'Możesz poprzestać na spotkaniu, bez żadnych dalszych zobowiązań. Po spotkaniu usuwam przesłane przez Ciebie dokumenty.',
  buttons: [bookOnlineLink, contactLink],
}

const faq = (question: string, answer: string) => ({ question, answer: paragraphs(answer) })

export const costsFaqSeed = {
  blockType: 'faq',
  anchor: 'faq',
  eyebrow: 'FAQ',
  heading: 'Pytania o koszty',
  helperText: 'Nie znalazłeś odpowiedzi? Zadzwoń pod {telefon} albo napisz na {email}.',
  groups: [
    {
      questions: [
        faq(
          'Czy cena porady jest zaliczana na poczet wynagrodzenia?',
          'Tak, w przypadku porady prawnej premium. Jeśli w ciągu 30 dni od porady powierzysz mi prowadzenie sprawy, której dotyczyła porada, jej cenę zaliczam w całości na poczet wynagrodzenia. Cena porady prawnej (bez premium) nie jest zaliczana i nie można jej dopłacić do porady premium.',
        ),
        faq(
          'Skąd mam wiedzieć, ile zapłacę za całą sprawę?',
          'Na spotkaniu podaję Ci wycenę, a wynagrodzenie zapisujemy w umowie. Jeśli w trakcie sprawy pojawi się potrzeba dodatkowej czynności, np. kolejnej rozprawy lub apelacji, wycenę dostaniesz przed jej podjęciem.',
        ),
        faq(
          'Którą formę wynagrodzenia wybrać?',
          'W większości spraw sądowych najlepiej sprawdza się ryczałt, bo od początku znasz koszt. Abonament opłaca się, gdy potrzebujesz stałej pomocy co miesiąc, np. w firmie. Stawkę godzinową proponuję w sprawach, w których nie da się z góry oszacować nakładu pracy. Na spotkaniu podpowiem, co będzie dla Ciebie najkorzystniejsze.',
        ),
        faq(
          'Czy dostanę fakturę VAT?',
          'Firmom wystawiam faktury VAT. Jeśli jesteś konsumentem, dostajesz paragon fiskalny, a fakturę VAT wystawię na Twoje życzenie.',
        ),
        faq(
          'Czy muszę powierzać Ci sprawę po konsultacji?',
          'Nie. Możesz poprzestać na samej poradzie, np. jeśli chcesz zasięgnąć drugiej opinii. Po spotkaniu usuwam przesłane przez Ciebie dokumenty.',
        ),
        faq(
          'Czy w cenie są opłaty sądowe?',
          'Nie. Opłaty sądowe oraz koszty biegłych i świadków płacisz osobno. Jeśli wygrasz sprawę, co do zasady zwraca Ci je przeciwnik.',
        ),
      ],
    },
  ],
}

export const finalCtaSeed = {
  blockType: 'cta',
  variant: 'dark',
  eyebrow: 'Pierwszy krok',
  heading: 'Sprawdźmy, jak mogę Ci pomóc',
  text: 'Umów konsultację online lub w kancelarii w Katowicach. Po spotkaniu będziesz wiedzieć, jakie masz możliwości i ile będzie kosztować dalsza pomoc.',
  buttons: [bookOnlineLink],
}

export const officeDetailsSeed = {
  blockType: 'officeDetails',
  text: '{nazwa}, {adres} · NIP: {nip} · Radca prawny, członek Okręgowej Izby Radców Prawnych w Katowicach, nr wpisu {nr-wpisu}.',
}
