import type { CSSProperties } from 'react'
import { cn } from '@/lib/format'

/*
 * Bunga gugur tertiup angin di hero Beranda.
 * Tiap kelopak punya dua lapis: luar = jatuh + terbawa angin ke samping,
 * dalam = bergoyang dan berputar (efek 3D) supaya terlihat melayang.
 */
type PetalKind = 'petal' | 'blossom' | 'leaf'

const PETAL_SHAPES: Record<PetalKind, { d: string; vb: string }> = {
  petal: { vb: '0 0 20 24', d: 'M10 1C4 6 1 12 3 18c1.5 4 5 5 7 5s5.5-1 7-5c2-6-1-12-7-17Z' },
  blossom: {
    vb: '0 0 24 24',
    d: 'M12 2c1.8 0 3 1.7 2.6 3.6 1.6-1.1 3.8-.6 4.5 1.2.6 1.7-.5 3.4-2.2 3.8 1.7.6 2.6 2.5 1.8 4.1-.9 1.7-3 2-4.4.9.2 1.9-1.1 3.6-2.9 3.6s-3.1-1.7-2.9-3.6c-1.4 1.1-3.5.8-4.4-.9-.8-1.6.1-3.5 1.8-4.1-1.7-.4-2.8-2.1-2.2-3.8.7-1.8 2.9-2.3 4.5-1.2C8.9 3.7 10.2 2 12 2Zm0 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z',
  },
  leaf: { vb: '0 0 24 24', d: 'M4 20C4 10 10 4 20 4c0 10-6 16-16 16Zm2-2c3-4 6-7 10-10' },
}

const PETALS: {
  left: string
  size: number
  dur: number
  delay: number
  drift: number
  kind: PetalKind
  color: string
  mobile?: boolean
}[] = [
  {
    left: '2%',
    size: 25,
    dur: 11,
    delay: -1,
    drift: 180,
    kind: 'petal',
    color: '#F7A8D2',
    mobile: true,
  },
  { left: '9%', size: 34, dur: 15, delay: -8, drift: 220, kind: 'blossom', color: '#FFC9E4' },
  {
    left: '17%',
    size: 20,
    dur: 12,
    delay: -4,
    drift: 150,
    kind: 'petal',
    color: '#ED2690',
    mobile: true,
  },
  { left: '24%', size: 28, dur: 17, delay: -12, drift: 240, kind: 'leaf', color: '#BFD3EE' },
  {
    left: '31%',
    size: 23,
    dur: 13,
    delay: -2,
    drift: 170,
    kind: 'petal',
    color: '#F9BFDD',
    mobile: true,
  },
  { left: '39%', size: 31, dur: 16, delay: -6, drift: 200, kind: 'blossom', color: '#FDE5F2' },
  { left: '46%', size: 19, dur: 10, delay: -9, drift: 130, kind: 'petal', color: '#ED2690' },
  {
    left: '53%',
    size: 26,
    dur: 14,
    delay: -3,
    drift: 190,
    kind: 'petal',
    color: '#F7A8D2',
    mobile: true,
  },
  {
    left: '60%',
    size: 37,
    dur: 18,
    delay: -10,
    drift: 230,
    kind: 'blossom',
    color: '#FFD6EB',
    mobile: true,
  },
  { left: '67%', size: 22, dur: 12, delay: -7, drift: 160, kind: 'leaf', color: '#C9DAF0' },
  {
    left: '74%',
    size: 25,
    dur: 13,
    delay: -1.5,
    drift: 150,
    kind: 'petal',
    color: '#F59ACB',
    mobile: true,
  },
  { left: '81%', size: 29, dur: 16, delay: -11, drift: 120, kind: 'blossom', color: '#FFC2E1' },
  {
    left: '88%',
    size: 20,
    dur: 11,
    delay: -5,
    drift: 110,
    kind: 'petal',
    color: '#ED2690',
    mobile: true,
  },
  { left: '95%', size: 26, dur: 15, delay: -13, drift: 90, kind: 'petal', color: '#F9BFDD' },
  { left: '13%', size: 17, dur: 9, delay: -6.5, drift: 140, kind: 'petal', color: '#FDE5F2' },
  { left: '57%', size: 17, dur: 9.5, delay: -2.5, drift: 120, kind: 'petal', color: '#F7A8D2' },
]

export function Petals() {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
      {PETALS.map((p, i) => {
        const s = PETAL_SHAPES[p.kind]
        return (
          <span
            key={i}
            className={cn('petal', !p.mobile && 'hidden lg:block')}
            style={
              {
                left: p.left,
                '--dur': `${p.dur}s`,
                '--delay': `${p.delay}s`,
                '--drift': `${p.drift}px`,
              } as CSSProperties
            }
          >
            <span
              className="petal-sway"
              style={{ '--sway': `${p.dur / 3.2}s`, '--spin-dir': i % 2 ? -1 : 1 } as CSSProperties}
            >
              <svg
                viewBox={s.vb}
                width={p.size}
                height={p.size}
                className="drop-shadow-[0_2px_3px_rgba(237,38,144,0.18)]"
              >
                {p.kind === 'leaf' ? (
                  <>
                    <path d={s.d.split('Zm')[0] + 'Z'} fill={p.color} />
                    <path
                      d={'M' + s.d.split('Zm')[1]}
                      stroke="#fff"
                      strokeOpacity=".7"
                      strokeWidth="1.2"
                      fill="none"
                    />
                  </>
                ) : (
                  <path
                    d={s.d}
                    fill={p.color}
                    fillRule="evenodd"
                    fillOpacity={p.kind === 'blossom' ? 1 : 0.92}
                  />
                )}
              </svg>
            </span>
          </span>
        )
      })}
    </div>
  )
}
