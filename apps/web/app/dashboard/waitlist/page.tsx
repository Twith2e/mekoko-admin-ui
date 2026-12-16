"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import { LucideCopy, LucideDownload, LucideMail, LucideSearch, LucideUsers } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useWaitlist, useWaitlistCount } from "@/lib/hooks/useAccount"
import { formatDate, lagosToday, shiftDate } from "@/lib/format"
import { Card, EmptyState, ErrorState, PageHeader, StatCard } from "@/components/ui-kit"

export default function WaitlistPage() {
  const { data: entries, isLoading, error, refetch } = useWaitlist()
  const { data: count, isLoading: countLoading } = useWaitlistCount()
  const [query, setQuery] = useState("")

  const sorted = useMemo(
    () =>
      [...(entries ?? [])].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    [entries]
  )
  const filtered = sorted.filter((e) => e.email.toLowerCase().includes(query.trim().toLowerCase()))

  const weekAgo = shiftDate(lagosToday(), -7)
  const thisWeek = sorted.filter((e) => e.date.slice(0, 10) >= weekAgo).length

  const exportCsv = () => {
    const rows = [["email", "joined"], ...sorted.map((e) => [e.email, e.date])]
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n")
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }))
    const a = document.createElement("a")
    a.href = url
    a.download = `mekoko-waitlist-${lagosToday()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const copyEmails = () => {
    navigator.clipboard.writeText(sorted.map((e) => e.email).join(", "))
    toast.success(`${sorted.length} emails copied`)
  }

  return (
    <>
      <PageHeader
        eyebrow="People"
        title="Waitlist"
        description="People waiting to hear about new drops."
        actions={
          <>
            <Button variant="outline" onClick={copyEmails} disabled={!sorted.length}>
              <LucideCopy /> Copy emails
            </Button>
            <Button onClick={exportCsv} disabled={!sorted.length}>
              <LucideDownload /> Export CSV
            </Button>
          </>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <StatCard
          emphasis
          label="On the waitlist"
          icon={LucideUsers}
          loading={countLoading}
          value={count ?? entries?.length ?? "—"}
        />
        <StatCard
          label="Joined this week"
          icon={LucideMail}
          loading={isLoading}
          value={thisWeek}
          hint="Last 7 days"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="border-b p-4 md:px-6">
          <div className="relative max-w-md">
            <LucideSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search emails"
              className="h-9 bg-background pl-9"
              aria-label="Search waitlist"
            />
          </div>
        </div>
        {error ? (
          <div className="p-5">
            <ErrorState error={error} onRetry={() => refetch()} />
          </div>
        ) : isLoading ? (
          <div className="grid gap-3 p-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        ) : filtered.length ? (
          <ul className="divide-y">
            {filtered.map((entry) => (
              <li
                key={entry.email}
                className="flex items-center gap-3 px-5 py-3 text-sm md:px-6"
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-primary uppercase">
                  {entry.email[0]}
                </span>
                <a
                  href={`mailto:${entry.email}`}
                  className="min-w-0 flex-1 truncate font-medium hover:text-primary"
                >
                  {entry.email}
                </a>
                <span className="text-muted-foreground">{formatDate(entry.date)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-5">
            <EmptyState
              icon={LucideUsers}
              title={entries?.length ? "No matches" : "Nobody yet"}
              description={
                entries?.length
                  ? "Try a different search."
                  : "Sign-ups from the shop's waitlist form will show up here."
              }
            />
          </div>
        )}
      </Card>
    </>
  )
}
