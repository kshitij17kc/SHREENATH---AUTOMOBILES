import { cn } from '@/lib/cn'
import { formatRegistration } from '@/lib/validation/patterns'

/**
 * Indian HSRP-style number plate: white plate, blue IND strip, bold black
 * characters. A graphic, so it is exposed to assistive tech as one image.
 */
export function HsrpPlate({ registration, className }: { registration: string; className?: string }) {
  const value = formatRegistration(registration)
  const empty = !value
  return (
    <div
      role="img"
      aria-label={empty ? 'Number plate: not entered yet' : `Number plate: ${value}`}
      className={cn(
        'flex h-16 w-full max-w-[20rem] items-stretch overflow-hidden rounded-md border-[3px] border-black bg-white shadow-[0_6px_20px_-6px_rgb(0_0_0/0.6)]',
        className,
      )}
    >
      <div aria-hidden="true" className="flex w-9 shrink-0 flex-col items-center justify-between bg-electric-hover py-1.5">
        {/* Chakra-style hologram mark */}
        <svg viewBox="0 0 20 20" className="size-4 text-white/90">
          <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="10" cy="10" r="2" fill="currentColor" />
          {Array.from({ length: 8 }, (_, i) => (
            <line
              key={i}
              x1="10"
              y1="10"
              x2={10 + 8 * Math.cos((i * Math.PI) / 4)}
              y2={10 + 8 * Math.sin((i * Math.PI) / 4)}
              stroke="currentColor"
              strokeWidth="1"
            />
          ))}
        </svg>
        <span className="font-sans text-[0.625rem] leading-none font-bold tracking-wider text-white">IND</span>
      </div>
      <div
        aria-hidden="true"
        className={cn(
          'flex min-w-0 flex-1 items-center justify-center px-3 font-display text-[1.5rem] leading-none font-extrabold tracking-[0.06em] whitespace-nowrap uppercase',
          empty ? 'text-black/20' : 'text-black',
        )}
        style={{ fontVariationSettings: "'wdth' 100" }}
      >
        <span className="truncate">{empty ? 'XX 00 XX 0000' : value}</span>
      </div>
    </div>
  )
}
