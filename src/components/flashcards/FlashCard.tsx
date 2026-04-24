import { AnimatePresence, motion } from 'framer-motion'

interface FlashCardProps {
  prompt: string
  /** Change this value to trigger the slide animation */
  cardIndex: number
}

export function FlashCard({ prompt, cardIndex }: FlashCardProps) {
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
          <p className="text-center text-2xl font-semibold leading-snug sm:text-3xl">{prompt}</p>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
