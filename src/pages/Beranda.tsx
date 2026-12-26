import { Seo } from '@/components/ui'
import { useSettings } from '@/lib/api'
import { SITE_DESCRIPTION } from '@/lib/site'
import { storeJsonLd } from '@/lib/structuredData'
import { Benefits } from './beranda/Benefits'
import { BestSeller } from './beranda/BestSeller'
import { Categories } from './beranda/Categories'
import { CustomCta } from './beranda/CustomCta'
import { FaqSection } from './beranda/FaqSection'
import { GalleryStrip } from './beranda/GalleryStrip'
import { Hero } from './beranda/Hero'
import { HowTo } from './beranda/HowTo'
import { LocationSection } from './beranda/LocationSection'
import { RakitTeaser } from './beranda/RakitTeaser'

export default function Beranda() {
  const { data: settings } = useSettings()
  return (
    <div className="flex flex-col gap-2xl pb-2xl lg:gap-3xl lg:pb-3xl">
      <Seo
        title="Ittarista Bucket Jogja — Buket Satin, Snack, Uang & Custom di Bantul"
        description={SITE_DESCRIPTION}
        jsonLd={storeJsonLd(settings)}
      />
      {/* hero + keunggulan pas satu layar */}
      <div className="flex min-h-[calc(100svh-56px)] flex-col gap-lg md:min-h-0 md:gap-xl md:pt-lg lg:min-h-[calc(100svh-80px)] lg:gap-0 lg:pt-0">
        <Hero />
        <Benefits />
      </div>
      <Categories />
      <BestSeller />
      <RakitTeaser />
      <HowTo />
      <GalleryStrip />
      <CustomCta />
      <FaqSection />
      <LocationSection />
    </div>
  )
}
