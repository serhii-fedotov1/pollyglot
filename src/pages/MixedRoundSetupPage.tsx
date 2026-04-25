import { useState, useEffect, useRef, useMemo } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { ArrowLeft, PenLine, ListChecks } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FlashCard } from '@/components/flashcards/FlashCard'
import { AnswerInput } from '@/components/flashcards/AnswerInput'
import { MultipleChoiceInput } from '@/components/flashcards/MultipleChoiceInput'
import { useCategories } from '@/hooks/useCategories'
import { useFlashcardRound } from '@/hooks/useFlashcardRound'
import { useAuthStore } from '@/stores/authStore'
import { fetchWordsByCategories, batchUpdateStats } from '@/lib/firestore/words'
import { computeNextReview } from '@/lib/srs'
import { generateOptions } from '@/lib/distractors'
import { cn } from '@/lib/utils'
import type { Word, RoundDirection, GameMode, Category } from '@/types'

const GAME_MODE_KEY = 'pollyglot_game_mode'

const MIXED_MODES: { value: GameMode; label: string; description: string; icon: React.ElementType }[] = [
  { value: 'typed', label: 'Typed', description: 'Type the answer from memory', icon: PenLine },
  { value: 'multiple-choice', label: 'Multiple Choice', description: 'Pick from up to 4 options', icon: ListChecks },
]

interface SessionParams {
  words: Word[]
  direction: RoundDirection
  mode: GameMode
  categories: { id: string; name: string }[]
}

// ─── MixedSetup ──────────────────────────────────────────────────────────────

interface MixedSetupProps {
  categories: Category[]
  onStart: (params: SessionParams) => void
}

