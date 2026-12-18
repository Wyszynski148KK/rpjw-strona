import { render, screen } from '@testing-library/react'

import { OgImage } from './OgImage'

describe('OgImage', () => {
  it('pokazuje tytuł, nadtytuł i adres strony', () => {
    render(
      <OgImage title="Zachowek" eyebrow="Blog" host="rpjw.pl" logoSrc="data:image/png;base64," />,
    )
    expect(screen.getByText('Zachowek')).toBeInTheDocument()
    expect(screen.getByText('Blog')).toBeInTheDocument()
    expect(screen.getByText('rpjw.pl')).toBeInTheDocument()
  })
})
