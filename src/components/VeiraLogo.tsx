interface VeiraLogoProps {
  size?: number
  className?: string
  showWordmark?: boolean
}

/**
 * Refined Veira monogram:
 * Symmetric architectural V split by a precision diagonal miter cut.
 * Two forged metallic planes, zero outer tile, zero superfluous accents.
 */
export function VeiraLogo({
  size = 28,
  className = '',
  showWordmark = false,
}: VeiraLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="veiraBronzeL" x1="6" y1="10" x2="24" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8E2C6" />
            <stop offset="48%" stopColor="#D98A4E" />
            <stop offset="100%" stopColor="#8A3E1B" />
          </linearGradient>
          <linearGradient id="veiraBronzeR" x1="23" y1="40" x2="42" y2="10" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C85A24" />
            <stop offset="50%" stopColor="#F0B57E" />
            <stop offset="100%" stopColor="#FFF1DE" />
          </linearGradient>
        </defs>
        {/* Left forged blade */}
        <path
          d="M6.5 10.5H15.1L23.5 30.2L20.3 39.5L6.5 10.5Z"
          fill="url(#veiraBronzeL)"
        />
        {/* Right precision-split wing with clean diagonal miter seam */}
        <path
          d="M32.9 10.5H41.5L27.7 39.5H23.1L32.9 10.5Z"
          fill="url(#veiraBronzeR)"
        />
        {/* Subtle inner fold facet along the left blade edge for optical depth */}
        <path
          d="M15.1 10.5L23.5 30.2L20.3 39.5L13.1 17.5L15.1 10.5Z"
          fill="#000000"
          fillOpacity="0.16"
        />
      </svg>
      {showWordmark && (
        <span className="font-bold tracking-[0.14em] uppercase leading-none">Veira</span>
      )}
    </span>
  )
}
