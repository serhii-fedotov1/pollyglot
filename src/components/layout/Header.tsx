import { Link, useNavigate } from 'react-router-dom'
import { Moon, Sun, Settings, LogOut, Flame } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import LogoMark from '@/components/LogoMark'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuthStore } from '@/stores/authStore'
import { useUiStore } from '@/stores/uiStore'
import { useAuth } from '@/hooks/useAuth'
import { useStreak } from '@/hooks/useStreak'

function getStreakConfig(streak: number) {
  // chart-5: purple — legendary (30+)
  if (streak >= 30) return {
    label: `${streak} days — legend`,
    pill: 'bg-chart-5/10 text-chart-5 ring-chart-5/25',
    icon: 'fill-chart-5',
  }
  // chart-4: teal — two weeks (14–29)
  if (streak >= 14) return {
    label: `${streak} days blazing`,
    pill: 'bg-chart-4/10 text-chart-4 ring-chart-4/25',
    icon: 'fill-chart-4',
  }
  // chart-3: terracotta — one week (7–13)
  if (streak >= 7) return {
    label: `${streak} days on fire`,
    pill: 'bg-chart-3/10 text-chart-3 ring-chart-3/25',
    icon: 'fill-chart-3',
  }
  // chart-2: warm amber — just started (1–6)
  return {
    label: `${streak} day${streak !== 1 ? 's' : ''}`,
    pill: 'bg-chart-2/10 text-chart-2 ring-chart-2/25',
    icon: 'fill-chart-2',
  }
}

export default function Header() {
  const { user } = useAuthStore()
  const { theme, toggleTheme } = useUiStore()
  const { signOut, getErrorMessage } = useAuth()
  const navigate = useNavigate()
  const { currentStreak, loading: streakLoading } = useStreak()

  const initial = user?.email?.[0]?.toUpperCase() ?? '?'

  async function handleSignOut() {
    try {
      await signOut()
      navigate('/login')
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 max-w-screen-lg items-center justify-between px-4">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
        >
          <LogoMark size={22} />
          Pollyglot
        </Link>

        {/* Actions */}
        <div className="flex items-center gap-1">
          {/* Streak indicator */}
          {!streakLoading && currentStreak > 0 && (() => {
            const { label, pill, icon } = getStreakConfig(currentStreak)
            return (
              <span className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ring-1 ${pill}`}>
                <Flame className={`h-3.5 w-3.5 stroke-none ${icon}`} />
                {label}
              </span>
            )
          })()}
          {/* Theme toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>

          {/* User menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Open user menu"
                className="rounded-full"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {initial}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel className="truncate font-normal text-xs text-muted-foreground">
                {user?.email}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/settings" className="flex items-center gap-2 cursor-pointer">
                  <Settings className="h-4 w-4" />
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={handleSignOut}
                className="flex items-center gap-2 text-destructive focus:text-destructive cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
