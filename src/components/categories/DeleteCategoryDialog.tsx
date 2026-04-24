import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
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
import { deleteCategory } from '@/lib/firestore/categories'
import type { Category } from '@/types'

interface DeleteCategoryDialogProps {
  category: Category | null
  userId: string
  onClose: () => void
}

export function DeleteCategoryDialog({ category, userId, onClose }: DeleteCategoryDialogProps) {
  const [loading, setLoading] = useState(false)

  async function handleDelete() {
    if (!category) return
    setLoading(true)
    try {
      await deleteCategory(userId, category.id)
      toast.success(`"${category.name}" deleted`)
      onClose()
    } catch {
      toast.error('Failed to delete category')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AlertDialog open={!!category} onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete &ldquo;{category?.name}&rdquo;?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete the category and all its words. This action cannot be
            undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={loading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
