import { paragraph, richText } from '../../../lexical'
import { internalLink } from '../../links'

const points = (...texts: string[]) => texts.map((text) => ({ text }))

export const consultationPlansSeed = {
  blockType: 'consultationPlans',
  anchor: 'porada',
  plans: [
    {
      name: 'Porada prawna',
      featured: false,
      price: '355 zł brutto',
      priceNote: '288,62 zł netto · spotkanie do 1 godziny',
      includes: points(
        'Na spotkaniu zapoznaję się z dokumentami, które przyniesiesz lub pokażesz, i wspólnie ustalamy fakty istotne dla sprawy.',
        'Wskazuję Ci możliwe rozwiązania, a gdy sprawa jest jasna, konkretny sposób postępowania.',
        'Sprawdzam terminy i przedawnienie oraz podaję wycenę prowadzenia sprawy.',
      ),
      whenToChoose: points(
        'Chcesz poznać dostępne rozwiązania, bez zlecania mi teraz prowadzenia sprawy.',
        'Przyszło wezwanie do zapłaty od wierzyciela lub firmy windykacyjnej.',
        'Właśnie przyszedł nakaz zapłaty z e-sądu, a do końca terminu na sprzeciw zostały co najmniej 3 dni.',
      ),
      notes: [
        {
          tone: 'warning',
          text: richText(
            paragraph(
              { text: 'Zły wybór, gdy biegnie termin na odwołanie', bold: true },
              ', np. apelację lub zażalenie. Wybierz wtedy poradę premium.',
            ),
          ),
        },
        {
          tone: 'info',
          text: richText(
            paragraph(
              'Przy obszernej dokumentacji możesz zostawić mi dokumenty i umówić drugą poradę, na której przedstawię rozwiązania. W takiej sytuacji bardziej Ci się opłaca od razu wybrać poradę prawną premium. Za dwie porady prawne zapłacisz łącznie 710 zł, a za poradę prawną premium 615 zł. Cena porady prawnej nie jest zaliczana na poczet wynagrodzenia.',
            ),
          ),
        },
      ],
      button: internalLink('Umów poradę', 'pages', 'umow-spotkanie'),
    },
    {
      badge: 'Konsultacja wliczona w wynagrodzenie za prowadzenie sprawy',
      name: 'Porada prawna premium',
      featured: true,
      price: '615 zł brutto',
      priceNote: '500 zł netto · spotkanie do 3 godzin',
      includes: points(
        'Przed spotkaniem analizuję Twoje dokumenty i stan prawny, a w razie potrzeby dopytuję Cię o kwestie istotne dla znalezienia rozwiązania.',
        'Na spotkaniu od razu omawiamy konkretne rozwiązania.',
        'Sprawdzam terminy i przedawnienie oraz podaję wycenę prowadzenia sprawy.',
        'Dodatkowe pytania po poradzie? Odpowiem na 3, przesłane przez e-mail lub obsługiwane komunikatory w ciągu 7 dni w tej samej sprawie, której dotyczyła porada.',
      ),
      whenToChoose: points(
        'Od razu zakładasz, że zlecisz mi prowadzenie sprawy.',
        'Właśnie przyszedł nakaz zapłaty z sądu, z pozwem i załącznikami.',
        'Chcesz odwołać się od niekorzystnego dla Ciebie orzeczenia.',
        'Masz ograniczony czas na podjęcie dalszych kroków prawnych.',
      ),
      notes: [
        {
          tone: 'highlight',
          text: richText(
            paragraph(
              {
                text: 'Jeśli w ciągu 30 dni od porady powierzysz mi prowadzenie sprawy, której dotyczyła porada, jej cenę zaliczam w całości na poczet wynagrodzenia.',
                bold: true,
              },
              ' Po zleceniu sprawy dalsze konsultacje są bez limitu.',
            ),
          ),
        },
        {
          tone: 'info',
          text: richText(
            paragraph(
              'Dokumenty prześlij najpóźniej 3 dni robocze przed spotkaniem. Gdy biegnie termin na odwołanie, najpóźniej 24 godziny przed spotkaniem.',
            ),
          ),
        },
      ],
      button: internalLink('Umów poradę premium', 'pages', 'umow-spotkanie'),
    },
  ],
  commonNote:
    'Oba warianty: online, w kancelarii w Katowicach lub w dogodnym dla Ciebie miejscu, pon.–sob., 15:30–21:30. Płacisz przy rezerwacji terminu.',
}
