interface LogoMarkProps {
  className?: string
  size?: number
}

export default function LogoMark({ className, size = 24 }: LogoMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" style={{ fill: 'hsl(var(--primary))' }} />
      <path
        style={{ fill: 'hsl(var(--primary-foreground))' }}
        d="
          M 14 54
          L 14 10
          L 34 10
          Q 50 10 50 28
          Q 50 46 34 46
          L 25 46
          L 25 54
          Z
          M 25 20
          L 25 36
          L 33 36
          Q 39 36 39 28
          Q 39 20 33 20
          Z
        "
        fillRule="evenodd"
      />
    </svg>
  )
}
