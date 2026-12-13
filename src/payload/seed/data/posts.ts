import { slugify } from '@/lib/utils/slugify'

import { heading, list, paragraph, paragraphs, quote, richText } from '../lexical'

import type { LexicalRoot } from '../lexical'

export type PostSeed = {
  title: string
  slug: string
  excerpt: string
  categorySlug: string
  relatedSpecializationSlugs: string[]
  content: LexicalRoot
  needsReview: boolean
  meta?: { title: string }
  ctaHeading?: string
  ctaText?: string
}

const toComplete = '[DO UZUPEŁNIENIA]'

export const postsSeed: PostSeed[] = [
  {
    title: 'Sankcja kredytu darmowego – kiedy możesz z niej skorzystać?',
    slug: 'sankcja-kredytu-darmowego',
    meta: { title: 'Sankcja kredytu darmowego – kiedy możesz z niej skorzystać? | Blog' },
    excerpt:
      'Jeżeli kredytodawca nie wypełnił części obowiązków informacyjnych, konsument może mieć prawo do spłaty kredytu bez odsetek i innych kosztów. To rozwiązanie bywa nazywane sankcją kredytu darmowego.',
    categorySlug: 'kredyty-i-banki',
    relatedSpecializationSlugs: ['spory-z-bankami', 'spory-z-firmami-pozyczkowymi'],
    needsReview: false,
    ctaHeading: 'Chcesz sprawdzić swoją umowę kredytu?',
    ctaText: 'Umów konsultację online lub w kancelarii i przygotuj umowę oraz harmonogram spłat.',
    content: richText(
      heading('h2', 'Czym jest sankcja kredytu darmowego'),
      paragraph(
        'To uprawnienie konsumenta wynikające z ustawy o kredycie konsumenckim. Po złożeniu pisemnego oświadczenia kredytobiorca zwraca kredytodawcy tylko pożyczony kapitał – bez odsetek, prowizji i innych kosztów kredytu, w terminie i w sposób ustalony w umowie.',
      ),
      paragraph(
        'Sankcja ma zachęcać banki i firmy pożyczkowe do rzetelnego informowania klientów. Nie jest więc karą za każdy drobny błąd, lecz za naruszenia określonych przepisów.',
      ),
      heading('h2', 'Kiedy można z niej skorzystać'),
      paragraph(
        'Najpierw trzeba ustalić, czy umowa jest umową o kredyt konsumencki. Następnie sprawdza się, czy zawiera wszystkie wymagane informacje. Najczęściej analizuje się:',
      ),
      list('bullet', [
        ['sposób wyliczenia rzeczywistej rocznej stopy oprocentowania (RRSO),'],
        ['informację o całkowitej kwocie do zapłaty i całkowitym koszcie kredytu,'],
        ['zasady i terminy zmiany kosztów kredytu,'],
        ['informacje o prawie do odstąpienia od umowy i wcześniejszej spłaty.'],
      ]),
      heading('h3', 'Jakie umowy warto sprawdzić'),
      paragraph(
        'Analizie podlegają m.in. kredyty gotówkowe, kredyty ratalne, pożyczki pozabankowe oraz umowy kart kredytowych – także te już spłacone, jeśli nie minął termin na złożenie oświadczenia.',
      ),
      quote(
        'Sprawdzenie umowy zajmuje zwykle mniej czasu, niż się wydaje – a pozwala świadomie zdecydować o dalszych krokach.',
      ),
      heading('h2', 'Termin na złożenie oświadczenia'),
      paragraph(
        'Oświadczenie składa się kredytodawcy na piśmie w terminie roku od dnia wykonania umowy, czyli najczęściej od dnia całkowitej spłaty. Po upływie tego terminu uprawnienie wygasa.',
      ),
      heading('h2', 'Jak to wygląda w praktyce'),
      list('number', [
        ['Analiza umowy, formularza informacyjnego i harmonogramu spłat.'],
        ['Ocena, czy naruszenia mogą uzasadniać sankcję.'],
        ['Pisemne oświadczenie skierowane do kredytodawcy.'],
        ['Rozliczenie dobrowolne albo – gdy kredytodawca się nie zgadza – postępowanie sądowe.'],
      ]),
      heading('h2', 'Podsumowanie'),
      paragraph(
        'Sankcja kredytu darmowego może być realnym sposobem obniżenia kosztów kredytu, ale każdą umowę trzeba ocenić indywidualnie. Jeśli masz wątpliwości, przygotuj umowę i harmonogram spłat i umów konsultację.',
      ),
    ),
  },
  {
    title: 'Rozliczenie z bankiem po wygranej sprawie frankowej',
    slug: slugify('Rozliczenie z bankiem po wygranej sprawie frankowej'),
    excerpt: 'Co dzieje się po prawomocnym wyroku i jak wygląda wzajemne rozliczenie z bankiem.',
    categorySlug: 'kredyty-i-banki',
    relatedSpecializationSlugs: ['spory-z-bankami'],
    needsReview: true,
    content: paragraphs(toComplete),
  },
  {
    title: 'Dostałeś pozew od firmy windykacyjnej? Sprawdź, co zrobić w pierwszej kolejności',
    slug: slugify(
      'Dostałeś pozew od firmy windykacyjnej? Sprawdź, co zrobić w pierwszej kolejności',
    ),
    excerpt: 'Terminy, dokumenty i pierwsze kroki po otrzymaniu pozwu lub nakazu zapłaty.',
    categorySlug: 'windykacja',
    relatedSpecializationSlugs: ['spory-z-firmami-windykacyjnymi', 'sprawy-cywilne-w-sadzie'],
    needsReview: true,
    content: paragraphs(toComplete),
  },
]
