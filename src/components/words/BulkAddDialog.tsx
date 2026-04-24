import { useState } from 'react'
import { Loader2, TriangleAlert } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { createWordsBulk } from '@/lib/firestore/words'
import type { WordInput } from '@/lib/validation'

interface ParsedResult {
  valid: WordInput[]
  invalid: string[]
}

function parseBulkText(text: string): ParsedResult {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  const valid: WordInput[] = []
  const invalid: string[] = []

  for (const line of lines) {
    const idx = line.indexOf(' - ')
    if (idx === -1) {
      invalid.push(line)
      continue
    }
    const term = line.slice(0, idx).trim()
    const translation = line.slice(idx + 3).trim()
    if (!term || !translation) {
      invalid.push(line)
      continue
    }
    valid.push({ term, translation })
  }

  return { valid, invalid }
}

interface BulkAddDialogProps {
  open: boolean
  onClose: () => void
  userId: string
  categoryId: string
}

export function BulkAddDialog({ open, onClose, userId, categoryId }: BulkAddDialogProps) {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)

  const { valid, invalid } = parseBulkText(text)
  const hasContent = text.trim().length > 0

  function handleClose() {
    setText('')
    onClose()
  }

  async function handleSave() {
    if (valid.length === 0) return
    setLoading(true)
    try {
      await createWordsBulk(userId, categoryId, valid)
      toast.success(`${valid.length} ${valid.length === 1 ? 'word' : 'words'} added`)
      handleClose()
    } catch {
      toast.error('Failed to add words')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Bulk add words</DialogTitle>
          <DialogDescription>
            One word pair per line in the format:{' '}
            <code className="rounded bg-muted px-1 py-0.5 text-xs">term - translation</code>
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-1 flex-col gap-4 overflow-hidden">
          {/* Input */}
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={'hello - привіт\ngoodbye - до побачення\nthank you - дякую'}
            className="min-h-[140px] resize-none font-mono text-sm"
            autoFocus
          />

          {/* Live preview */}
          {hasContent && (
            <div className="flex-1 overflow-y-auto">
              {valid.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">
                    {valid.length} {valid.length === 1 ? 'pair' : 'pairs'} ready to add
                  </p>
                  <div className="divide-y rounded-md border">
                    {valid.map((w, i) => (
                      <div key={i} className="flex items-baseline gap-3 px-3 py-2 text-sm">
                        <span className="min-w-0 flex-1 font-medium">{w.term}</span>
                        <span className="min-w-0 flex-1 text-muted-foreground">
                          {w.translation}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {invalid.length > 0 && (
                <div className="mt-3">
                  <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-500">
                    <TriangleAlert className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {invalid.length} {invalid.length === 1 ? 'line' : 'lines'} will be skipped
                      (missing &ldquo; - &rdquo; separator)
                    </span>
                  </div>
                  <ul className="mt-1 space-y-0.5 pl-5">
                    {invalid.map((line, i) => (
                      <li key={i} className="truncate text-xs text-muted-foreground">
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="mt-4 shrink-0">
          <Button type="button" variant="outline" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={valid.length === 0 || loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {valid.length > 0
              ? `Add ${valid.length} ${valid.length === 1 ? 'word' : 'words'}`
              : 'Add words'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
