import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { Loader2, Moon, Sun } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/lib/firebase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { useAuth } from '@/hooks/useAuth'
import { useAuthStore } from '@/stores/authStore'
import { useUiStore } from '@/stores/uiStore'
import {
  displayNameSchema,
  changePasswordSchema,
  type DisplayNameInput,
  type ChangePasswordInput,
} from '@/lib/validation'

// ─── Section wrapper ─────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
        {title}
      </h2>
      <div className="rounded-xl border bg-card shadow-sm divide-y">
        {children}
      </div>
    </section>
  )
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="px-4 py-4 sm:px-6">{children}</div>
}

// ─── SettingsPage ─────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const { user } = useAuthStore()
  const { signOut, changePassword, deleteAccount, getErrorMessage } = useAuth()
  const { theme, toggleTheme } = useUiStore()
  const navigate = useNavigate()

  // ── Display name ──────────────────────────────────────────────────────────
  const [nameLoading, setNameLoading] = useState(true)
  const nameForm = useForm<DisplayNameInput>({
    resolver: zodResolver(displayNameSchema),
    defaultValues: { displayName: '' },
  })

  useEffect(() => {
    if (!user) return
    getDoc(doc(db, 'users', user.uid))
      .then((snap) => {
        const name = snap.exists() ? (snap.data().displayName as string) ?? '' : ''
        nameForm.reset({ displayName: name })
      })
      .catch(() => {})
      .finally(() => setNameLoading(false))
  }, [user, nameForm])

  async function onNameSubmit(values: DisplayNameInput) {
    if (!user) return
    try {
      await updateDoc(doc(db, 'users', user.uid), { displayName: values.displayName })
      toast.success('Name updated')
    } catch {
      toast.error('Failed to update name')
    }
  }

  // ── Change password ───────────────────────────────────────────────────────
  const [pwError, setPwError] = useState<string | null>(null)
  const pwForm = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  })

  async function onPasswordSubmit(values: ChangePasswordInput) {
    setPwError(null)
    try {
      await changePassword(values.newPassword)
      toast.success('Password updated')
      pwForm.reset()
    } catch (err) {
      setPwError(getErrorMessage(err))
    }
  }

  // ── Sign out ──────────────────────────────────────────────────────────────
  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  // ── Delete account ────────────────────────────────────────────────────────
  const [deleteLoading, setDeleteLoading] = useState(false)

  async function handleDeleteAccount() {
    setDeleteLoading(true)
    try {
      await deleteAccount()
      navigate('/login')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-screen-sm px-4 py-8">
      <h1 className="mb-8 text-2xl font-semibold">Settings</h1>

      <div className="space-y-8">
        {/* ── Profile ── */}
        <Section title="Profile">
          <Row>
            <Form {...nameForm}>
              <form onSubmit={nameForm.handleSubmit(onNameSubmit)} className="space-y-3">
                <FormField
                  control={nameForm.control}
                  name="displayName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Display name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Your name"
                          disabled={nameLoading}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={nameForm.formState.isSubmitting || nameLoading}
                >
                  {nameForm.formState.isSubmitting && (
                    <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                  )}
                  Save
                </Button>
              </form>
            </Form>
          </Row>
          <Row>
            <div className="space-y-1">
              <Label className="text-sm font-medium">Email</Label>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </Row>
        </Section>

        {/* ── Appearance ── */}
        <Section title="Appearance">
          <Row>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {theme === 'dark' ? (
                  <Moon className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Sun className="h-4 w-4 text-muted-foreground" />
                )}
                <Label htmlFor="theme-toggle" className="cursor-pointer">
                  {theme === 'dark' ? 'Dark mode' : 'Light mode'}
                </Label>
              </div>
              <Switch
                id="theme-toggle"
                checked={theme === 'dark'}
                onCheckedChange={toggleTheme}
                aria-label="Toggle dark mode"
              />
            </div>
          </Row>
        </Section>

        {/* ── Security ── */}
        <Section title="Security">
          <Row>
            <Form {...pwForm}>
              <form onSubmit={pwForm.handleSubmit(onPasswordSubmit)} className="space-y-3">
                <h3 className="text-sm font-medium">Change password</h3>
                {pwError && (
                  <div role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {pwError}
                  </div>
                )}
                <FormField
                  control={pwForm.control}
                  name="newPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          autoComplete="new-password"
                          placeholder="Min. 8 characters"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={pwForm.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm new password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          autoComplete="new-password"
                          placeholder="••••••••"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" size="sm" disabled={pwForm.formState.isSubmitting}>
                  {pwForm.formState.isSubmitting && (
                    <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                  )}
                  Update password
                </Button>
              </form>
            </Form>
          </Row>
          <Row>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Sign out</p>
                <p className="text-xs text-muted-foreground">Sign out of your account on this device.</p>
              </div>
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                Sign out
              </Button>
            </div>
          </Row>
        </Section>

        {/* ── Danger zone ── */}
        <Section title="Danger zone">
          <Row>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Delete account</p>
                <p className="text-xs text-muted-foreground">
                  Permanently delete your account and all data. This cannot be undone.
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm" className="shrink-0">
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete your account, all categories, and all words.
                      This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={deleteLoading}>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDeleteAccount}
                      disabled={deleteLoading}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      {deleteLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Delete account
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </Row>
        </Section>
      </div>
    </div>
  )
}
