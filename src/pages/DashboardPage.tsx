import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, BookOpen, Shuffle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CategoryCard, CategoryCardSkeleton } from '@/components/categories/CategoryCard'
import { CategoryFormDialog } from '@/components/categories/CategoryFormDialog'
import { DeleteCategoryDialog } from '@/components/categories/DeleteCategoryDialog'
import { useCategories } from '@/hooks/useCategories'
import { useAuthStore } from '@/stores/authStore'
import type { Category } from '@/types'

export default function DashboardPage() {
  const { user } = useAuthStore()
  const { categories, loading } = useCategories(user?.uid ?? null)

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null)

  return (
    <div className="mx-auto max-w-screen-lg px-4 py-8">
      {/* Page header */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Your categories</h1>
        <div className="flex shrink-0 items-center gap-2">
          {categories.length >= 2 && (
            <Button asChild variant="outline" className="shrink-0">
              <Link to="/play/mixed">
                <Shuffle className="mr-1.5 h-4 w-4" />
                <span className="hidden sm:inline">Mixed Round</span>
                <span className="sm:hidden">Mixed</span>
              </Link>
            </Button>
          )}
          <Button onClick={() => setIsCreateOpen(true)} className="shrink-0">
            <Plus className="mr-1.5 h-4 w-4" />
            <span className="hidden sm:inline">New category</span>
            <span className="sm:hidden">New</span>
          </Button>
        </div>
      </div>

      {/* Loading skeletons */}
      {loading && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <CategoryCardSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && categories.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 px-8 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <BookOpen className="h-7 w-7 text-muted-foreground" />
          </div>
          <h2 className="text-base font-medium">No categories yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Create your first category to start learning.
          </p>
          <Button className="mt-5" onClick={() => setIsCreateOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" />
            Create category
          </Button>
        </div>
      )}

      {/* Category grid */}
      {!loading && categories.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              onEdit={setEditingCategory}
              onDelete={setDeletingCategory}
            />
          ))}
        </div>
      )}

      {/* Dialogs */}
      <CategoryFormDialog
        open={isCreateOpen || !!editingCategory}
        category={editingCategory}
        userId={user!.uid}
        onClose={() => {
          setIsCreateOpen(false)
          setEditingCategory(null)
        }}
      />
      <DeleteCategoryDialog
        category={deletingCategory}
        userId={user!.uid}
        onClose={() => setDeletingCategory(null)}
      />
    </div>
  )
}
