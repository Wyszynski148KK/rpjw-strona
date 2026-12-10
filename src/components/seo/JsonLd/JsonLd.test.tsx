import { render } from '@testing-library/react'

import { JsonLd } from './JsonLd'

describe('JsonLd', () => {
  it('wstawia bezpiecznie zserializowany skrypt', () => {
    const { container } = render(<JsonLd data={{ name: '</script><b>' }} />)
    const script = container.querySelector('script[type="application/ld+json"]')
    expect(script?.innerHTML).toBe('{"name":"\\u003c/script\\u003e\\u003cb\\u003e"}')
  })
})
