import { SystemPage } from '@/components/sections/system/SystemPage'
import { Button } from '@/components/ui/Button'
import { bookingPagePath, specializationsListPath } from '@/lib/seo/paths'

export function NotFoundView() {
  return (
    <SystemPage
      code="404"
      title="Tej strony nie ma w aktach"
      lead="Adres mógł się zmienić albo strona została usunięta. Skorzystaj z wyszukiwarki lub przejdź do jednej z poniższych stron."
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
