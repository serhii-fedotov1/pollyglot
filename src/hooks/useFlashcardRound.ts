import { useState, useCallback } from 'react'
import { shuffleArray, checkAnswer } from '@/lib/utils'
import type { Word, RoundDirection, RoundResult } from '@/types'

type RoundState = 'idle' | 'answering' | 'feedback-correct' | 'feedback-incorrect' | 'finished'

export function useFlashcardRound(words: Word[], direction: RoundDirection, dictation = false) {
  const [shuffled] = useState(() => shuffleArray(words))
  const [index, setIndex] = useState(0)
  const [state, setState] = useState<RoundState>('answering')
  const [results, setResults] = useState<RoundResult[]>([])
  const [lastCorrect, setLastCorrect] = useState(false)

  const currentWord = shuffled[index]

  const prompt = direction === 'en-to-native' ? currentWord?.term : currentWord?.translation
  // In dictation mode the user spells the word they heard, so answer === prompt
  const answer = dictation
    ? prompt
    : direction === 'en-to-native' ? currentWord?.translation : currentWord?.term

  const submitAnswer = useCallback(
    (input: string) => {
      if (!currentWord || state !== 'answering') return

      const correct = checkAnswer(input, answer ?? '')
      setLastCorrect(correct)
      setResults((prev) => [
        ...prev,
        { word: currentWord, correct, userAnswer: input },
      ])

      if (correct) {
        setState('feedback-correct')
      } else {
        setState('feedback-incorrect')
      }
    },
    [currentWord, state, answer],
  )

  const nextCard = useCallback(() => {
    const next = index + 1
    if (next >= shuffled.length) {
      setState('finished')
    } else {
      setIndex(next)
      setState('answering')
    }
  }, [index, shuffled.length])

  const progress = {
    current: index + 1,
    total: shuffled.length,
  }

  const score = results.filter((r) => r.correct).length
  const missed = results.filter((r) => !r.correct).map((r) => r.word)

  return {
    currentWord,
    prompt,
    answer,
    state,
    lastCorrect,
    results,
    progress,
    score,
    missed,
    submitAnswer,
    nextCard,
  }
}
