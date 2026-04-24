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
import { createWord, updateWord } from '@/lib/firestore/words'
import { wordSchema, type WordInput } from '@/lib/validation'
import type { Word } from '@/types'

interface WordFormDialogProps {
  open: boolean
  onClose: () => void
  userId: string
  categoryId: string
  /** When provided, the dialog is in edit mode */
  word?: Word | null
}

export function WordFormDialog({ open, onClose, userId, categoryId, word }: WordFormDialogProps) {
  const isEdit = !!word

  const form = useForm<WordInput>({
    resolver: zodResolver(wordSchema),
    defaultValues: { term: '', translation: '', exampleSentence: '', notes: '' },
  })

  useEffect(() => {
    if (word) {
      form.reset({
        term: word.term,
        translation: word.translation,
        exampleSentence: word.exampleSentence ?? '',
        notes: word.notes ?? '',
      })
    } else {
      form.reset({ term: '', translation: '', exampleSentence: '', notes: '' })
    }
  }, [word, form])

  async function onSubmit(values: WordInput) {
    // Strip empty optional fields
    const data: WordInput = {
      term: values.term,
      translation: values.translation,
      ...(values.exampleSentence?.trim() && { exampleSentence: values.exampleSentence.trim() }),
      ...(values.notes?.trim() && { notes: values.notes.trim() }),
    }

    try {
      if (isEdit && word) {
        await updateWord(userId, categoryId, word.id, data)
        toast.success('Word updated')
      } else {
        await createWord(userId, categoryId, data)
        toast.success('Word added')
      }
      onClose()
    } catch {
      toast.error(isEdit ? 'Failed to update word' : 'Failed to add word')
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit word' : 'Add word'}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="term"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Term</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. serendipity" autoFocus {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="translation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Translation</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Use / or ; to separate multiple valid answers"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="exampleSentence"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Example sentence{' '}
                    <span className="font-normal text-muted-foreground">(optional)</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="A sentence using this word…"
                      className="resize-none"
                      rows={2}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Notes{' '}
                    <span className="font-normal text-muted-foreground">(optional)</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Memory hint, context, etc." {...field} />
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
                {isEdit ? 'Save changes' : 'Add word'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
