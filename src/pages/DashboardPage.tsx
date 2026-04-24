import { useAuthStore } from '@/stores/authStore'

export default function DashboardPage() {
  const { user } = useAuthStore()

  return (
    <div className="mx-auto max-w-screen-lg px-4 py-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="mt-1 text-muted-foreground">
        Signed in as <strong>{user?.email}</strong>
      </p>
      <p className="mt-4 text-sm text-muted-foreground">Categories coming in Phase 3.</p>
    </div>
  )
}
