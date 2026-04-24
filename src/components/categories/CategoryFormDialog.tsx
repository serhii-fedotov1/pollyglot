import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { createCategory, updateCategory } from '@/lib/firestore/categories'
import { categorySchema, type CategoryInput } from '@/lib/validation'
import type { Category } from '@/types'
import { cn } from '@/lib/utils'

const CATEGORY_COLORS = [
  { label: 'Matcha', value: '#7a8450' },
  { label: 'Fern', value: '#5e7a4a' },
  { label: 'Sage', value: '#9aac82' },
  { label: 'Terracotta', value: '#b07558' },
  { label: 'Mauve', value: '#a87888' },
  { label: 'Slate', value: '#6e8898' },
]

interface CategoryFormDialogProps {
  open: boolean
  onClose: () => void
  userId: string
  /** When provided, the dialog is in edit mode */
  category?: Category | null
}

export function CategoryFormDialog({
  open,
  onClose,
  userId,
  category,
}: CategoryFormDialogProps) {
  const isEdit = !!category

  const form = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', description: '', color: CATEGORY_COLORS[0].value },
  })

  // Populate form when editing
  useEffect(() => {
    if (category) {
      form.reset({
        name: category.name,
        description: category.description ?? '',
        color: category.color ?? CATEGORY_COLORS[0].value,
      })
    } else {
      form.reset({ name: '', description: '', color: CATEGORY_COLORS[0].value })
    }
  }, [category, form])

  async function onSubmit(values: CategoryInput) {
    try {
      if (isEdit && category) {
        await updateCategory(userId, category.id, values)
        toast.success('Category updated')
      } else {
        await createCategory(userId, values)
        toast.success('Category created')
      }
      onClose()
    } catch {
      toast.error(isEdit ? 'Failed to update category' : 'Failed to create category')
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit category' : 'New category'}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Business English" autoFocus {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Description{' '}
                    <span className="text-muted-foreground font-normal">(optional)</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="What will you learn in this category?"
                      className="resize-none"
                      rows={2}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Color picker */}
            <FormField
              control={form.control}
              name="color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Color</FormLabel>
                  <FormControl>
                    <div className="flex gap-2.5" role="radiogroup" aria-label="Category color">
                      {CATEGORY_COLORS.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          role="radio"
                          aria-checked={field.value === c.value}
                          aria-label={c.label}
                          onClick={() => field.onChange(c.value)}
                          className={cn(
                            'h-8 w-8 rounded-full transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                            field.value === c.value
                              ? 'scale-110 ring-2 ring-offset-2 ring-offset-background'
                              : 'hover:scale-105',
                          )}
                          style={{
                            backgroundColor: c.value,
                            ...(field.value === c.value ? { ringColor: c.value } : {}),
                          }}
                        />
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {isEdit ? 'Save changes' : 'Create category'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
