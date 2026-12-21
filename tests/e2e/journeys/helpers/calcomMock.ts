import { signCalcomPayload } from '../../../../src/lib/calcom/webhookSignature'
import { readCalcomFixture } from '../../../fixtures/calcom'
import { journeysWebhookSecret } from '../setup/journeysDatabase'

import type { APIRequestContext, Page } from '@playwright/test'

const calcomHosts = /^https:\/\/([a-z0-9-]+\.)?cal\.com\//

const embedScript = `
(() => {
  const namespace = window.Cal.ns.rezerwacja
  const readyListeners = []
  const run = (args) => {
    const [command, options] = args
    if (command === 'on' && options.action === 'linkReady') readyListeners.push(options.callback)
    if (command !== 'inline') return
    const frame = document.createElement('iframe')
    frame.title = 'Kalendarz Cal.com'
    frame.style.cssText = 'width:100%;height:600px;border:0'
    const notes = encodeURIComponent(options.config.notes ?? '')
    frame.src = 'https://cal.com/' + options.calLink + '/embed?notes=' + notes
    frame.addEventListener('load', () => readyListeners.forEach((notify) => notify()))
    options.elementOrSelector.append(frame)
  }
  const waiting = namespace.q
  namespace.q = { push: run }
  waiting.forEach(run)
})()
`

const calendarPage = `<!doctype html>
<html lang="pl">
  <head><meta charset="utf-8"><title>Kalendarz</title></head>
  <body>
    <form>
      <button type="button" id="termin">11 stycznia, 10:00</button>
      <label>Imię i nazwisko <input name="name" required></label>
      <label>E-mail <input name="email" type="email" required></label>
      <label>Krótki opis sprawy <textarea name="notes"></textarea></label>
      <button>Potwierdź</button>
    </form>
    <script>
      const form = document.querySelector('form')
      form.notes.value = new URLSearchParams(location.search).get('notes')
      form.addEventListener('submit', (event) => {
        event.preventDefault()
        const title = document.createElement('h1')
        title.textContent = 'Spotkanie zostało zarezerwowane'
        form.replaceWith(title)
      })
    </script>
  </body>
</html>`

export async function mockCalcom(page: Page) {
  await page.route(calcomHosts, (route) =>
    new URL(route.request().url()).pathname === '/embed/embed.js'
      ? route.fulfill({ contentType: 'text/javascript', body: embedScript })
      : route.fulfill({ contentType: 'text/html', body: calendarPage }),
  )
}

export type MockedBooking = { uid: string; name: string; email: string; notes: string }

export function sendBookingWebhook(request: APIRequestContext, booking: MockedBooking) {
  const event = JSON.parse(readCalcomFixture('booking-created-online'))
  const { payload } = event
  payload.uid = booking.uid
  payload.additionalNotes = booking.notes
  payload.attendees[0].name = booking.name
  payload.attendees[0].email = booking.email
  payload.responses.name.value = booking.name
  payload.responses.email.value = booking.email
  payload.responses.notes.value = booking.notes
  const body = JSON.stringify(event)
  return request.post('/api/webhooks/calcom', {
    headers: {
      'Content-Type': 'application/json',
      'x-cal-signature-256': signCalcomPayload(body, journeysWebhookSecret),
    },
    data: Buffer.from(body),
  })
}
