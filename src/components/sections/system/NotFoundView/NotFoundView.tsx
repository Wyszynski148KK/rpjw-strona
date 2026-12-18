import { SearchBox } from '@/components/blog/SearchBox'
import { SystemPage } from '@/components/sections/system/SystemPage'
import { Button } from '@/components/ui/Button'
import { bookingPagePath, searchPath, specializationsListPath } from '@/lib/seo/paths'

export function NotFoundView() {
  return (
    <SystemPage
      code="404"
      title="Tej strony nie ma w aktach"
      lead="Adres mógł się zmienić albo strona została usunięta. Skorzystaj z wyszukiwarki lub przejdź do jednej z poniższych stron."
      search={
        <SearchBox
          action={searchPath}
          label="Szukaj na stronie"
          hideLabel
          placeholder="Czego szukasz? np. zachowek"
        />
      }
      actions={
        <>
          <Button href="/" variant="line">
            Strona główna
          </Button>
          <Button href={specializationsListPath} variant="line">
            Specjalizacje
          </Button>
          <Button href={bookingPagePath}>Umów spotkanie</Button>
        </>
      }
    />
  )
}
