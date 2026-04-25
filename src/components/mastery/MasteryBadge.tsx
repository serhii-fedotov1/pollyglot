import { cn } from '@/lib/utils'
import type { MasteryLevel } from '@/lib/mastery'

const styles: Record<MasteryLevel, string> = {
  new:      'bg-muted text-muted-foreground',
  learning: 'bg-[#c4a080]/25 text-[#8a4a30] dark:bg-[#c4a080]/15 dark:text-[#c4906c]',
  familiar: 'bg-[#6e8898]/20 text-[#3d5f72] dark:bg-[#6e8898]/15 dark:text-[#8fb0c4]',
  mastered: 'bg-[#5e7a4a]/20 text-[#354d28] dark:bg-[#5e7a4a]/15 dark:text-[#9aac82]',
}

const labels: Record<MasteryLevel, string> = {
  new: 'New',
  learning: 'Learning',
  familiar: 'Familiar',
  mastered: 'Mastered',
}

interface MasteryBadgeProps {
  level: MasteryLevel
  className?: string
}

export function MasteryBadge({ level, className }: MasteryBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        styles[level],
        className,
      )}
    >
      {labels[level]}
    </span>
  )
}
