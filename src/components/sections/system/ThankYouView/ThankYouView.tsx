import { SystemPage } from '@/components/sections/system/SystemPage'
import { Button } from '@/components/ui/Button'
import { blogPath } from '@/lib/seo/paths'

export type ThankYouViewProps = {
  phone?: string | null
}

export const thankYouTitle = 'Dziękuję za wiadomość'

export function ThankYouView({ phone }: ThankYouViewProps) {
  return (
    <SystemPage
      icon={{ name: 'check', status: 'success' }}
      title={thankYouTitle}
      lead="Wiadomość dotarła. Odpowiem w ciągu jednego dnia roboczego na adres e-mail podany w formularzu. W międzyczasie możesz przeczytać praktyczne artykuły na blogu."
      actions={
        <>
          <Button href={blogPath}>Przejdź do bloga</Button>
          <Button href="/" variant="line">
            Strona główna
          </Button>
        </>
      }
      phone={phone}
    />
  )
}
