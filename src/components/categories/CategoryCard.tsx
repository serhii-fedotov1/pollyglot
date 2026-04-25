import { Link, useNavigate } from 'react-router-dom'
import { MoreHorizontal, Pencil, Play, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import { MasteryBar } from '@/components/mastery/MasteryBar'
import type { Category } from '@/types'
import type { MasteryCounts } from '@/lib/mastery'
import { formatDate } from '@/lib/utils'

interface CategoryCardProps {
  category: Category
  onEdit: (category: Category) => void
  onDelete: (category: Category) => void
}

export function CategoryCard({ category, onEdit, onDelete }: CategoryCardProps) {
  const color = category.color ?? '#7a8450'
  const navigate = useNavigate()
  const canPlay = category.wordCount > 0

  const masteryCounts: MasteryCounts | null =
    category.masteryNew !== undefined
      ? {
          new: category.masteryNew,
          learning: category.masteryLearning ?? 0,
          familiar: category.masteryFamiliar ?? 0,
          mastered: category.masteryMastered ?? 0,
        }
      : null

  return (
    <div className="group relative overflow-hidden rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md">
      {/* Color accent stripe */}
      <div
        className="absolute inset-y-0 left-0 w-1"
        style={{ backgroundColor: color }}
        aria-hidden="true"
      />

      <div className="flex items-start gap-2 py-4 pl-5 pr-3">
        {/* Main link area */}
        <Link
          to={`/category/${category.id}`}
          className="min-w-0 flex-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <h2 className="truncate font-medium leading-snug">{category.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {category.wordCount} {category.wordCount === 1 ? 'word' : 'words'}
            {category.updatedAt && (
              <span className="before:mx-1.5 before:content-['·']">
                {formatDate(category.updatedAt)}
              </span>
            )}
          </p>
          {masteryCounts !== null && (
            <MasteryBar counts={masteryCounts} className="mt-2" />
          )}
          {category.description && (
            <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
              {category.description}
            </p>
          )}
        </Link>

        {/* Play button */}
        <Button
          variant="ghost"
          size="icon"
          className="-mt-1 h-8 w-8 shrink-0 opacity-60 group-hover:opacity-100 focus-visible:opacity-100 disabled:opacity-30"
          aria-label={`Start round for ${category.name}`}
          disabled={!canPlay}
          onClick={() => navigate(`/category/${category.id}/play`)}
        >
          <Play className="h-4 w-4" />
        </Button>

        {/* Actions dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="-mr-1 -mt-1 h-8 w-8 shrink-0 opacity-60 group-hover:opacity-100 focus-visible:opacity-100"
              aria-label={`Options for ${category.name}`}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              className="cursor-pointer"
              onClick={() => onEdit(category)}
            >
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              className="cursor-pointer text-destructive focus:text-destructive"
              onClick={() => onDelete(category)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}

export function CategoryCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="flex items-start gap-2 py-4 pl-5 pr-3">
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="h-1.5 w-full rounded-full" />
        </div>
        <Skeleton className="h-8 w-8 rounded-md" />
      </div>
    </div>
  )
}
