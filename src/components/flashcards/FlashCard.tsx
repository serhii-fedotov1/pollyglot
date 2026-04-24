import { AnimatePresence, motion } from 'framer-motion'
import { Volume2 } from 'lucide-react'
import { useTTS } from '@/hooks/useTTS'
import { cn } from '@/lib/utils'

interface FlashCardProps {
  prompt: string
  /** Change this value to trigger the slide animation */
  cardIndex: number
  /** BCP-47 language tag for pronunciation (e.g. "ja-JP") */
  lang?: string
}

export function FlashCard({ prompt, cardIndex, lang }: FlashCardProps) {
  const { speak, speaking, available } = useTTS()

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
        <div className="relative flex min-h-[140px] items-center justify-center rounded-2xl border bg-card px-6 py-8 shadow-sm sm:min-h-[180px]">
          <p className="text-center text-2xl font-semibold leading-snug sm:text-3xl">{prompt}</p>
          {available && (
            <button
              type="button"
              onClick={() => speak(prompt, lang)}
              aria-label="Pronounce word"
              className={cn(
                'absolute bottom-3 right-3 rounded-md p-1.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                speaking ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              <Volume2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
