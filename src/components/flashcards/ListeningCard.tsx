import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Volume2 } from 'lucide-react'
import { useTTS } from '@/hooks/useTTS'
import { cn } from '@/lib/utils'

interface ListeningCardProps {
  /** The word to speak — never shown as text to the user */
  prompt: string
  /** Changing this triggers the slide animation and auto-plays audio */
  cardIndex: number
  /** BCP-47 language tag for TTS (e.g. "ja-JP") */
  lang?: string
}

export function ListeningCard({ prompt, cardIndex, lang }: ListeningCardProps) {
  const { speak, stop, speaking, available } = useTTS()

  // Auto-play when card mounts or advances
  useEffect(() => {
    speak(prompt, lang)
    return () => stop()
  }, [cardIndex]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={cardIndex}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        className="w-full"
      >
        <div className="flex min-h-[140px] items-center justify-center rounded-2xl border bg-card px-6 py-8 shadow-sm sm:min-h-[180px]">
          {available ? (
            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => speak(prompt, lang)}
                aria-label="Replay audio"
                className={cn(
                  'flex h-16 w-16 items-center justify-center rounded-full transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  speaking
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80',
                )}
              >
                <Volume2 className={cn('h-8 w-8', speaking && 'animate-pulse')} />
              </button>
              <p className="text-sm text-muted-foreground">
                {speaking ? 'Playing…' : 'Tap to replay'}
              </p>
            </div>
          ) : (
            // Fallback when Web Speech API is unavailable
            <div className="flex flex-col items-center gap-2 text-center">
              <p className="text-2xl font-semibold leading-snug">{prompt}</p>
              <p className="text-xs text-muted-foreground">Audio unavailable on this device</p>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
