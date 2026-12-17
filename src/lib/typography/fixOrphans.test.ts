import { fixOrphans } from './fixOrphans'

const NBSP = ' '
const show = (text: string) => text.replaceAll(NBSP, '~')

describe('fixOrphans', () => {
  it('wiąże jednoliterowe spójniki i przyimki z następnym słowem', () => {
    expect(show(fixOrphans('Sprawy w sądzie i u komornika z bankiem a firmą o zapłatę'))).toBe(
      'Sprawy w~sądzie i~u~komornika z~bankiem a~firmą o~zapłatę',
    )
    expect(show(fixOrphans('W sądzie. I jeszcze. A potem. O tym. U nas. Z tobą.'))).toBe(
      'W~sądzie. I~jeszcze. A~potem. O~tym. U~nas. Z~tobą.',
    )
  })

  it('obsługuje kolejne jednoliterowe słowa i nawiasy', () => {
    expect(show(fixOrphans('pisma i w ogóle (w sądzie) „z banku”'))).toBe(
      'pisma i~w~ogóle (w~sądzie) „z~banku”',
    )
  })

  it('nie rusza liter będących częścią słowa', () => {
    expect(fixOrphans('raz dwa trzy')).toBe('raz dwa trzy')
    expect(fixOrphans('Mamy wizytę')).toBe('Mamy wizytę')
  })

  it('wiąże liczbę z jednostką lub walutą', () => {
    expect(show(fixOrphans('Cena 100 zł, spotkanie 15 min, dostęp 24 h, rabat 5 %.'))).toBe(
      'Cena 100~zł, spotkanie 15~min, dostęp 24~h, rabat 5~%.',
    )
    expect(show(fixOrphans('Kwota 1 500 zł i 2 000 000 zł'))).toBe('Kwota 1~500~zł i~2~000~000~zł')
    expect(show(fixOrphans('z dnia 22 października 2015 r. w sprawie'))).toBe(
      'z~dnia 22~października 2015~r. w~sprawie',
    )
  })

  it('wiąże skróty z następnym słowem', () => {
    expect(show(fixOrphans('np. pozew, ul. Długa, tel. 500, nr 4, ok. 3, ws. spadku'))).toBe(
      'np.~pozew, ul.~Długa, tel.~500, nr~4, ok.~3, ws.~spadku',
    )
  })

  it('wiąże paragraf i artykuł z numerem', () => {
    expect(show(fixOrphans('zgodnie z § 5 oraz art. 10 ust. 2'))).toBe(
      'zgodnie z~§~5 oraz art.~10 ust.~2',
    )
  })

  it('wiąże tytuły i inicjały z nazwiskiem', () => {
    expect(show(fixOrphans('r.pr. Jerzy Wyszyński, mec. Kowalski, J. Wyszyński'))).toBe(
      'r.pr.~Jerzy Wyszyński, mec.~Kowalski, J.~Wyszyński',
    )
  })

  it('łączy dzień z miesiącem w datach', () => {
    expect(show(fixOrphans('Spotkanie 14 grudnia 2026, a potem 3 maja.'))).toBe(
      'Spotkanie 14~grudnia 2026, a~potem 3~maja.',
    )
  })

  it('wstawia niełamliwą spację przed myślnikiem', () => {
    expect(show(fixOrphans('Konsultacja – online albo — w kancelarii'))).toBe(
      'Konsultacja~– online albo~— w~kancelarii',
    )
  })

  it('nie zmienia adresów URL ani e-maili', () => {
    const text = 'Napisz na a.b@rpjw.pl lub wejdź na https://rpjw.pl/a i w www.rpjw.pl/o z nami'
    expect(show(fixOrphans(text))).toBe(
      'Napisz na a.b@rpjw.pl lub wejdź na https://rpjw.pl/a i~w~www.rpjw.pl/o z~nami',
    )
  })

  it('nie zmienia atrybutów HTML ani tekstu w pre i code', () => {
    const html = '<a title="a w b" href="/x">i w</a> <code>a w b</code> <pre>z i o</pre> o tym'
    expect(show(fixOrphans(html))).toBe(
      '<a title="a w b" href="/x">i~w</a> <code>a w b</code> <pre>z i o</pre> o~tym',
    )
  })

  it('jest idempotentna', () => {
    const samples = [
      'Sprawy w sądzie i u komornika – od 100 zł, np. 14 grudnia 2026 r. o 15 min',
      'r.pr. J. Wyszyński, § 5 art. 10, a.b@rpjw.pl i https://rpjw.pl',
    ]
    for (const sample of samples) {
      const once = fixOrphans(sample)
      expect(fixOrphans(once)).toBe(once)
    }
  })

  it('zwraca puste wartości bez zmian', () => {
    expect(fixOrphans('')).toBe('')
    expect(fixOrphans(null)).toBeNull()
    expect(fixOrphans(undefined)).toBeUndefined()
  })

  it('szybko przetwarza długi wpis', () => {
    const paragraph =
      'W sprawie z bankiem i z firmą windykacyjną o zapłatę 1 500 zł – np. 14 grudnia 2026 r. – sąd w Katowicach wydał wyrok. Zobacz https://rpjw.pl/blog albo napisz na biuro@rpjw.pl. '
    const longText = paragraph.repeat(2000)
    const start = performance.now()
    const result = fixOrphans(longText)
    const duration = performance.now() - start
    expect(result.length).toBe(longText.length)
    expect(duration).toBeLessThan(500)
  })
})
