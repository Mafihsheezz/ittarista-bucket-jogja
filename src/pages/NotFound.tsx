import { Link } from 'react-router'
import { Seo } from '@/components/ui'

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col items-center justify-center gap-md px-md py-2xl text-center lg:min-h-[640px] lg:px-lg">
      <Seo title="Halaman tidak ditemukan" noindex />
      <svg aria-hidden="true" className="size-32 lg:size-44" fill="none" viewBox="0 0 180 180">
        <circle cx="90" cy="90" fill="#FDE5F2" r="78" />
        <path
          d="M58 84L90 150L122 84H58Z"
          fill="#E3EAF5"
          stroke="#3F5F8F"
          strokeLinejoin="round"
          strokeWidth="3"
        />
        <path d="M68 84L90 144L112 84" stroke="#6A86B0" strokeLinecap="round" strokeWidth="2" />
        <path
          d="M77 120C84 116 96 116 103 120"
          stroke="#ED2690"
          strokeLinecap="round"
          strokeWidth="4"
        />
        <circle cx="90" cy="119" fill="#C81A74" r="5" />
        <circle cx="72" cy="72" fill="#ED2690" r="16" />
        <circle cx="72" cy="72" fill="#FDE5F2" r="6" />
        <circle cx="108" cy="72" fill="#ED2690" r="16" />
        <circle cx="108" cy="72" fill="#FDE5F2" r="6" />
        <circle cx="90" cy="58" fill="#C81A74" r="18" />
        <circle cx="90" cy="58" fill="#FFFDFB" r="7" />
        <ellipse cx="42" cy="58" fill="#ED2690" rx="6" ry="3.5" transform="rotate(-25 42 58)" />
        <ellipse cx="140" cy="64" fill="#ED2690" rx="6" ry="3.5" transform="rotate(30 140 64)" />
        <ellipse cx="48" cy="112" fill="#C81A74" rx="5" ry="3" transform="rotate(20 48 112)" />
        <ellipse cx="136" cy="116" fill="#ED2690" rx="5" ry="3" transform="rotate(-28 136 116)" />
      </svg>
      <p className="font-display text-[56px] leading-none font-extrabold text-primary lg:text-[72px]">
        404
      </p>
      <h1 className="font-display text-h1-mobile font-extrabold tracking-tight text-text lg:text-h1">
        Halaman tidak ditemukan
      </h1>
      <p className="max-w-[440px] font-body text-body-sm text-text-muted lg:text-body-md">
        Mungkin buketnya sudah pindah. Yuk cari yang lain.
      </p>
      <div className="mt-sm flex w-full flex-col items-stretch gap-sm lg:w-auto lg:flex-row lg:items-center lg:gap-md">
        <Link
          to="/"
          className="inline-flex items-center justify-center rounded-full bg-primary px-xl py-3 font-body text-body-sm font-semibold text-surface"
        >
          Kembali ke Beranda
        </Link>
        <Link
          to="/katalog"
          className="inline-flex items-center justify-center rounded-full border-2 border-secondary-deep bg-surface px-xl py-3 font-body text-body-sm font-bold text-secondary-deep"
        >
          Lihat Katalog
        </Link>
      </div>
    </div>
  )
}
