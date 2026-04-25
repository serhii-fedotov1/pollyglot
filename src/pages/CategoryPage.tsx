import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Plus, ListPlus, Play, ArrowLeft, MessageSquareText, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog'
import { WordCard, WordCardSkeleton } from '@/components/words/WordCard'
import { WordFormDialog } from '@/components/words/WordFormDialog'
import { BulkAddDialog } from '@/components/words/BulkAddDialog'
import { MasteryBar } from '@/components/mastery/MasteryBar'
import { useCategory } from '@/hooks/useCategory'
import { useWords } from '@/hooks/useWords'
import { useDueWords } from '@/hooks/useDueWords'
import { useAuthStore } from '@/stores/authStore'
import { deleteWord } from '@/lib/firestore/words'
import { updateCategoryMasteryRaw } from '@/lib/firestore/categories'
import { getMasteryCounts } from '@/lib/mastery'
import type { Word } from '@/types'

export default function CategoryPage() {
  const { id: categoryId } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const userId = user!.uid
  const { category, loading: categoryLoading } = useCategory(userId, categoryId ?? null)
  const { words, loading: wordsLoading } = useWords(userId, categoryId ?? null)
  const { dueWords, dueCount } = useDueWords(words)

  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isBulkOpen, setIsBulkOpen] = useState(false)
  const [editingWord, setEditingWord] = useState<Word | null>(null)
  const [deletingWord, setDeletingWord] = useState<Word | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const loading = categoryLoading || wordsLoading
  const color = category?.color ?? '#7a8450'

  // One-time lazy migration: populate mastery counts for categories created before this feature
  useEffect(() => {
    if (!category || wordsLoading || category.masteryNew !== undefined) return
    updateCategoryMasteryRaw(userId, category.id, getMasteryCounts(words))
  }, [category, words, wordsLoading, userId])

  async function handleDeleteWord() {
    if (!deletingWord || !categoryId) return
    setDeleteLoading(true)
    try {
      await deleteWord(userId, categoryId, deletingWord)
      toast.success(`"${deletingWord.term}" deleted`)
      setDeletingWord(null)
    } catch {
      toast.error('Failed to delete word')
    } finally {
      setDeleteLoading(false)
    }
  }

  // Not found state (after loading completes)
  if (!categoryLoading && !category) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-muted-foreground">Category not found.</p>
        <Button asChild variant="outline">
          <Link to="/">Back to dashboard</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-screen-lg px-4 py-6">
      {/* Back link */}
      <Link
        to="/"
        className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Dashboard
      </Link>

      {/* Category header */}
      <div className="mb-6">
        {categoryLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-24" />
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2.5">
              <span
                className="h-4 w-1 rounded-full shrink-0"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              />
              <h1 className="text-2xl font-semibold">{category?.name}</h1>
            </div>
            {category?.description && (
              <p className="mt-1 ml-3.5 text-sm text-muted-foreground">{category.description}</p>
            )}
            <p className="mt-1 ml-3.5 text-sm text-muted-foreground">
              {category?.wordCount ?? 0} {category?.wordCount === 1 ? 'word' : 'words'}
            </p>
          </>
        )}
      </div>

      {/* Action buttons */}
      <div className="mb-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <Button
          variant="outline"
          onClick={() => setIsAddOpen(true)}
          className="gap-1.5"
        >
          <Plus className="h-4 w-4" />
          Add word
        </Button>
        <Button
          variant="outline"
          onClick={() => setIsBulkOpen(true)}
          className="gap-1.5"
        >
          <ListPlus className="h-4 w-4" />
          Bulk add
        </Button>
        {!wordsLoading && dueCount > 0 && (
          <Button
            variant="outline"
            onClick={() =>
              navigate(`/category/${categoryId}/play`, { state: { words: dueWords } })
            }
            className="col-span-2 gap-1.5 sm:col-span-1"
          >
            <Play className="h-4 w-4" />
            Study due ({dueCount})
          </Button>
        )}
        <Button
          onClick={() => navigate(`/category/${categoryId}/play`)}
          disabled={(category?.wordCount ?? 0) === 0}
          className="col-span-2 gap-1.5 sm:col-span-1 sm:ml-auto"
        >
          <Play className="h-4 w-4" />
          Start round
        </Button>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <WordCardSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && words.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <MessageSquareText className="h-7 w-7 text-muted-foreground" />
          </div>
          <h2 className="text-base font-medium">No words yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Add your first word to start learning.
          </p>
          <div className="mt-5 flex gap-2">
            <Button onClick={() => setIsAddOpen(true)}>
              <Plus className="mr-1.5 h-4 w-4" />
              Add word
            </Button>
            <Button variant="outline" onClick={() => setIsBulkOpen(true)}>
              <ListPlus className="mr-1.5 h-4 w-4" />
              Bulk add
            </Button>
          </div>
        </div>
      )}

      {/* Mastery bar */}
      {!loading && words.length > 0 && (
        <MasteryBar counts={getMasteryCounts(words)} className="mb-4" />
      )}

      {/* Word list */}
      {!loading && words.length > 0 && (
        <div className="space-y-2">
          {words.map((word) => (
            <WordCard
              key={word.id}
              word={word}
              termLanguage={category?.termLanguage}
              onEdit={setEditingWord}
              onDelete={setDeletingWord}
            />
          ))}
        </div>
      )}

      {/* Dialogs */}
      <WordFormDialog
        open={isAddOpen || !!editingWord}
        word={editingWord}
        userId={userId}
        categoryId={categoryId!}
        onClose={() => {
          setIsAddOpen(false)
          setEditingWord(null)
        }}
      />

      <BulkAddDialog
        open={isBulkOpen}
        userId={userId}
        categoryId={categoryId!}
        onClose={() => setIsBulkOpen(false)}
      />

      <AlertDialog open={!!deletingWord} onOpenChange={(o) => !o && setDeletingWord(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &ldquo;{deletingWord?.term}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              This word will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteWord}
              disabled={deleteLoading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
