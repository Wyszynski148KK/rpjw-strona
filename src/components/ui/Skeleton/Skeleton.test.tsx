import { render } from '@testing-library/react'

import { Skeleton } from './Skeleton'

describe('Skeleton', () => {
  it('jest ukryty przed czytnikami i przyjmuje wymiary', () => {
    const { container } = render(<Skeleton width="60%" height="22px" />)
    const skeleton = container.firstElementChild as HTMLElement
    expect(skeleton).toHaveAttribute('aria-hidden', 'true')
    expect(skeleton.style.getPropertyValue('--skeleton-width')).toBe('60%')
    expect(skeleton.style.getPropertyValue('--skeleton-height')).toBe('22px')
  })

  it('wariant circle', () => {
    const { container } = render(<Skeleton variant="circle" />)
    expect(container.firstElementChild?.className).toContain('circle')
  })
})
