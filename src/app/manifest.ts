import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Kancelaria Radcy Prawnego Jerzy Wyszyński',
    short_name: 'Kancelaria JW',
    lang: 'pl',
    start_url: '/',
    display: 'browser',
    background_color: '#131313',
    theme_color: '#131313',
    icons: [
      { src: '/brand/ikona-kancelaria-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/brand/ikona-kancelaria-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