function MixedSetup({ categories, onStart }: MixedSetupProps) {
  const { user } = useAuthStore()
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [mode, setMode] = useState<GameMode>(() => {
    const saved = localStorage.getItem(GAME_MODE_KEY)
    return saved === 'multiple-choice' ? 'multiple-choice' : 'typed'
  })
  const [direction, setDirection] = useState<RoundDirection>('en-to-native')
  const [loading, setLoading] = useState(false)

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const selectedCategories = categories.filter((c) => selected.has(c.id))
  const totalWords = selectedCategories.reduce((sum, c) => sum + c.wordCount, 0)

  async function handleStart() {
    if (selected.size < 2 || !user) return
    setLoading(true)
    try {
      const words = await fetchWordsByCategories(user.uid, [...selected])
      localStorage.setItem(GAME_MODE_KEY, mode)
      onStart({
        words,
        direction,
        mode,
        categories: selectedCategories.map((c) => ({ id: c.id, name: c.name })),
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-3.5rem)] w-full max-w-lg flex-col px-4 py-5">
      <Link
        to="/"
        className="mb-8 flex items-center gap-1.5 self-start text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
      >
        <ArrowLeft className="h-4 w-4" />
        Dashboard
      </Link>

      <h1 className="mb-6 text-xl font-semibold">Mixed Round</h1>

      {/* Category checklist */}
      <p className="mb-2 text-sm font-medium">Select categories</p>
      <div className="mb-1 flex flex-col gap-2">
        {categories.map((cat) => {
          const disabled = cat.wordCount === 0
          const isChecked = selected.has(cat.id)
          return (
            <button
              key={cat.id}
              onClick={() => !disabled && toggle(cat.id)}
              disabled={disabled}
              className={cn(
                'flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                disabled
                  ? 'cursor-not-allowed opacity-40'
                  : isChecked
                    ? 'border-primary bg-primary/5'
                    : 'bg-background hover:bg-muted',
              )}
            >
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: cat.color ?? '#7a8450' }}
              />
              <span className="flex-1 text-sm font-medium">{cat.name}</span>
              <span className="text-xs text-muted-foreground">{cat.wordCount} words</span>
              <span
                className={cn(
                  'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
                  isChecked
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-input bg-background',
                )}
              >
                {isChecked && (
                  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                    <path
                      d="M1 4l3 3 5-6"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </span>
            </button>
          )
        })}
      </div>

      <p className="mb-6 mt-2 text-xs text-muted-foreground">
        {selected.size >= 2
          ? `${totalWords} words from ${selected.size} categories`
          : 'Select at least 2 categories to start'}
      </p>

      {/* Mode selector */}
      <p className="mb-2 text-sm font-medium">Mode</p>
      <div className="mb-6 flex flex-col gap-2">
        {MIXED_MODES.map(({ value, label, description, icon: Icon }) => (
          <button
            key={value}
            onClick={() => setMode(value)}
            className={cn(
              'flex items-center gap-4 rounded-xl border px-5 py-4 text-left transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              mode === value ? 'border-primary bg-primary/5' : 'bg-background hover:bg-muted',
            )}
          >
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                mode === value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground',
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <div className="font-medium">{label}</div>
              <div className="text-sm text-muted-foreground">{description}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Direction toggle */}
      <p className="mb-2 text-sm font-medium">Direction</p>
      <div
        className="mb-8 flex overflow-hidden rounded-lg border text-sm"
        role="group"
        aria-label="Round direction"
      >
        {(
          [
            { value: 'en-to-native', label: 'Word →' },
            { value: 'native-to-en', label: '→ Translation' },
          ] as { value: RoundDirection; label: string }[]
        ).map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setDirection(value)}
            aria-pressed={direction === value}
            className={cn(
              'flex-1 px-3 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
              'first:border-r',
              direction === value
                ? 'bg-primary text-primary-foreground'
                : 'bg-background hover:bg-muted',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <Button onClick={handleStart} disabled={selected.size < 2 || loading} className="mt-auto">
        {loading ? 'Loading…' : 'Start'}
      </Button>
    </div>
  )
}

// ─── MixedRoundSession ────────────────────────────────────────────────────────

interface MixedRoundSessionProps {
  words: Word[]
  direction: RoundDirection
  mode: GameMode
  userId: string
  categories: { id: string; name: string }[]
  onDirectionChange: (d: RoundDirection) => void
}

function MixedRoundSession({
  words,
  direction,
  mode,
  userId,
  categories,
  onDirectionChange,
}: MixedRoundSessionProps) {
  const navigate = useNavigate()
  const { currentWord, prompt, answer, state, progress, score, missed, results, submitAnswer, nextCard } =
    useFlashcardRound(words, direction)

  const options = useMemo(
    () => (currentWord ? generateOptions(words, currentWord, direction) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentWord, direction],
  )

  useEffect(() => {
    if (state !== 'feedback-correct') return
    const timer = setTimeout(nextCard, 800)
    return () => clearTimeout(timer)
  }, [state, nextCard])

  const finishedRef = useRef(false)
  useEffect(() => {
    if (state !== 'finished' || finishedRef.current) return
    finishedRef.current = true

    // Group results by categoryId
    const grouped = new Map<string, typeof results>()
    for (const r of results) {
      const catId = r.word.categoryId
      if (!grouped.has(catId)) grouped.set(catId, [])
      grouped.get(catId)!.push(r)
    }

    // Write stats once per category
    Promise.all(
      Array.from(grouped.entries()).map(([catId, catResults]) => {
        const updates = catResults.map((r) => {
          const { interval, nextReviewAt } = computeNextReview(r.word.interval, r.correct)
          return { word: r.word, correct: r.correct, interval, nextReviewAt }
        })
        return batchUpdateStats(userId, catId, updates)
      }),
    ).catch(console.error)

    const categoryBreakdown = Array.from(grouped.entries()).map(([catId, catResults]) => ({
      categoryId: catId,
      name: categories.find((c) => c.id === catId)?.name ?? catId,
      score: catResults.filter((r) => r.correct).length,
      total: catResults.length,
    }))

    navigate('/play/mixed/results', {
      state: { score, total: results.length, missed, direction, mode, categoryBreakdown },
    })
  }, [state]) // eslint-disable-line react-hooks/exhaustive-deps

  const pct = Math.round((progress.current / progress.total) * 100)
  const directionLocked = state !== 'answering' || progress.current > 1

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-3.5rem)] w-full max-w-lg flex-col px-4 py-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link
          to="/"
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Dashboard</span>
        </Link>

        <div
          className="flex overflow-hidden rounded-lg border text-sm"
          role="group"
          aria-label="Round direction"
        >
          {(
            [
              { value: 'en-to-native', label: 'Word →' },
              { value: 'native-to-en', label: '→ Translation' },
            ] as { value: RoundDirection; label: string }[]
          ).map(({ value, label }) => (
            <button
              key={value}
              onClick={() => onDirectionChange(value)}
              disabled={directionLocked}
              aria-pressed={direction === value}
              className={cn(
                'px-3 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
                'first:border-r',
                direction === value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-background hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
        <span aria-live="polite" aria-atomic="true">
          {progress.current} / {progress.total}
        </span>
        <span>{pct}%</span>
      </div>
      <div
        className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-primary transition-all duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>

      {currentWord && (
        <div className="flex flex-1 flex-col justify-center gap-6">
          <FlashCard prompt={prompt ?? ''} cardIndex={progress.current} />

          {mode === 'multiple-choice' ? (
            <MultipleChoiceInput
              key={`${progress.current}-${direction}`}
              state={state as 'answering' | 'feedback-correct' | 'feedback-incorrect'}
              correctAnswer={answer ?? ''}
              options={options}
              onSubmit={submitAnswer}
              onNext={nextCard}
            />
          ) : (
            <AnswerInput
              key={`${progress.current}-${direction}`}
              state={state as 'answering' | 'feedback-correct' | 'feedback-incorrect'}
              correctAnswer={answer ?? ''}
              onSubmit={submitAnswer}
              onNext={nextCard}
            />
          )}
        </div>
      )}
    </div>
  )
}

// ─── MixedRoundSetupPage ──────────────────────────────────────────────────────

interface LocationState {
  words?: Word[]
  direction?: RoundDirection
  mode?: GameMode
}

export default function MixedRoundSetupPage() {
  const { user } = useAuthStore()
  const { state: navState } = useLocation() as { state: LocationState | null }
  const { categories, loading } = useCategories(user!.uid)

  const reviewWords = navState?.words

  const [phase, setPhase] = useState<'setup' | 'playing'>(reviewWords ? 'playing' : 'setup')
  const [sessionParams, setSessionParams] = useState<SessionParams | null>(() => {
    if (reviewWords) {
      return {
        words: reviewWords,
        direction: navState?.direction ?? 'en-to-native',
        mode: navState?.mode ?? 'typed',
        categories: [],
      }
    }
    return null
  })
  const [roundKey, setRoundKey] = useState(0)

  // Populate category names for review-mistakes flow once categories load
  useEffect(() => {
    if (!sessionParams || sessionParams.categories.length > 0 || categories.length === 0) return
    const catIds = [...new Set(sessionParams.words.map((w) => w.categoryId))]
    const cats = catIds.map((id) => {
      const cat = categories.find((c) => c.id === id)
      return { id, name: cat?.name ?? id }
    })
    setSessionParams((prev) => (prev ? { ...prev, categories: cats } : prev))
  }, [categories, sessionParams])

  if (loading) {
    return (
      <div className="flex min-h-[calc(100dvh-3.5rem)] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  if (phase === 'setup') {
    return (
      <MixedSetup
        categories={categories}
        onStart={(params) => {
          setSessionParams(params)
          setPhase('playing')
        }}
      />
    )
  }

  if (!sessionParams) return null

  return (
    <MixedRoundSession
      key={roundKey}
      words={sessionParams.words}
      direction={sessionParams.direction}
      mode={sessionParams.mode}
      userId={user!.uid}
      categories={sessionParams.categories}
      onDirectionChange={(d) => {
        setSessionParams((prev) => (prev ? { ...prev, direction: d } : prev))
        setRoundKey((k) => k + 1)
      }}
    />
  )
}
