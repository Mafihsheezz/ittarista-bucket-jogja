import { useRef } from 'react'
import type { Product } from '@/lib/types'
import { ProductCard, ScrollRail } from '@/components/ui'

/** "Kamu mungkin suka": di HP digeser ke samping (dengan garis geser), di tablet ke atas jadi grid. */
export function RelatedProducts({ products }: { products: Product[] }) {
  const rail = useRef<HTMLDivElement>(null)
  return (
    <section data-reveal className="mt-2xl lg:mt-[88px]">
      <h2 className="mb-md font-h2 text-[24px] font-bold text-text lg:mb-lg lg:text-[24px]">
        Kamu mungkin suka
      </h2>
      <div
        ref={rail}
        className="no-scrollbar -mx-md flex gap-md overflow-x-auto px-md md:mx-0 md:grid md:grid-cols-4 md:px-0 lg:gap-[28px]"
      >
        {products.map((r, i) => (
          <div key={r.id} className="w-[200px] shrink-0 md:w-auto">
            <ProductCard p={r} i={i + 1} variant="mini" />
          </div>
        ))}
      </div>
      <ScrollRail target={rail} className="mt-xs md:hidden" />
    </section>
  )
}
