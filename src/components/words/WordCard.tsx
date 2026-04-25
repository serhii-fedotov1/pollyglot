import { MoreHorizontal, Pencil, Trash2, Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import { MasteryBadge } from '@/components/mastery/MasteryBadge'
import { useTTS } from '@/hooks/useTTS'
import { getMasteryLevel } from '@/lib/mastery'
import { cn } from '@/lib/utils'
import type { Word } from '@/types'

interface WordCardProps {
  word: Word
  onEdit: (word: Word) => void
  onDelete: (word: Word) => void
  /** BCP-47 tag for the term language (e.g. "ja-JP") */
  termLanguage?: string
}

export function WordCard({ word, onEdit, onDelete, termLanguage }: WordCardProps) {
  const { speak, speaking, available } = useTTS()
  const masteryLevel = getMasteryLevel(word)

  const accuracy =
    word.timesReviewed > 0 ? Math.round((word.timesCorrect / word.timesReviewed) * 100) : null

  return (
    <div className="group flex items-start gap-3 rounded-lg border bg-card px-4 py-3 shadow-sm">
      {/* Word content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className="font-medium leading-snug">{word.term}</p>
          {available && (
            <button
              type="button"
              onClick={() => speak(word.term, termLanguage)}
              aria-label={`Pronounce "${word.term}"`}
              className={cn(
                'shrink-0 rounded p-0.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                speaking ? 'text-primary' : 'text-muted-foreground/50 hover:text-muted-foreground',
              )}
            >
              <Volume2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <p className="mt-0.5 text-sm text-muted-foreground">{word.translation}</p>
        {word.exampleSentence && (
          <p className="mt-1.5 text-xs italic text-muted-foreground/70 line-clamp-2">
            {word.exampleSentence}
          </p>
        )}
        <div className="mt-1.5 flex items-center gap-2">
          <MasteryBadge level={masteryLevel} />
          {accuracy !== null && (
            <p className="text-xs text-muted-foreground">
              {word.timesReviewed} {word.timesReviewed === 1 ? 'review' : 'reviews'} &middot;{' '}
              {accuracy}% correct
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="-mr-2 -mt-1 h-8 w-8 shrink-0 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100"
            aria-label={`Options for ${word.term}`}
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem className="cursor-pointer" onClick={() => onEdit(word)}>
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            className="cursor-pointer text-destructive focus:text-destructive"
            onClick={() => onDelete(word)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export function WordCardSkeleton() {
  return (
    <div className="flex items-start gap-3 rounded-lg border bg-card px-4 py-3 shadow-sm">
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
    </div>
  )
}
