import { render } from '@testing-library/react'

import { LivePreviewListener } from './LivePreviewListener'

const refresh = vi.fn()
const received: { serverURL?: string; refresh?: () => void } = {}

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }))
vi.mock('@payloadcms/live-preview-react', () => ({
  RefreshRouteOnSave: (props: { serverURL: string; refresh: () => void }) => {
    Object.assign(received, props)
    return null
  },
}))

describe('LivePreviewListener', () => {
  it('odświeża trasę po zapisie w panelu', () => {
    render(<LivePreviewListener serverURL="http://localhost:3000" />)
    expect(received.serverURL).toBe('http://localhost:3000')
    received.refresh?.()
    expect(refresh).toHaveBeenCalled()
  })
})
