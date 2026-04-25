import { useState, useEffect, useRef, useMemo } from 'react'
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom'
import { ArrowLeft, PenLine, ListChecks, Headphones, Mic } from 'lucide-react'
import { FlashCard } from '@/components/flashcards/FlashCard'
import { ListeningCard } from '@/components/flashcards/ListeningCard'
import { AnswerInput } from '@/components/flashcards/AnswerInput'
import { MultipleChoiceInput } from '@/components/flashcards/MultipleChoiceInput'
import { useWords } from '@/hooks/useWords'
import { useCategory } from '@/hooks/useCategory'
import { useFlashcardRound } from '@/hooks/useFlashcardRound'
import { useAuthStore } from '@/stores/authStore'
import { batchUpdateStats } from '@/lib/firestore/words'
import { computeNextReview } from '@/lib/srs'
import { generateOptions } from '@/lib/distractors'
import { cn } from '@/lib/utils'
import type { Word, RoundDirection, GameMode } from '@/types'

const GAME_MODE_KEY = 'pollyglot_game_mode'

// ─── Mode definitions ─────────────────────────────────────────────────────────

const MODES: { value: GameMode; label: string; description: string; icon: React.ElementType }[] = [
  {
    value: 'typed',
    label: 'Typed',
    description: 'Type the answer from memory',
    icon: PenLine,
  },
  {
    value: 'multiple-choice',
    label: 'Multiple Choice',
    description: 'Pick from up to 4 options',
    icon: ListChecks,
  },
  {
    value: 'listening',
    label: 'Listening',
    description: 'Hear the word, type the translation',
    icon: Headphones,
  },
  {
    value: 'dictation',
    label: 'Dictation',
    description: 'Hear the word, spell it correctly',
    icon: Mic,
  },
]

// ─── ModeSetup ────────────────────────────────────────────────────────────────

interface ModeSetupProps {
  categoryId: string
  categoryName: string
  initialMode: GameMode
  termLanguage?: string
  onStart: (mode: GameMode) => void
}

function ModeSetup({ categoryId, categoryName, initialMode, termLanguage, onStart }: ModeSetupProps) {
  const [selected, setSelected] = useState<GameMode>(initialMode)

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-3.5rem)] w-full max-w-lg flex-col px-4 py-5">
      <Link
        to={`/category/${categoryId}`}
        className="mb-8 flex items-center gap-1.5 self-start text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
      >
        <ArrowLeft className="h-4 w-4" />
        {categoryName}
      </Link>

      <h1 className="mb-6 text-xl font-semibold">Choose a mode</h1>

      <div className="flex flex-col gap-3">
        {MODES.map(({ value, label, description, icon: Icon }) => {
          const isDisabled = value === 'listening' && !termLanguage
          const disabledHint = isDisabled ? 'Set a term language in category settings to enable' : undefined
          return (
            <button
              key={value}
              onClick={() => !isDisabled && onStart(value)}
              disabled={isDisabled}
              title={disabledHint}
              className={cn(
                'flex items-center gap-4 rounded-xl border px-5 py-4 text-left transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                isDisabled
                  ? 'cursor-not-allowed opacity-50'
                  : selected === value
                    ? 'border-primary bg-primary/5'
                    : 'bg-background hover:bg-muted',
              )}
              onMouseEnter={() => !isDisabled && setSelected(value)}
              onFocus={() => !isDisabled && setSelected(value)}
            >
              <div
                className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                  !isDisabled && selected === value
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
          )
        })}
      </div>
    </div>
  )
}

// ─── RoundSession ────────────────────────────────────────────────────────────
// Separate component so changing `direction` or `roundKey` remounts it cleanly,
// resetting the hook state without any manual reset logic.

interface RoundSessionProps {
  words: Word[]
  direction: RoundDirection
  mode: GameMode
  userId: string
  categoryId: string
  termLanguage?: string
  onDirectionChange: (d: RoundDirection) => void
}

