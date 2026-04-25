import { useState, useEffect, useRef, type KeyboardEvent } from 'react'
import { CheckCircle2, XCircle, ArrowRight } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type FeedbackState = 'answering' | 'feedback-correct' | 'feedback-incorrect'

interface AnswerInputProps {
  /** Tracks which card we're on — remount AnswerInput by passing this as `key` */
  state: FeedbackState
  correctAnswer: string
  onSubmit: (value: string) => void
  onNext: () => void
}

export function AnswerInput({ state, correctAnswer, onSubmit, onNext }: AnswerInputProps) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const nextButtonRef = useRef<HTMLButtonElement>(null)

  const isAnswering = state === 'answering'
  const isCorrect = state === 'feedback-correct'
  const isIncorrect = state === 'feedback-incorrect'

  // Focus input when answering starts
  useEffect(() => {
    if (isAnswering) inputRef.current?.focus()
  }, [isAnswering])

  // Focus "Next" button when showing incorrect feedback for keyboard nav
  useEffect(() => {
    if (isIncorrect) nextButtonRef.current?.focus()
  }, [isIncorrect])

  function handleSubmit() {
    if (!value.trim() || !isAnswering) return
    onSubmit(value)
  }

  function handleInputKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSubmit()
    }
  }

  // Enter or Space on the Next button is handled natively via focus,
  // but also allow keydown on the whole feedback area
  function handleFeedbackKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (isIncorrect && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault()
      onNext()
    }
  }

  return (
    <div className="space-y-3" onKeyDown={handleFeedbackKeyDown}>
      {/* Input row */}
      <div className="flex gap-2">
        <Input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleInputKeyDown}
          disabled={!isAnswering}
          placeholder="Type your answer…"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Your answer"
          className={cn(
            'transition-colors',
            isCorrect &&
              'border-green-500 bg-green-50 text-green-900 dark:bg-green-950/30 dark:text-green-100',
            isIncorrect &&
              'border-red-400 bg-red-50 text-red-900 dark:bg-red-950/30 dark:text-red-100',
          )}
        />
        <Button
          onClick={handleSubmit}
          disabled={!isAnswering || !value.trim()}
          className="shrink-0"
        >
          Submit
        </Button>
      </div>

      {/* Feedback area — always rendered to prevent layout shifts */}
      <div aria-live="polite" className="space-y-3">
        {/* Notification row */}
        <div
          className={cn(
            'flex items-center gap-2',
            isCorrect && 'text-green-600 dark:text-green-400',
            isIncorrect && 'text-red-600 dark:text-red-400',
            isAnswering && 'invisible',
          )}
        >
          {isIncorrect
            ? <XCircle className="h-5 w-5 shrink-0" />
            : <CheckCircle2 className="h-5 w-5 shrink-0" />}
          <span className="text-sm font-medium">{isIncorrect ? 'Incorrect' : 'Correct!'}</span>
        </div>

        {/* Answer reveal */}
        <div
          className={cn(
            'rounded-lg bg-muted px-3 py-2 text-sm',
            !isIncorrect && 'invisible',
          )}
        >
          <span className="text-muted-foreground">Answer: </span>
          <span className="font-medium">{correctAnswer}</span>
        </div>

        {/* Next button */}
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
