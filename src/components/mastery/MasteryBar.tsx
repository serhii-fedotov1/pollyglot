import { cn } from '@/lib/utils'
import type { MasteryCounts, MasteryLevel } from '@/lib/mastery'

const segmentStyles: Record<MasteryLevel, string> = {
  new:      'bg-muted-foreground/25',  // ~82% L — very light
  learning: 'bg-[#c4a080]',           // ~66% L — light warm terracotta
  familiar: 'bg-[#6e8898]',           // ~51% L — mid cool slate
  mastered: 'bg-[#5e7a4a]',           // ~38% L — dark fern
}

const labels: Record<MasteryLevel, string> = {
  mastered: 'mastered',
  familiar: 'familiar',
  learning: 'learning',
  new: 'new',
}

// Order segments visually: mastered → familiar → learning → new
const ORDER: MasteryLevel[] = ['mastered', 'familiar', 'learning', 'new']

interface MasteryBarProps {
  counts: MasteryCounts
  className?: string
}

export function MasteryBar({ counts, className }: MasteryBarProps) {
  const total = counts.new + counts.learning + counts.familiar + counts.mastered

  const tooltipParts = ORDER.filter((l) => counts[l] > 0).map(
    (l) => `${counts[l]} ${labels[l]}`,
  )
  const tooltip = tooltipParts.join(' · ')

  return (
    <div
      className={cn('flex h-1.5 w-full overflow-hidden rounded-full bg-muted', className)}
      title={tooltip || undefined}
      aria-label={tooltip || 'No words yet'}
      role="img"
    >
      {total > 0 &&
        ORDER.map((level) => {
          const count = counts[level]
          if (count === 0) return null
          return (
            <div
              key={level}
              className={segmentStyles[level]}
              style={{ width: `${(count / total) * 100}%` }}
            />
          )
        })}
    </div>
  )
}