function RoundSession({
  words,
  direction,
  mode,
  userId,
  categoryId,
  termLanguage,
  onDirectionChange,
}: RoundSessionProps) {
  const navigate = useNavigate()
  // Dictation always speaks the term (English word) so force en-to-native direction
  const effectiveDirection: RoundDirection = mode === 'dictation' ? 'en-to-native' : direction
  const { currentWord, prompt, answer, state, progress, score, missed, results, submitAnswer, nextCard } =
    useFlashcardRound(words, effectiveDirection, mode === 'dictation')

  // Options for multiple choice — recomputed when card or direction changes
  const options = useMemo(
    () => (currentWord ? generateOptions(words, currentWord, direction) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentWord, direction],
  )

  // Auto-advance after 800 ms on correct answer
  useEffect(() => {
    if (state !== 'feedback-correct') return
    const timer = setTimeout(nextCard, 800)
    return () => clearTimeout(timer)
  }, [state, nextCard])

  // Write stats and navigate to results when round finishes
  const finishedRef = useRef(false)
  useEffect(() => {
    if (state !== 'finished' || finishedRef.current) return
    finishedRef.current = true

    const updates = results.map((r) => {
      const { interval, nextReviewAt } = computeNextReview(r.word.interval, r.correct)
      return { word: r.word, correct: r.correct, interval, nextReviewAt }
    })
    batchUpdateStats(userId, categoryId, updates).catch(console.error)

    navigate(`/category/${categoryId}/play/results`, {
      state: { score, total: results.length, missed, categoryId, direction },
    })
  }, [state]) // eslint-disable-line react-hooks/exhaustive-deps

  const pct = Math.round((progress.current / progress.total) * 100)
  const directionLocked = state !== 'answering' || progress.current > 1
  const showDirectionToggle = mode !== 'dictation'

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-3.5rem)] w-full max-w-lg flex-col px-4 py-5">
      {/* Top bar: back link + direction toggle */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link
          to={`/category/${categoryId}`}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Back</span>
        </Link>

        {/* Direction toggle — hidden for dictation (direction is fixed) */}
        {showDirectionToggle && (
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
        )}
      </div>

      {/* Progress bar */}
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

      {/* Flash card + input */}
      {currentWord && (
        <div className="flex flex-1 flex-col justify-center gap-6">
          {mode === 'listening' || mode === 'dictation' ? (
            <ListeningCard
              prompt={prompt ?? ''}
              cardIndex={progress.current}
              lang={effectiveDirection === 'en-to-native' ? termLanguage : navigator.language}
            />
          ) : (
            <FlashCard
              prompt={prompt ?? ''}
              cardIndex={progress.current}
              lang={effectiveDirection === 'en-to-native' ? termLanguage : navigator.language}
            />
          )}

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

// ─── PlayPage ─────────────────────────────────────────────────────────────────

interface LocationState {
  words?: Word[]
  direction?: RoundDirection
}

export default function PlayPage() {
  const { id: categoryId } = useParams<{ id: string }>()
  const { state: navState } = useLocation() as { state: LocationState | null }
  const { user } = useAuthStore()

  const userId = user!.uid

  // In review-mistakes mode, words are passed via route state — skip setup
  const reviewWords = navState?.words
  const initialDirection = navState?.direction ?? 'en-to-native'

  const [phase, setPhase] = useState<'setup' | 'playing'>(reviewWords ? 'playing' : 'setup')
  const [direction, setDirection] = useState<RoundDirection>(initialDirection)
  const [mode, setMode] = useState<GameMode>(() => {
    const saved = localStorage.getItem(GAME_MODE_KEY)
    if (saved === 'multiple-choice' || saved === 'listening' || saved === 'dictation') return saved
    return 'typed'
  })
  const [roundKey, setRoundKey] = useState(0)

  // Load from Firestore only when not in review mode
  const { words: dbWords, loading } = useWords(reviewWords ? null : userId, categoryId ?? null)
  const { category } = useCategory(userId, categoryId ?? null)
  const words = reviewWords ?? dbWords

  function handleDirectionChange(d: RoundDirection) {
    setDirection(d)
    setRoundKey((k) => k + 1)
  }

  function handleModeStart(m: GameMode) {
    setMode(m)
    localStorage.setItem(GAME_MODE_KEY, m)
    setPhase('playing')
  }

  if (loading) {
    return (
      <div className="flex min-h-[calc(100dvh-3.5rem)] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  if (words.length === 0) {
    return (
      <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-muted-foreground">No words to review.</p>
        <Link
          to={`/category/${categoryId}`}
          className="text-sm underline underline-offset-4 hover:text-foreground text-muted-foreground"
        >
          Back to category
        </Link>
      </div>
    )
  }

  if (phase === 'setup') {
    return (
      <ModeSetup
        categoryId={categoryId!}
        categoryName={category?.name ?? 'Category'}
        initialMode={mode}
        termLanguage={category?.termLanguage}
        onStart={handleModeStart}
      />
    )
  }

  return (
    <RoundSession
      key={roundKey}
      words={words}
      direction={direction}
      mode={mode}
      userId={userId}
      categoryId={categoryId!}
      termLanguage={category?.termLanguage}
      onDirectionChange={handleDirectionChange}
    />
  )
}
