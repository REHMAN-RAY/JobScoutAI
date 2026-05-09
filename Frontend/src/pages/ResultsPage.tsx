import { useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getCandidateProfile, getResults, searchWithCV } from '../api/jobscout'
import { CandidateProfileCard } from '../components/CandidateProfileCard'
import { FilterSidebar } from '../components/FilterSidebar'
import { JobCard } from '../components/JobCard'
import { LoadingSkeleton } from '../components/LoadingSkeleton'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Label } from '../components/ui/Label'
import { useToast } from '../components/ui/Toast'
import { Card } from '../components/ui/Card'
import { CandidateProfile, JobResultsResponse } from '../types'
import { ChevronDown, Inbox } from 'lucide-react'
import { motion } from 'framer-motion'

const sortOptions = [
  { value: 'score', label: 'Score' },
  { value: 'company', label: 'Company' },
  { value: 'location', label: 'Location' },
]

type SortValue = 'score' | 'company' | 'location'

export function ResultsPage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const navigate = useNavigate()
  const { addToast } = useToast()
  const [sortBy, setSortBy] = useState<SortValue>('score')
  const [query, setQuery] = useState('')
  const [isRefining, setIsRefining] = useState(false)

  if (!sessionId) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 bg-slate-50 dark:bg-slate-950">
        <Card className="max-w-md border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900 text-center">
          <Inbox className="mx-auto h-12 w-12 text-slate-400" />
          <h2 className="mt-4 text-2xl font-semibold text-slate-900 dark:text-white">Session not found</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-400">Please upload a CV before viewing results.</p>
          <Button variant="primary" className="mt-6 w-full" onClick={() => navigate('/upload')}>
            Upload CV
          </Button>
        </Card>
      </div>
    )
  }

  const { data: profile, isLoading: profileLoading } = useQuery<CandidateProfile>({
    queryKey: ['candidate', sessionId],
    queryFn: () => getCandidateProfile(sessionId),
    enabled: Boolean(sessionId),
  })
  const { data: results, isLoading: resultsLoading, error: resultsError, refetch } = useQuery<JobResultsResponse>({
    queryKey: ['results', sessionId],
    queryFn: () => getResults(sessionId, 0, 50),
    enabled: Boolean(sessionId),
  })

  const filteredResults = useMemo(() => {
    if (!results) return []
    return results.results
  }, [results])

  const handleRefine = async () => {
    if (!query.trim()) {
      addToast({ type: 'info', title: 'Enter a query to refine', description: 'Please type a search phrase before refining.' })
      return
    }
    setIsRefining(true)
    try {
      await searchWithCV({ session_id: sessionId, query: query.trim() })
      addToast({ type: 'success', title: 'Search refined', description: 'Your job results have been updated.' })
      refetch()
      setQuery('')
    } catch (error) {
      addToast({ type: 'error', title: 'Refine failed', description: error instanceof Error ? error.message : 'Unable to refine search' })
    } finally {
      setIsRefining(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 px-4 py-16 dark:from-slate-950 dark:to-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white">Results</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">Review ranked jobs and refine your search with your candidate profile.</p>
        </motion.div>

        <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
          <div className="space-y-6">
            {profileLoading ? (
              <LoadingSkeleton />
            ) : profile ? (
              <CandidateProfileCard profile={profile} />
            ) : null}

            <Card>
              <div className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Refine Search</h2>
                </div>
                <div className="space-y-4">
                  <Label htmlFor="refine">Search with profile</Label>
                  <Input
                    id="refine"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Enter a new search phrase"
                    disabled={isRefining}
                  />
                  <Button variant="primary" className="w-full" onClick={handleRefine} isLoading={isRefining}>
                    Refine Results
                  </Button>
                </div>
              </div>
            </Card>

            <FilterSidebar onFilterChange={() => undefined} />
          </div>

          <div className="space-y-6">
            <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Showing {results?.total_jobs ?? 0} job matches</p>
                <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">{profile?.name || 'Candidate'}</h2>
              </div>
              <div className="flex items-center gap-4">
                <Label htmlFor="sort" className="!mb-0">Sort by</Label>
                <div className="relative">
                  <select
                    id="sort"
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value as SortValue)}
                    className="rounded-2xl border border-slate-300 bg-white px-4 py-3 pr-10 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:ring-indigo-500/30"
                  >
                    {sortOptions.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
            </div>

            {resultsLoading ? (
              <LoadingSkeleton />
            ) : resultsError ? (
              <Card className="border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/70">
                <div className="p-6 text-slate-900 dark:text-rose-100">Error loading results: {resultsError.message}</div>
              </Card>
            ) : filteredResults.length > 0 ? (
              <div className="space-y-6">
                {filteredResults.map((job, index) => (
                  <JobCard key={`${job.title}-${job.company}-${index}`} job={job} delay={index * 0.05} />
                ))}
              </div>
            ) : (
              <Card className="border-dashed border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-950/80">
                <div className="p-10 text-center text-slate-600 dark:text-slate-300">
                  <Inbox className="mx-auto mb-4 h-12 w-12" />
                  <h3 className="text-xl font-semibold text-slate-900 dark:text-white">No results found</h3>
                  <p className="mt-2">Try refining your query or adjusting your filter settings.</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
