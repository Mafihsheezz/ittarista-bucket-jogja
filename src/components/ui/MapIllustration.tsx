/** Peta ilustrasi radius antar 10 km (sama dengan desain). */
export function MapIllustration({
  radiusKm = 10,
  compact = false,
}: {
  radiusKm?: number
  compact?: boolean
}) {
  return (
    <div className="relative size-full overflow-hidden rounded-[20px] border border-border bg-primary-soft lg:rounded-[28px]">
      <svg
        role="img"
        aria-label={`Peta radius antar ${radiusKm} km dari Pleret, Bantul`}
        className="size-full"
        fill="none"
        viewBox="0 0 640 320"
        preserveAspectRatio="xMidYMid slice"
      >
        <rect fill="#EAF2FA" height="320" width="640" />
        <path
          d="M0 90 Q 180 120 340 80 T 640 110"
          stroke="#FFFFFF"
          strokeLinecap="round"
          strokeWidth="10"
        />
        <path d="M120 0 Q 150 150 210 320" stroke="#FFFFFF" strokeLinecap="round" strokeWidth="8" />
        <path d="M410 0 Q 380 160 440 320" stroke="#FFFFFF" strokeLinecap="round" strokeWidth="8" />
        <path d="M0 220 Q 260 200 640 245" stroke="#FFFFFF" strokeLinecap="round" strokeWidth="7" />
        <circle
          cx="320"
          cy="165"
          fill="#ED2690"
          fillOpacity="0.12"
          r="122"
          stroke="#ED2690"
          strokeDasharray="6 6"
          strokeWidth="2"
        />
        {!compact && (
          <g
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="11"
            fontWeight="600"
            fill="#2D3142"
            textAnchor="middle"
          >
            <rect fill="#FFFFFF" fillOpacity="0.9" height="24" rx="12" width="94" x="242" y="48" />
            <text x="289" y="64">
              Kota Jogja
            </text>
            <rect fill="#FFFFFF" fillOpacity="0.9" height="24" rx="12" width="76" x="132" y="160" />
            <text x="170" y="176">
              Bantul
            </text>
            <rect fill="#FFFFFF" fillOpacity="0.9" height="24" rx="12" width="98" x="424" y="138" />
            <text x="473" y="154">
              Banguntapan
            </text>
          </g>
        )}
        <circle cx="320" cy="165" fill="#ED2690" fillOpacity="0.22" r="18" />
        <path
          d="M320 132 C308 132 299 141 299 152.5 C299 167.5 320 186 320 186 C320 186 341 167.5 341 152.5 C341 141 332 132 320 132 Z"
          fill="#ED2690"
        />
        <circle cx="320" cy="152" fill="#FFFFFF" r="7" />
      </svg>
      <div className="absolute bottom-3 left-3 flex items-center gap-xs rounded-lg border border-border bg-surface px-sm py-xs shadow-sm lg:bottom-4 lg:left-4 lg:px-md">
        <span className="size-2.5 rounded-full bg-secondary" />
        <span className="font-label text-label text-text">
          {compact
            ? `Radius ${radiusKm} km • Pleret`
            : `Radius antar ${radiusKm} km • Pleret, Bantul`}
        </span>
      </div>
    </div>
  )
}
