import type { MapLocation } from '@/types/site'

export type MapSource = {
  embedUrl: string | null
  location: MapLocation | null
  address: string
}

export function getMapEmbedUrl({ embedUrl, location, address }: MapSource): string {
  if (embedUrl) return embedUrl
  const query = location ? `${location.latitude},${location.longitude}` : address
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`
}

export function getDirectionsUrl(location: MapLocation | null, address: string): string {
  const destination = location ? `${location.latitude},${location.longitude}` : address
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`
}
