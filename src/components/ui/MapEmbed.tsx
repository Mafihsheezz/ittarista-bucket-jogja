import { useState } from 'react'
import { cn } from '@/lib/format'
import { MapIllustration } from './MapIllustration'

/** Titik studio dari Google Maps "ittaaristabucket" (https://maps.app.goo.gl/KmVADGawhsFCkqXaA) */
export const STUDIO_COORDS = { lat: -7.8664577, lng: 110.3973906 }
export const STUDIO_MAPS_URL = 'https://maps.app.goo.gl/KmVADGawhsFCkqXaA'

/**
 * Peta Google Maps asli (embed iframe, gratis, tanpa API key), pin di titik studio.
 * Selama peta belum termuat, atau kalau Google Maps diblokir,
 * peta ilustrasi tetap tampil di belakangnya.
 */
export function MapEmbed({
  radiusKm = 10,
  compact = false,
  zoom = 14,
  className,
}: {
  radiusKm?: number
  compact?: boolean
  zoom?: number
  className?: string
}) {
  const [loaded, setLoaded] = useState(false)
  const { lat, lng } = STUDIO_COORDS
  const src = `https://maps.google.com/maps?q=${lat},${lng}&z=${zoom}&hl=id&output=embed`

  return (
    <div
      className={cn(
        'relative size-full overflow-hidden rounded-[20px] border border-border bg-primary-soft lg:rounded-[28px]',
        className,
      )}
    >
      <div
        className={cn(
          'absolute inset-0 transition-opacity duration-500',
          loaded ? 'opacity-0' : 'opacity-100',
        )}
        aria-hidden={loaded}
      >
        <MapIllustration radiusKm={radiusKm} compact={compact} />
      </div>
      <iframe
        title="Peta lokasi studio Ittarista Bucket Jogja, Pleret, Bantul"
        src={src}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        onLoad={() => setLoaded(true)}
        className={cn(
          'absolute inset-0 size-full border-0 transition-opacity duration-500',
          loaded ? 'opacity-100' : 'opacity-0',
        )}
      />
      {loaded && (
        <span className="pointer-events-none absolute bottom-sm left-sm z-10 inline-flex animate-fade-in items-center gap-xs rounded-full bg-surface/95 px-sm py-1 font-body text-label font-semibold text-text shadow-[0_4px_12px_rgba(45,49,66,0.15)] lg:bottom-md lg:left-md lg:px-md lg:text-body-sm">
          <span className="size-2 rounded-full bg-secondary" aria-hidden="true" />
          Radius antar {radiusKm} km • Pleret, Bantul
        </span>
      )}
    </div>
  )
}
