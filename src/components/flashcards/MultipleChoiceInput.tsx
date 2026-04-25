import { useState, useEffect, useRef } from 'react'
import { XCircle, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type FeedbackState = 'answering' | 'feedback-correct' | 'feedback-incorrect'

interface MultipleChoiceInputProps {
  state: FeedbackState
  correctAnswer: string
  options: string[]
  onSubmit: (value: string) => void
  onNext: () => void
}

export function MultipleChoiceInput({
  state,
  correctAnswer,
  options,
  onSubmit,
  onNext,
}: MultipleChoiceInputProps) {
  const [selected, setSelected] = useState<string | null>(null)
  const nextButtonRef = useRef<HTMLButtonElement>(null)

  const isAnswering = state === 'answering'
  const isIncorrect = state === 'feedback-incorrect'

  // Reset selection when options change (new card)
  useEffect(() => {
    setSelected(null)
  }, [options])

  // Focus Next button on incorrect for keyboard navigation
  useEffect(() => {
    if (isIncorrect) nextButtonRef.current?.focus()
  }, [isIncorrect])

  function handleSelect(option: string) {
    if (!isAnswering) return
    setSelected(option)
    onSubmit(option)
  }

  // Number keys 1–4 select the corresponding option
  useEffect(() => {
    if (!isAnswering) return
    function handleKeyDown(e: globalThis.KeyboardEvent) {
      const idx = parseInt(e.key) - 1
      if (idx >= 0 && idx < options.length) {
        setSelected(options[idx])
        onSubmit(options[idx])
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isAnswering, options, onSubmit])

  function getButtonState(option: string): 'correct' | 'incorrect' | 'muted' | 'default' {
    if (isAnswering) return 'default'
    if (option === correctAnswer) return 'correct'
    if (option === selected) return 'incorrect'
    return 'muted'
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((option, i) => {
          const btnState = getButtonState(option)
          return (
            <button
              key={option}
              onClick={() => handleSelect(option)}
              disabled={!isAnswering}
              aria-label={`Option ${i + 1}: ${option}`}
              className={cn(
                'flex items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                btnState === 'default' && 'bg-background hover:bg-muted cursor-pointer',
                btnState === 'correct' &&
                  'border-green-500 bg-green-50 text-green-900 dark:bg-green-950/30 dark:text-green-100 cursor-default',
                btnState === 'incorrect' &&
                  'border-red-400 bg-red-50 text-red-900 dark:bg-red-950/30 dark:text-red-100 cursor-default',
                btnState === 'muted' && 'opacity-40 cursor-default bg-background',
              )}
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs text-muted-foreground bg-muted">
                {i + 1}
              </span>
              {option}
            </button>
          )
        })}
      </div>

      <div aria-live="polite" className="space-y-3">
        <div
          className={cn(
            'flex items-center gap-2 text-red-600 dark:text-red-400',
            !isIncorrect && 'invisible',
          )}
        >
          <XCircle className="h-5 w-5 shrink-0" />
          <span className="text-sm font-medium">Incorrect</span>
        </div>

        <Button
          ref={nextButtonRef}
          onClick={onNext}
          disabled={!isIncorrect}
          variant="outline"
          className={cn('w-full gap-2', !isIncorrect && 'invisible')}
        >
          Next
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
