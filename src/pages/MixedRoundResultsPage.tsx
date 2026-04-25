import { useLocation, useNavigate, Link } from 'react-router-dom'
import { Trophy, RotateCcw, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Word, RoundDirection, GameMode } from '@/types'

interface CategoryBreakdown {
  categoryId: string
  name: string
  score: number
  total: number
}

interface MixedResultsState {
  score: number
  total: number
  missed: Word[]
  direction: RoundDirection
  mode: GameMode
  categoryBreakdown: CategoryBreakdown[]
}

export default function MixedRoundResultsPage() {
  const { state } = useLocation() as { state: MixedResultsState | null }
  const navigate = useNavigate()

  if (!state) {
    return (
      <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-muted-foreground">No results to show.</p>
        <Button asChild variant="outline">
          <Link to="/">Go to dashboard</Link>
        </Button>
      </div>
    )
  }

  const { score, total, missed, direction, mode, categoryBreakdown } = state
  const pct = total > 0 ? Math.round((score / total) * 100) : 0

  function getMessage() {
    if (pct === 100) return 'Perfect round!'
    if (pct >= 80) return 'Great job!'
    if (pct >= 50) return 'Keep it up!'
    return 'Keep practicing!'
  }

  function handleReviewMistakes() {
    navigate('/play/mixed', { state: { words: missed, direction, mode } })
  }

  return (
    <div className="mx-auto max-w-screen-sm px-4 py-8">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
      >
        <ArrowLeft className="h-4 w-4" />
        Dashboard
      </Link>

      {/* Score card */}
      <div className="mb-6 rounded-2xl border bg-card p-6 text-center shadow-sm">
        <div className="mb-3 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Trophy className="h-8 w-8 text-primary" />
          </div>
        </div>
        <p className="text-4xl font-bold tabular-nums">
          {score}
          <span className="text-2xl font-normal text-muted-foreground">/{total}</span>
        </p>
        <p className="mt-1 text-lg font-medium">{getMessage()}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{pct}% correct</p>
      </div>

      {/* Per-category breakdown */}
      {categoryBreakdown.length > 0 && (
        <div className="mb-6">
          <h2 className="mb-3 text-sm font-medium text-muted-foreground">By category</h2>
          <div className="divide-y rounded-xl border bg-card shadow-sm">
            {categoryBreakdown.map(({ categoryId, name, score: catScore, total: catTotal }) => {
              const catPct = catTotal > 0 ? Math.round((catScore / catTotal) * 100) : 0
              return (
                <div key={categoryId} className="flex items-center gap-3 px-4 py-3 text-sm">
                  <span className="min-w-0 flex-1 font-medium">{name}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {catScore}/{catTotal}
                  </span>
                  <span className="w-10 text-right tabular-nums text-muted-foreground">
                    {catPct}%
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Missed words */}
      {missed.length > 0 && (
        <div className="mb-6">
          <h2 className="mb-3 text-sm font-medium text-muted-foreground">
            Review these ({missed.length})
          </h2>
          <div className="divide-y rounded-xl border bg-card shadow-sm">
            {missed.map((word) => (
              <div key={word.id} className="flex items-baseline gap-3 px-4 py-3 text-sm">
                <span className="min-w-0 flex-1 font-medium">{word.term}</span>
                <span className="min-w-0 flex-1 text-muted-foreground">{word.translation}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-2 sm:flex-row">
        {missed.length > 0 && (
          <Button onClick={handleReviewMistakes} className="gap-2 sm:flex-1">
            <RotateCcw className="h-4 w-4" />
            Review {missed.length} {missed.length === 1 ? 'mistake' : 'mistakes'}
          </Button>
        )}
        <Button
          asChild
          variant={missed.length > 0 ? 'outline' : 'default'}
          className="sm:flex-1"
        >
          <Link to="/">Done</Link>
        </Button>
      </div>
    </div>
  )
}
