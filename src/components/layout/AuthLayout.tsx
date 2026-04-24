import { Link } from 'react-router-dom'

interface AuthLayoutProps {
  children: React.ReactNode
  title: string
  subtitle?: string
}

export default function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <Link
          to="/login"
          className="mb-8 flex flex-col items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
        >
          <span className="text-2xl font-bold tracking-tight">Pollyglot</span>
          <span className="text-xs text-muted-foreground">language flashcards</span>
        </Link>

        {/* Card */}
        <div className="rounded-xl border bg-card shadow-sm">
          <div className="p-6 sm:p-8">
            <div className="mb-6">
              <h1 className="text-xl font-semibold">{title}</h1>
              {subtitle && (
                <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
              )}
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
